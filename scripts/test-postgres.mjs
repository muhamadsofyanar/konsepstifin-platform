/** Start an isolated, disposable loopback-only cluster. Never accept a database URL. */
import {execFileSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {mkdtemp,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createServer} from 'node:net';
import postgres from 'postgres';

export async function temporaryPostgres(bin) {
 const dir=await mkdtemp(join(tmpdir(),'ks-qa-'));
 const cluster=join(dir,'data'),password=randomBytes(24).toString('hex'),pwfile=join(dir,'pw');
 let started=false;
 const shutdown=async()=>{
   if(started)execFileSync(join(bin,'pg_ctl'),['-D',cluster,'-m','fast','-w','stop']);
   await rm(dir,{recursive:true,force:true});
 };
 try{
   const port=await new Promise((resolve,reject)=>{
     const s=createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p))});
   });
   await writeFile(pwfile,password,{mode:0o600});
   execFileSync(join(bin,'initdb'),['-D',cluster,'--no-locale','-E','UTF8','-U','postgres','-A','scram-sha-256','--pwfile='+pwfile]);
   await writeFile(join(cluster,'postgresql.auto.conf'),"unix_socket_directories = ''\nlisten_addresses = '127.0.0.1'\nport = "+port+'\n');
   execFileSync(join(bin,'pg_ctl'),['-D',cluster,'-l',join(dir,'pg.log'),'-w','start']);
   started=true;
   const url='postgresql://postgres:'+password+'@127.0.0.1:'+port+'/postgres';
   const sql=postgres(url,{max:1,onnotice:()=>{}});
   return {url,db:{query:async(t,p=[])=>({rows:await sql.unsafe(t,p)}),close:async()=>{try{await sql.end({timeout:3})}finally{await shutdown()}}}};
 }catch(e){await shutdown();throw e}
}
