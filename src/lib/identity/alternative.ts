import {createHash,createHmac,randomBytes,randomInt} from 'node:crypto';
import {IdentityStore,type Query} from './store';
import {hashPassword} from './password';
import {safeReturnPath} from '../product-links';

export const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export const token=()=>randomBytes(32).toString('base64url');
export class LoginIssue extends Error{}
export type Intent='login'|'register'|'link'|'reset';
export type Provider='google'|'wa';
export type Challenge={provider:Provider;intent:Intent;actor:string|null;destination:string;subject_hash:string|null;email:string|null};
export function methods(){
 return {wa:process.env.WA_LOGIN_ENABLED==='true'&&(process.env.WA_OTP_SECRET?.length??0)>=32,
 google:Boolean(process.env.GOOGLE_CLIENT_ID&&process.env.GOOGLE_CLIENT_SECRET&&process.env.PLATFORM_ORIGIN)};
}
export function phoneNumber(value:string){
 const digits=value.replace(/[ ()+-]/g,'').replace(/^0/,'62').replace(/^8/,'628');
 if(!/^628\d{8,11}$/.test(digits))throw new LoginIssue('Gunakan nomor WhatsApp Indonesia yang aktif.');
 return digits;
}
function mac(value:string){
 const secret=process.env.WA_OTP_SECRET;
 if(!secret||secret.length<32)throw Error('Configuration');
 return createHmac('sha256',secret).update(value).digest('hex');
}
export const waSubject=(phone:string)=>mac('wa:'+phoneNumber(phone));
function contact(value:string){
 const email=value.trim().toLowerCase();
 if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new LoginIssue('Masukkan email kontak yang valid.');
 return email;
}
export async function begin(q:Query,provider:Provider,intent:Intent,actor:string|null,next:string,phone:string,email:string){
 const key=token(),code=provider==='wa'?String(randomInt(100000,1000000)):token();
 const subject=provider==='wa'?waSubject(phone):null;
 const address=provider==='wa'&&intent==='register'?contact(email):null;
 if(subject&&!await new IdentityStore(q).consumeLoginAttempt('send:'+subject))throw new LoginIssue('Batas pengiriman tercapai. Coba lagi dalam 15 menit.');
 await q('DELETE FROM platform_login_challenges WHERE expires_at<=now()',[]);
 const rows=await q(`INSERT INTO platform_login_challenges(key_hash,provider,intent,actor,destination,subject_hash,email,proof)
 VALUES($1,$2,$3,$4,$5,$6,$7,$8)
 ON CONFLICT(subject_hash) WHERE provider='wa' DO UPDATE SET
 key_hash=excluded.key_hash,intent=excluded.intent,actor=excluded.actor,destination=excluded.destination,
 email=excluded.email,proof=excluded.proof,attempts=0,expires_at=excluded.expires_at
 WHERE platform_login_challenges.expires_at<=now()+interval '4 minutes' RETURNING key_hash`,
 [digest(key),provider,intent,actor,safeReturnPath(next),subject,address,subject?mac(key+':'+code):digest(code)]);
 if(!rows.length)throw new LoginIssue('Tunggu satu menit sebelum meminta kode baru.');
 return {key,code};
}
export async function consume(q:Query,provider:Provider,key:string,code:string){
 const proof=provider==='wa'?mac(key+':'+code):digest(code);
 const params=[digest(key),provider,proof];
 const [row]=await q(`DELETE FROM platform_login_challenges WHERE key_hash=$1 AND provider=$2 AND proof=$3
 AND expires_at>now() AND attempts<5 RETURNING provider,intent,actor,destination,subject_hash,email`,params);
 if(!row){
  await q('UPDATE platform_login_challenges SET attempts=attempts+1 WHERE key_hash=$1 AND provider=$2 AND attempts<5',[params[0],provider]);
  throw new LoginIssue('Kode tidak sesuai atau sudah kedaluwarsa. Minta kode baru jika perlu.');
 }
 return row as Challenge;
}
// Called only inside one transaction after the challenge was consumed separately.
export async function finish(q:Query,c:Challenge,current:string|null,referral:string|null,google?:{sub:string;email:string},password?:string,alertsPhone?:string){
 if(c.actor!==current)throw new LoginIssue('Sesi berubah. Mulai ulang verifikasi.');
 const subject=c.provider==='google'&&google?digest('google:'+google.sub):c.subject_hash;
 if(!subject)throw new LoginIssue('Identitas belum terverifikasi.');
 const [binding]=await q('SELECT user_id FROM platform_login_providers WHERE provider=$1 AND subject_hash=$2',[c.provider,subject]);
 let id=binding?String(binding.user_id):null;
 if(c.intent==='link'&&id&&id!==current)throw new LoginIssue('Metode ini sudah digunakan akun lain.');
 if(!id){
  if(c.intent==='login'||c.intent==='reset')throw new LoginIssue('Metode belum terhubung. Daftar sebagai peserta baru atau masuk dengan email untuk menautkan akun lama.');
  if(c.intent==='register'){
   const email=contact(google?.email??c.email??'');
   id=await new IdentityStore(q).createAccount(email,await hashPassword(token()),['member'],null,referral);
  }else id=current;
  if(!id)throw new LoginIssue('Masuk kembali untuk menautkan akun.');
  await q('INSERT INTO platform_login_providers(provider,subject_hash,user_id) VALUES($1,$2,$3)',[c.provider,subject,id]);
 }
 const [user]=await q(`SELECT id,email FROM platform_users u WHERE id=$1 AND active AND NOT EXISTS
  (SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('admin','super_admin')) FOR UPDATE`,[id]);
 if(!user)throw new LoginIssue('Metode ini tidak tersedia untuk akun tersebut.');
 if(c.intent==='reset'){
  if(c.provider!=='wa'||!password||password.length<12||password.length>1024)throw new LoginIssue('Gunakan kata sandi 12 sampai 1024 karakter.');
  await q('UPDATE platform_users SET password_hash=$1 WHERE id=$2',[await hashPassword(password),id]);
  await q('UPDATE platform_sessions SET revoked_at=now() WHERE user_id=$1 AND revoked_at IS NULL',[id]);
  return {session:null,next:'/akun/login?reset=1'};
 }
 if(alertsPhone&&c.intent==='register'&&!binding&&c.provider==='wa'&&waSubject(alertsPhone)===subject){
  const phone=phoneNumber(alertsPhone);
  await q('INSERT INTO platform_learning_alerts(user_id,phone,subject_hash) VALUES($1,$2,$3)',[id,phone,subject]);
  await q(`INSERT INTO notification_outbox(event_type,recipient_phone,message,dedupe_key,created_by,expires_at)
   VALUES('ks_registration',$1,'Pendaftaran akun Konsep STIFIn berhasil. Anda dapat masuk dengan WhatsApp.',$2,'ks8',now()+interval '24 hours')`,[phone,'ks8:welcome:'+id]);
 }
 if(c.intent==='link'){
  if(google&&contact(google.email)!==user.email)throw new LoginIssue('Pilih Google dengan email yang sama seperti akun Anda.');
  return {next:'/akun/metode-masuk?linked=1',session:null};
 }
 const session=randomBytes(32).toString('hex');
 await q("INSERT INTO platform_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[digest(session),id]);
 return {session,next:safeReturnPath(c.destination)};
}

export async function unlink(q:Query,user:string,provider:Provider,sessionToken:string){
 const [account]=await q(`SELECT u.id FROM platform_users u JOIN platform_sessions s ON s.user_id=u.id
 WHERE u.id=$1 AND u.active AND s.token_hash=$2 AND s.expires_at>now() AND s.revoked_at IS NULL
 AND NOT EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND role IN ('admin','super_admin'))
 FOR UPDATE OF u`,[user,digest(sessionToken)]);
 if(!account)throw new LoginIssue('Masuk kembali sebelum melanjutkan.');
 const [removed]=await q('DELETE FROM platform_login_providers WHERE user_id=$1 AND provider=$2 RETURNING subject_hash',[user,provider]);
 if(!removed)throw new LoginIssue('Metode belum terhubung.');
 if(provider==='wa')await q('DELETE FROM platform_learning_alerts WHERE user_id=$1',[user]);
 await q('DELETE FROM platform_login_challenges WHERE actor=$1 OR subject_hash=$2',[user,String(removed.subject_hash)]);
 await q('UPDATE platform_sessions SET revoked_at=now() WHERE user_id=$1 AND revoked_at IS NULL',[user]);
}
