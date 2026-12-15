import {validChoice} from '@/lib/reading-choice';
import sharp from 'sharp';
import {getDatabaseClient} from '@/lib/article-store';
import {getAccountPrincipal} from '@/lib/identity/server';
import {resolveAccountOrigin} from '@/lib/account-origin';
import {methods,phoneNumber,waSubject} from '@/lib/identity/alternative';
import {checkRateLimit} from '@/lib/rate-limit';
import {learningJson as reply} from '@/lib/learning-http';

export async function POST(request:Request){
 if(!await resolveAccountOrigin(request))return reply({message:'Permintaan ditolak.'},403);
 const p=await getAccountPrincipal();
 if(!p?.sessionValid||!p.active)return reply({message:'Silakan masuk kembali.'},401);
 if(!checkRateLimit(request,'profile:'+p.userId,12,60000).allowed)return reply({message:'Coba lagi sebentar.'},429);
 const bad=(message:string)=>reply({message},400);
 if(Number(request.headers.get('content-length')||Infinity)>2200000)return bad('Foto maksimal 2 MB.');
 const form=await request.formData().catch(()=>null);
 if(!form)return bad('Formulir tidak valid.');
 const field=(k:string)=>String(form.get(k)??'').trim();
 const name=field('name'),bio=field('bio'),goal=field('target'),phone=field('phone').replace(/[ +().-]/g,'').replace(/^0/,'62');
 if(name.length>120||bio.length>300||phone&&!/^[1-9]\d{7,14}$/.test(phone))return bad('Periksa biodata dan nomor WhatsApp.');
 if(goal&&(!/^\d+$/.test(goal)||Number(goal)<1||Number(goal)>1000000))return bad('Target harus 1 hingga 1.000.000.');
 const district=field('district'),choice=field('readingType');
 if(!validChoice(district,choice))return bad('Periksa kecamatan dan pilihan hasil tes.');
 const city=field('city'),province=field('province');
 if([city,province].some(s=>s.length===1||s.length>100))return bad('Periksa kabupaten/kota dan provinsi.');
 const image=form.get('photo');
 let avatar:string|null=null;
 if(image instanceof File&&image.size){
  if(image.size>2097152)return bad('Foto maksimal 2 MB.');
  try{
   const input=sharp(Buffer.from(await image.arrayBuffer()),{limitInputPixels:16000000});
   const {format}=await input.metadata();
   if(!['jpeg','png','webp'].includes(format??''))return bad('Gunakan JPG, PNG atau WebP.');
   avatar='data:image/webp;base64,'+(await input.rotate().resize(192,192).webp({quality:82}).toBuffer()).toString('base64');
  }catch{return bad('Foto tidak dapat dibaca. Pilih gambar maksimal 16 megapiksel.')}
 }
 const serviceAlerts=field('serviceAlerts')==='on';
 const alerts=field('alerts')==='on';
 let subject='';
 if(alerts||serviceAlerts){
  if(!methods().wa||process.env.LEARNING_WA_ALERTS!=='true')return bad('Notifikasi belum aktif.');
  try{subject=waSubject(phoneNumber(phone))}catch{return bad('Gunakan nomor login WhatsApp Anda.')}
 }
 try{
  const sql=getDatabaseClient();
  await sql.begin(async tx=>{
   const [user]=await tx`SELECT id FROM platform_users WHERE id=${p.userId} AND active FOR UPDATE`;
   if(!user)throw Error('inactive');
   if(alerts||serviceAlerts){
    const [verified]=await tx`SELECT 1 FROM platform_login_providers WHERE user_id=${p.userId} AND provider='wa' AND subject_hash=${subject}`;
    if(!verified)throw Error('phone');
   }
   if(field('serviceOption')==='1'){
    if(serviceAlerts)await tx`INSERT INTO member_service_alerts(user_id,phone,subject_hash) VALUES(${p.userId},${phoneNumber(phone)},${subject}) ON CONFLICT(user_id) DO UPDATE SET phone=excluded.phone,subject_hash=excluded.subject_hash,since=now() WHERE member_service_alerts.subject_hash<>excluded.subject_hash`;
    else await tx`DELETE FROM member_service_alerts WHERE user_id=${p.userId}`;
   }
   if(alerts){
    await tx`INSERT INTO platform_learning_alerts(user_id,phone,subject_hash) VALUES(${p.userId},${phoneNumber(phone)},${subject}) ON CONFLICT(user_id) DO NOTHING`;
   }else if(field("learningOption")==="1")await tx`DELETE FROM platform_learning_alerts WHERE user_id=${p.userId}`;
   if(field('extraFields')==='1'||form.has('bio')||form.has('photo')||form.has('target'))await tx`INSERT INTO platform_contact_profiles(user_id,display_name,whatsapp_phone,bio,avatar,referral_target)
     VALUES(${p.userId},${name},${phone},${bio},${avatar},${goal?Number(goal):null})
     ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,whatsapp_phone=excluded.whatsapp_phone,bio=excluded.bio,
     avatar=CASE WHEN ${field('remove')==='on'} THEN NULL ELSE coalesce(excluded.avatar,platform_contact_profiles.avatar) END,
     referral_target=CASE WHEN ${form.has('target')} THEN excluded.referral_target ELSE platform_contact_profiles.referral_target END,updated_at=now()`;
   else await tx`INSERT INTO platform_contact_profiles(user_id,display_name,whatsapp_phone) VALUES(${p.userId},${name},${phone}) ON CONFLICT(user_id) DO UPDATE SET display_name=excluded.display_name,whatsapp_phone=excluded.whatsapp_phone,updated_at=now()`;
   if(form.has('district')&&form.has('readingType'))await tx`UPDATE platform_contact_profiles SET district=${district},reading_type=${choice} WHERE user_id=${p.userId}`;
   if(form.has('city')&&form.has('province'))await tx`UPDATE platform_contact_profiles SET city=${city},province=${province} WHERE user_id=${p.userId}`;
  });
  return reply({message:'Profil tersimpan.'});
 }catch(e){console.error('profile.save',(e as {code?:string})?.code);return e instanceof Error&&e.message==='phone'?bad('Hubungkan nomor yang sama lewat Metode masuk terlebih dahulu.'):reply({message:'Profil belum tersimpan. Coba kembali nanti.'},503)}
}
