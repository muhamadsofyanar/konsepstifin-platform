/** Explicit, read-only connectivity probe. Outputs aggregate counts only. */
export async function probe(env=process.env, fetcher=fetch){
  const branch=env.STIFIN_AUDIT_BRANCH;
  const month=env.STIFIN_AUDIT_MONTH;
  if(!branch || !/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(branch) || branch.length>80 || !month || !/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)) throw new Error('Set STIFIN_AUDIT_BRANCH and STIFIN_AUDIT_MONTH (YYYY-MM).');
  const base=new URL(env.STIFIN_API_BASE || 'https://apro.stifin.id/api');
  if(base.hostname!=='apro.stifin.id' || base.port || base.protocol!=='https:' || base.username || base.password || base.search || base.hash) throw new Error('Invalid API base');
  const headers=new Headers({Accept:'application/json'});
  const h=env.STIFIN_API_AUTH_HEADER,v=env.STIFIN_API_AUTH_VALUE;
  if(Boolean(h)!==Boolean(v)) throw new Error('Incomplete API authentication configuration');
  if(h && v) headers.set(h,v);
  const [year,m]=month.split('-').map(Number);
  const last=new Date(Date.UTC(year,m,0)).getUTCDate();
  const url=base.href.replace(/\/+$/,'')+`/print/repHasCab/1/${year}-${m}-1/${year}-${m}-${last}/${branch}`;
  const res=await fetcher(url,{headers,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(Math.max(5000,Math.min(60000,Number(env.STIFIN_API_TIMEOUT_MS)||15000)))});
  if(!res.ok) return {ok:false,httpStatus:res.status};
  const data=await res.json();
  if(data?.Pesan!=='Success'||!Array.isArray(data.data)) return {ok:false,reason:'unexpected-response'};
  const ids=new Set(); let invalid=0,duplicates=0;
  for(const row of data.data){
    const id=typeof row?.KodeID==='string'?row.KodeID.trim().toUpperCase():'';
    if(!/^[A-Z]{3}-[A-Z]{3}-\d{2}-\d{4}-\d{4}$/.test(id)||typeof row.Nama!=='string'||!row.Nama.trim()){invalid++;continue;}
    if(ids.has(id)) duplicates++;
    ids.add(id);
  }
  return {ok:invalid===0,received:data.data.length,validUnique:ids.size,invalid,duplicates};
}
import {pathToFileURL} from 'node:url';
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  probe().then(r=>{console.log(JSON.stringify(r));if(!r.ok)process.exitCode=1;}).catch(()=>{console.error('STIFIn probe failed. Check branch, month, configuration and connectivity.');process.exitCode=1;});
}
