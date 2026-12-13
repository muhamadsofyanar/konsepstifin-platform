import {createHash} from 'node:crypto';
import {LoginIssue} from './alternative';
const callback=()=>process.env.PLATFORM_ORIGIN+'/akun/google';
export function authorize(state:string,verifier:string){
 const url=new URL('https://accounts.google.com/o/oauth2/v2/auth');
 url.search=new URLSearchParams({client_id:process.env.GOOGLE_CLIENT_ID!,redirect_uri:callback(),
 response_type:'code',scope:'openid email',prompt:'select_account',state,
 code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')}).toString();
 return url.href;
}
export async function googleProfile(code:string,verifier:string){
 const settings={cache:'no-store',redirect:'error',signal:AbortSignal.timeout(12000)} as const;
 const exchange=await fetch('https://oauth2.googleapis.com/token',{...settings,method:'POST',
 body:new URLSearchParams({code,code_verifier:verifier,client_id:process.env.GOOGLE_CLIENT_ID!,
 client_secret:process.env.GOOGLE_CLIENT_SECRET!,grant_type:'authorization_code',redirect_uri:callback()})});
 if(!exchange.ok)throw new LoginIssue('Google belum memberikan akses. Silakan ulangi.');
 const {access_token}=await exchange.json();
 if(typeof access_token!=='string'||!access_token)throw Error('Token missing');
 const info=await fetch('https://openidconnect.googleapis.com/v1/userinfo',{...settings,headers:{Authorization:'Bearer '+access_token}});
 if(!info.ok)throw Error('Profile unavailable');
 const {sub,email,email_verified}=await info.json();
 if(typeof sub!=='string'||!sub||typeof email!=='string'||email_verified!==true)
  throw new LoginIssue('Gunakan akun Google dengan email terverifikasi.');
 return {sub,email};
}
