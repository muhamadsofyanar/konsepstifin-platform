import {readAcquisition} from '@/lib/acquisition';
import {cookies} from 'next/headers';
import {getAccountPrincipal} from '@/lib/identity/server';
import {getDatabaseClient} from '@/lib/article-store';
import {resolveAccountOrigin} from '@/lib/account-origin';
import {checkRateLimit} from '@/lib/rate-limit';
import {REFERRAL_COOKIE} from '@/lib/referral-service';
import {ACCOUNT_COOKIE,cookie,readBody} from '@/lib/identity/http';
import {IdentityStore,type Query} from '@/lib/identity/store';
import {begin,consume,finish,unlink,methods,phoneNumber,LoginIssue,digest} from '@/lib/identity/alternative';
import {authorize,googleProfile} from '@/lib/identity/google';
import {sendStarSenderText} from '@/lib/starsender-client';

const json=(data:object,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store'}});
export async function POST(request:Request){
 try{
  const origin=await resolveAccountOrigin(request);
  if(!origin)return json({message:'Buka kembali halaman dari alamat resmi.'},403);
  if(!checkRateLimit(request,'alternate-signin',30,900000).allowed)return json({message:'Tunggu sebelum mencoba lagi.'},429);
  const data=await readBody(request).catch(()=>null);
  const provider=data?.provider;
  if(provider!=='google'&&provider!=='wa')return json({message:'Pilih metode masuk.'},400);
  const google=provider==='google';
  if(data.action!=='unlink'&&!methods()[google?'google':'wa'])return json({message:'Metode ini belum aktif.'},503);
  if(google&&origin!==process.env.PLATFORM_ORIGIN)return json({message:'Gunakan Google di situs utama Konsep STIFIn.'},403);
  const jar=await cookies(),secure=origin.startsWith('https:'),name='ks_login_'+provider;
  const principal=await getAccountPrincipal();
  const current=principal?.active&&principal.sessionValid?principal.userId:null;
  const sql=getDatabaseClient();
  const q:Query=async(t,v)=>[...await sql.unsafe(t,v)];
  if(data.action==='unlink'){
   if(!current||!principal?.email||typeof data.password!=='string'||await new IdentityStore(q).verifyCredentials(principal.email,data.password)!==current)
    throw new LoginIssue('Periksa kata sandi akun Anda.');
   await sql.begin(tx=>unlink(async(t,v)=>[...await tx.unsafe(t,v)],current,provider,jar.get(ACCOUNT_COOKIE)?.value??''));
   const response=json({next:'/akun/login'});
   response.headers.set('Set-Cookie',cookie('',secure,0));
   return response;
  }
  if(data.action==='begin'){
   const intent=data.intent;
   if((intent==='reset'&&google)||!['link','login','register','reset'].includes(intent)||Boolean(current)!==(intent==='link'))
    throw new LoginIssue('Periksa sesi Anda. Gunakan menu Metode masuk jika sudah login.');
   if(current&&principal?.roles.some(r=>['admin','super_admin'].includes(r)))throw new LoginIssue('Gunakan login admin.');
   const phone=google?'':phoneNumber(String(data.phone??''));
   const {key,code}=await begin(q,provider,intent,current,data.next,phone,String(data.email??''));
   if(!google){
    const purpose=intent==='reset'?'mengganti kata sandi':intent==='link'?'menautkan nomor ke akun':intent==='register'?'pendaftaran':'masuk';
    const sent=await sendStarSenderText(phone,'Kode Konsep STIFIn untuk '+purpose+' adalah '+code+'. Berlaku 5 menit. Jangan berikan kode ini kepada siapa pun.').catch(()=>null);
    if(!sent?.success){
     await q('DELETE FROM platform_login_challenges WHERE key_hash=$1',[digest(key)]);
     return json({message:'Kode belum terkirim. Periksa nomor atau coba lagi nanti.'},503);
    }
   }
   jar.set(name,google?key+'.'+code:key,{httpOnly:true,sameSite:'lax',secure,maxAge:300,path:'/api/account/alternative'});
   return json(google?{url:authorize(key,code)}:{sent:true});
  }
  if(data.action!=='finish'||typeof data.code!=='string'||!data.code||data.code.length>2048)throw new LoginIssue('Masukkan kode yang valid.');
  const [key,verifier]=(jar.get(name)?.value??'').split('.');
  if(!key||(google&&(!verifier||key!==data.state)))throw new LoginIssue('Verifikasi berakhir. Mulai lagi di browser yang sama.');
  const challenge=await consume(q,provider,key,google?verifier:data.code);
  const profile=google?await googleProfile(data.code,verifier):undefined;
  const ref=jar.get(REFERRAL_COOKIE)?.value??null;
  const result=await sql.begin(tx=>finish(async(t,v)=>[...await tx.unsafe(t,v)],challenge,current,ref,profile,typeof data.password==='string'?data.password:undefined,process.env.LEARNING_WA_ALERTS==='true'&&data.alerts===true?String(data.phone??''):undefined));
  const fields=readAcquisition(jar.get('ks_first')?.value)
  if(challenge.intent==='register'&&result.session&&Object.keys(fields).length){
   await sql`update platform_users set acquisition=${JSON.stringify(fields)}::text::jsonb where id=(select user_id from platform_sessions where token_hash=${digest(result.session)}) and acquisition='{}'::jsonb and created_at>now()-interval '1 minute'`.catch(()=>undefined)
  }
  const response=json({next:result.next});
  if(result.session)response.headers.set('Set-Cookie',cookie(result.session,secure,28800));
  return response;
 }catch(error){
  if(error instanceof Error&&error.message==='RATE_LIMITED')return json({message:'Coba lagi dalam 15 menit.'},429);
  if(error instanceof LoginIssue)return json({message:error.message},400);
  if((error as {code?:string})?.code==='23505')return json({message:'Data sudah digunakan. Masuk dengan metode lama lalu pilih Metode masuk.'},409);
  return json({message:'Layanan verifikasi belum tersedia. Coba lagi nanti.'},503);
 }
}
