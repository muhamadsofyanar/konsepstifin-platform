/** Operator-only aggregate synchronization; never stores participant identities. */
import {probe} from './audit-stifin-api.mjs';
import {pathToFileURL} from 'node:url';
export async function synchronize(env, save, fetcher=fetch){
 if(env.STIFIN_SYNC_CONFIRM!=='yes') throw Error('Explicit confirmation required');
 const branch=env.STIFIN_AUDIT_BRANCH, month=env.STIFIN_AUDIT_MONTH;
 if(!branch || !/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(branch)||branch.length>80||!month||!/^[1-9]\d{3}-(0[1-9]|1[0-2])$/.test(month)) throw Error('Invalid scope');
 let result;
 try {result=await probe(env,fetcher);} catch {result={ok:false,reason:'probe-failed'};}
 await save({branch,month,result});
 return result;
}
async function main(){
 if(!process.env.DATABASE_URL) throw Error('Database required');
 const {default:postgres}=await import('postgres');
 const sql=postgres(process.env.DATABASE_URL,{max:1,connect_timeout:10});
 try {
 if(process.argv[2]==='history'){
  console.table(await sql`SELECT branch,month,ok,summary,created_at FROM platform_stifin_sync_runs ORDER BY created_at DESC LIMIT 20`);return;
 }
 if(process.argv[2]!=='run') throw Error('Use run or history');
 const result=await synchronize(process.env,async ({branch,month,result})=>{
 await sql.begin(async tx=>{
 await tx`INSERT INTO platform_stifin_sync_runs(branch,month,ok,summary) VALUES (${branch},${month},${result.ok},${tx.json(result)})`;
 if(result.ok) await tx`INSERT INTO platform_stifin_monthly_counts(branch,month,total,updated_at) VALUES (${branch},${month},${result.validUnique},now()) ON CONFLICT(branch,month) DO UPDATE SET total=excluded.total,updated_at=excluded.updated_at`;
 });});
 console.log(JSON.stringify(result));if(!result.ok)process.exitCode=1;
 }finally{await sql.end();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href) main().catch(()=>{console.error('STIFIn sync failed. Check scope, confirmation, database and migration 031.');process.exitCode=1;});
