import {createHash} from 'node:crypto';
export const events=['member','free','order','paid'] as const;
export const fingerprint=(token:string)=>createHash('sha256').update(token).digest('hex');
export async function mailAPI(token:string,contact?:{list_id:number,email:string}){
 if(!token)throw Error('Token belum tersimpan');
 const res=await fetch('https://api.mailketing.co.id/api/v2/'+(contact?'subscribers':'lists'),{
 method:contact?'POST':'GET',headers:{'X-Api-Token':token,'Content-Type':'application/json',Accept:'application/json'},
 body:contact?JSON.stringify(contact):undefined,cache:'no-store',redirect:'error',signal:AbortSignal.timeout(10000)});
 if(!res.ok)throw Error('HTTP '+res.status);
 const json=await res.json();
 if(json?.success!==true||!json.data)throw Error('Respons ditolak');
 return json.data;
}
export async function lists(token:string):Promise<{id:number;name:string}[]>{
 const data=await mailAPI(token);
 if(!Array.isArray(data.lists))throw Error('Format daftar tidak dikenali');
 return data.lists.map((x:{list_id:unknown;list_name:unknown})=>({id:Number(x.list_id),name:String(x.list_name)}))
 .filter((x:{id:number})=>Number.isSafeInteger(x.id)&&x.id>0);
}
export async function subscribe(token:string,id:number,email:string){
 const data=await mailAPI(token,{list_id:id,email});
 if(Number(data.list_id)!==id||!['added','already_exists'].includes(data.status))throw Error('Respons tidak sesuai');
 return String(data.status);
}

// Old installations retain their previous state until the first explicit choice.
// Only contact sync uses this preference. Reminders and series keep their own gates.
export async function contactSyncActive(db: ReturnType<typeof import('./article-store').getDatabaseClient>) {
  const [control] = await db`select paused, (to_jsonb(c)->>'contact_sync')::boolean as choice from ks_mail_control c`;
  return control?.choice ?? (control?.paused === false && process.env.MAILKETING_SYNC_ENABLED === 'true');
}
