/** Synthetic-only HTTP smoke test of packaged Next standalone and operator commands. */
import {temporaryPostgres} from './test-postgres.mjs';
import {PGlite} from '@electric-sql/pglite';
import {PGLiteSocketServer} from '@electric-sql/pglite-socket';
import {spawn} from 'node:child_process';
import {createWriteStream} from 'node:fs';
import {cp,mkdir,mkdtemp,rm,readFile,writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createServer} from 'node:net';
const app=process.cwd(),image=await mkdtemp(path.join(tmpdir(),'konsep-smoke-'));
const freePort=await new Promise((resolve,reject)=>{const s=createServer();s.once('error',reject);s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});});
const native=process.env.SMOKE_PG_BIN?await temporaryPostgres(process.env.SMOKE_PG_BIN):null;
const db=native?.db??await PGlite.create();
const socket=native?null:new PGLiteSocketServer({db,port:0,host:'127.0.0.1',maxConnections:48});
await socket?.start();
const origin='http://127.0.0.1:'+freePort;
const env={...process.env,POSTHOG_ENABLED:'false',POSTHOG_PROJECT_TOKEN:'',POSTHOG_HOST:'',MOOTA_API_BASE_URL:origin,MOOTA_API_TOKEN:'synthetic',MOOTA_BANK_ACCOUNT_ID:'test',MOOTA_WEBHOOK_SECRET:'synthetic-token',DOIT_MODE:'off',LEARNING_STORAGE_PATH:image+'/storage/learning',DATABASE_URL:native?.url??'postgresql://postgres:postgres@'+socket.getServerConn()+'/postgres',PLATFORM_ORIGIN:origin,PORT:String(freePort),HOSTNAME:'127.0.0.1',NODE_ENV:'production',STIFIN_PROMOTER_MODE:'manual',STIFIN_PROMOTERS_JSON:'[]',IDENTITY_ADMIN_CONFIRM:'yes',STIFIN_VOUCHER_MODE:'test',STIFIN_VOUCHER_USER_ID:'synthetic-only'};
const logs=createWriteStream(path.join(image,'smoke.log'));
function command(args,input){return new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{cwd:image,env,stdio:['pipe','pipe','pipe']});let output='';child.stdout.on('data',d=>output+=d);child.stderr.on('data',d=>logs.write(d));child.on('exit',code=>code===0?resolve(output):reject(new Error('Operator command failed: '+args.join(' '))));child.stdin.end(input||'');});}
let server;
const check=(v,message)=>{if(!v)throw new Error(message);};
async function pageRedirects(response,target,prefix=false){
 const location=response.headers.get('location');
 if(location)return prefix?location.startsWith(target):location===target;
 // Next loading boundaries stream redirects as a meta refresh. Validate the destination, not a 200 alone.
 const html=await response.text(),tag=html.match(/<meta\b[^>]*http-equiv="refresh"[^>]*>/i)?.[0],url=tag?.match(/content="[^"]*url=([^"]+)"/i)?.[1]?.replaceAll('&amp;','&');
 return response.status===200&&!!url&&(prefix?url.startsWith(target):url===target);
}
try{
 await cp(app+'/.next/standalone',image,{recursive:true});await cp(app+'/public',image+'/public',{recursive:true});await mkdir(image+'/.next',{recursive:true});await cp(app+'/.next/static',image+'/.next/static',{recursive:true});await cp(app+'/scripts',image+'/scripts',{recursive:true});await mkdir(image+'/src/lib',{recursive:true});await cp(app+'/src/lib/identity',image+'/src/lib/identity',{recursive:true});await cp(app+'/node_modules/postgres',image+'/node_modules/postgres',{recursive:true});
 await cp(app+'/src/lib/network-domain.ts',image+'/src/lib/network-domain.ts');
 await command(['scripts/identity-admin.mjs','migrate']);
 await command(['scripts/member-preferences.mjs']);
 await command(['scripts/partner-work.mjs']);await command(['scripts/partner-work.mjs']);
 for(const file of ['network-domain.ts','network-service.ts','voucher-domain.ts','voucher-api.ts','voucher-service.ts','learning-service.ts','workshop.ts','product-readiness.ts','product-cover-url.ts','slug.ts','portal-ui.ts','starsender-client.ts','whatsapp-media.ts','integration-settings.ts','whatsapp-store.ts','mailketing-client.ts','mail-lists.ts','mail-center.ts','email-studio.ts','education-series.ts'])await cp(app+'/src/lib/'+file,image+'/src/lib/'+file);
 const credentials={email:'admin@konsepstifin.com',password:'SyntheticOnly-'+randomUUID(),roles:['super_admin']};
 await command(['scripts/identity-admin.mjs','provision'],JSON.stringify(credentials));
 await command(['scripts/identity-admin.mjs','verify'],JSON.stringify(credentials));
 // Run the packaged operator's exact validation/import path with a synthetic-only fetcher.
 // The production command itself always uses its fixed official HTTPS endpoint.
 const importCode=`
  import postgres from 'postgres';
  import {NetworkService} from './src/lib/network-service.ts';
  import {runNetworkOperation} from './scripts/promoter-admin.mjs';
  const sql=postgres(process.env.DATABASE_URL,{max:1});
  try{
   const query=async(t,a=[])=>[...await sql.unsafe(t,a)];
   const transaction=work=>sql.begin(tx=>work(async(t,a=[])=>[...await tx.unsafe(t,a)]));
   const service=new NetworkService(query,transaction,process.env.PLATFORM_ORIGIN);
   const row=(code,name,email)=>({KodeID:code,Nama:name,Email:email,Sub:'JML-CAB-62',Area:'Synthetic Area',Aktif:'1'});
   const data=[row('BKS-HRA-40','Muhamad Sofyan AR','owner-registry@example.test'),...Array.from({length:10},(_,i)=>row('KHU-ABU-'+String(i+1).padStart(2,'0'),'Synthetic Promoter '+i,'promoter'+i+'@example.test'))];
   const fetcher=async()=>new Response(JSON.stringify({data}));
   const first=await runNetworkOperation('import',null,service,fetcher);
   const second=await runNetworkOperation('import',null,service,fetcher);
   if(second.created!==0||second.invitations.length!==0)throw new Error('Import is not idempotent');
   console.log(JSON.stringify(first));
  }finally{await sql.end();}
 `;
 const network=JSON.parse(await command(['--input-type=module','-e',importCode]));
 check(network.created===10&&network.total===11&&network.invitations.length===10,'Incorrect network import');
 // All official voucher reads are synthetic. Any refill POST fails this smoke test.
 await writeFile(image+'/smoke-api.mjs',`
 const original=globalThis.fetch;
 globalThis.fetch=async(input,init)=>{
  const url=new URL(String(input));
  if(url.hostname!=='apro.stifin.id')return original(input,init);
  if(init?.method==='POST')throw new Error('Real refill forbidden in smoke');
  if(url.pathname.includes('/proGetCab/pro/'))return new Response(JSON.stringify({data:[{KodeID:'BKS-HRA-40',Sub:'JML-CAB-62',Aktif:'1'},...Array.from({length:10},(_,i)=>({KodeID:'KHU-ABU-'+String(i+1).padStart(2,'0'),Sub:'JML-CAB-62',Aktif:'1'}))]}));
  if(url.pathname.includes('/voucherGet/getTotVoucher/'))return new Response(JSON.stringify({Pesan:'OK',totalF:2,totalV:3}));
  throw new Error('Unexpected external request');
 };
 `);
 env.NODE_OPTIONS=(process.env.NODE_OPTIONS?process.env.NODE_OPTIONS+' ':'')+'--import '+image+'/smoke-api.mjs';
 server=spawn(process.execPath,[native?'scripts/start-with-worker.mjs':'server.js'],{cwd:image,env,stdio:['ignore','pipe','pipe']});server.stdout.pipe(logs,{end:false});server.stderr.pipe(logs,{end:false});
 let ready=false;for(let i=0;i<100;i++){try{if((await fetch(origin+'/api/health')).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}check(ready,'Standalone server not ready');
 const health=await (await fetch(origin+'/api/health')).json();check(health.version===JSON.parse(await readFile(app+'/package.json','utf8')).version,'Health version differs from package release');
 const cross=await fetch(origin+'/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://evil.test'},body:JSON.stringify(credentials)});check(cross.status===403,'Cross-origin mutation was not blocked');
 const login=await fetch(origin+'/api/admin/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(credentials)});check(login.ok,'Synthetic login failed: '+login.status+' '+await login.text());const cookie=login.headers.get('set-cookie')?.split(';')[0];check(Boolean(cookie),'Missing session cookie');
 const api=async(endpoint,method,body)=>{const result=await fetch(origin+endpoint,{method,headers:{Cookie:cookie,Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const json=await result.json();if(!result.ok)throw new Error(endpoint+' HTTP '+result.status);return json;};
 const privatePage=async(endpoint,heading)=>{const response=await fetch(origin+endpoint,{headers:{Cookie:cookie},redirect:'manual'});const html=await response.text();check(response.status===200&&html.includes(heading),endpoint+' SSR failed');return html;};
 await privatePage('/admin','Ringkasan operasional');
 await privatePage('/admin/jaringan','Akun promotor cabang');
 const overview=await api('/api/admin/network','GET');check(overview.members.length===11&&overview.members.filter(m=>m.isManager).length===1,'Incorrect branch membership');
 const invite=network.invitations[0],token=new URLSearchParams(new URL(invite.activationUrl).hash.slice(1)).get('token');
 const activationPage=await fetch(origin+'/akun/aktivasi');check(activationPage.headers.get('Content-Security-Policy')?.includes("connect-src 'self'"),'Activation CSP missing');
 const promoterPassword='Synthetic-Promoter-'+randomUUID();
 const activate=()=>fetch(origin+'/api/account/activate',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({token,password:promoterPassword})});
 check((await activate()).status===200,'Promoter activation failed');check((await activate()).status===400,'Activation token reused');
 const promoterLogin=await fetch(origin+'/api/account/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({email:invite.email,password:promoterPassword})});check(promoterLogin.ok,'Promoter login failed');
 const promoterCookie=promoterLogin.headers.get('set-cookie')?.split(';')[0];check(Boolean(promoterCookie),'Promoter cookie missing');
 check((await fetch(origin+'/api/admin/network',{headers:{Cookie:promoterCookie}})).status===401,'Promoter can read admin network');
 await api('/api/admin/settings','PUT',{bankName:'Bank Uji',accountNumber:'123456',accountHolder:'Akun Sintetis',instructions:'Periksa mutasi sebelum verifikasi.'});
 const lead=await api('/api/admin/leads','POST',{group:'prospect',name:'Klien Uji',phone:'081234567899',email:'client@example.test',city:'Bandung',service:'Tes STIFIn Personal',consentToContact:true,consentToShare:true,idempotencyKey:randomUUID()});check(Boolean(lead.lead?.id),'Missing saved CRM lead');
 await db.query('UPDATE public_interest_leads SET assigned_promoter_code=$1 WHERE id=$2',[invite.promoterCode,lead.lead.id]);
 const ownLeads=await fetch(origin+'/api/account/leads',{headers:{Cookie:promoterCookie}});const scoped=await ownLeads.json();check(scoped.total===1&&scoped.items.length===1,'Promoter scoped leads incorrect');
 const promoterPage=await fetch(origin+'/akun',{headers:{Cookie:promoterCookie}});const portalHtml=await promoterPage.text();check(promoterPage.status===200&&portalHtml.includes('Synthetic Promoter 0')&&portalHtml.includes('Klien Uji'),'Promoter portal SSR incorrect');
 const partnerApi=async(endpoint,method='GET',body)=>{const response=await fetch(origin+endpoint,{method,headers:{Cookie:promoterCookie,Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const json=await response.json();check(response.ok,endpoint+' partner HTTP '+response.status+' '+JSON.stringify(json));return json;};
 const work23='/api/account/work',day23=(await partnerApi(work23)).day;
 const mark23=done=>partnerApi(work23,'POST',{day:day23,task:'customer',done});
 await mark23(true);check((await mark23(true)).items.length===1,'Repeated work duplicated');
 check((await partnerApi(work23)).items.includes('customer'),'Work not persisted');
 const agenda40=await fetch(origin+'/akun/mitra/agenda',{headers:{Cookie:promoterCookie}});
 const agendaText40=await agenda40.text();check(agenda40.ok&&agendaText40.includes('Agenda promotor')&&agendaText40.includes('1/7 hari')&&!agendaText40.includes('Agenda belum tersedia'),'Promoter weekly agenda missing: '+JSON.stringify([agenda40.status,agendaText40.includes('Agenda promotor'),agendaText40.includes('1/7 hari'),agendaText40.includes('Agenda belum tersedia')]));

 check(!(await mark23(false)).items.length,'Uncheck failed');
 check(Array.isArray((await partnerApi('/api/account/leads/'+scoped.items[0].id+'?view=history')).history),'Missing own history');
 console.log('V23 agenda and CRM OK');
 await partnerApi('/api/account/referral','PATCH',{alias:'synthetic-partner'});
 const ref=await fetch(origin+'/r/synthetic-partner',{redirect:'manual'});check(ref.status===302&&ref.headers.get('set-cookie'),'Referral visit failed');
 const oldRef=await fetch(origin+'/r/'+invite.promoterCode.toLowerCase(),{redirect:'manual'});check(oldRef.status===302&&oldRef.headers.get('set-cookie'),'Historical alias failed');
 const refCookie=ref.headers.get('set-cookie').split(';')[0];
 const publicReferral=await fetch(origin+'/api/interests',{method:'POST',headers:{'Content-Type':'application/json',Cookie:refCookie},body:JSON.stringify({name:'Referral Smoke',utmCampaign:'promo-qa',utmMedium:'whatsapp',phone:'081234567800',email:'referral@example.test',city:'Bandung',service:'Informasi Promotor',productKey:'bantuanPromotor',sourcePath:'/',leadType:'promoter_candidate',consentToContact:true,consentToShare:true,idempotencyKey:randomUUID(),startedAt:Date.now()-3000})});
 check(publicReferral.ok,'Public referral registration failed '+publicReferral.status+' '+await publicReferral.text());
 const source=(await db.query("SELECT assigned_promoter_code,source_partner_code,source_referral_alias FROM public_interest_leads WHERE name='Referral Smoke'")).rows[0];check(source?.source_partner_code===invite.promoterCode&&source.assigned_promoter_code===invite.promoterCode&&source.source_referral_alias==='synthetic-partner','Referral attribution lost');
 const metrics25=(await partnerApi('/api/account/referral/activity')).campaigns;
 check(metrics25?.some(c=>c.campaign==='promo-qa'&&c.channel==='whatsapp'&&c.requests===1&&c.closed===0),'Campaign count incorrect '+JSON.stringify(metrics25));
 console.log('PASS V25 campaign scope and channel');
 const noShareLead=await fetch(origin+'/api/interests',{method:'POST',headers:{'Content-Type':'application/json',Cookie:refCookie},body:JSON.stringify({name:'ID Alat Private QA',phone:'081234567800',email:'private-id@example.test',city:'Bandung',service:'Informasi ID & Alat',productKey:'idDanAlat',sourcePath:'/produk/layanan/idDanAlat',leadType:'promoter_candidate',consentToContact:true,consentToShare:false,idempotencyKey:randomUUID(),startedAt:Date.now()-3000})});const noShareResult=await noShareLead.json();check(noShareLead.status===201&&noShareResult.referralRecorded===true&&noShareResult.referralAlias==='synthetic-partner','ID Alat referral not recorded without contact sharing');
 const noShareRow=(await db.query("SELECT id,source_partner_code,assigned_promoter_code,consent_to_share FROM public_interest_leads WHERE name='ID Alat Private QA'")).rows[0];check(noShareRow.source_partner_code===invite.promoterCode&&!noShareRow.assigned_promoter_code&&!noShareRow.consent_to_share,'Private ID Alat was assigned without consent');
 const privateActivity=await partnerApi('/api/account/referral/activity');check(privateActivity.requests.some(r=>Number(r.id)===Number(noShareRow.id)),'Service request absent from affiliate activity');check(!JSON.stringify(privateActivity).includes('private-id@example.test')&&!JSON.stringify(privateActivity).includes('ID Alat Private QA'),'Activity exposes private contact');
 console.log('PASS: ID & Alat referral persists without sharing consent; KSF confirmation, partner request list and contact privacy.');
 const ownBalance=await partnerApi('/api/account/vouchers/balance');check(ownBalance.voucher===3&&ownBalance.free===2,'Official balance DTO incorrect');
 const voucherKey=randomUUID();const purchase=await partnerApi('/api/account/vouchers','POST',{quantity:2,key:voucherKey});const voucherId=purchase.order.id;check(purchase.order.total===330000&&purchase.order.mode==='test','Voucher checkout snapshot incorrect');
 const duplicate=await partnerApi('/api/account/vouchers','POST',{quantity:2,key:voucherKey});check(duplicate.order.id===voucherId,'Duplicate voucher order');
 check((await fetch(origin+'/api/account/vouchers/'+voucherId,{headers:{Cookie:cookie}})).status===404,'Other promoter could read voucher order');
 await api('/api/admin/orders/'+voucherId,'POST',{action:'receipt',amount:330000,reason:'Synthetic verified transfer',reference:'SMOKE-VOUCHER',key:randomUUID()});
 const fulfilled=await partnerApi('/api/account/vouchers/'+voucherId);check(fulfilled.order.fulfillmentStatus==='test_success','Test voucher fulfillment missing');
 // Simulate a payment committed before the request process crashed: only the worker may pick it up.
 const queued=(await partnerApi('/api/account/vouchers','POST',{quantity:3,key:randomUUID()})).order;
 await db.query("INSERT INTO commerce_ledger(order_id,kind,amount,reason,reference,actor) VALUES($1,'receipt',$2,'Synthetic recovery payment','WORKER-ONLY','smoke')",[queued.id,queued.total]);
 // PGlite multiplexes all worker connections on one session. Avoid flooding
 // its socket while the worker owns a transaction, then verify the buyer API.
 if(native)await new Promise(resolve=>setTimeout(resolve,16000));
 else{
  const worker=spawn(process.execPath,['scripts/voucher-worker.mjs'],{cwd:image,env,stdio:'ignore'});
  await new Promise(r=>setTimeout(r,6000));
  if(worker.exitCode===null)await new Promise(resolve=>{worker.once('exit',resolve);worker.kill('SIGTERM')});
 }
 let recovered=false;
 for(let i=0;i<12;i++){
   const state=await partnerApi('/api/account/vouchers/'+queued.id);
   if(state.order.fulfillmentStatus==='test_success'){recovered=true;break;}
   await new Promise(resolve=>setTimeout(resolve,1000));
 }
 check(recovered,'Native worker did not recover paid voucher order');
 await privatePage('/admin/voucher','Voucher');
 const voucherPage=await fetch(origin+'/akun/voucher',{headers:{Cookie:promoterCookie}});check(voucherPage.ok&&(await voucherPage.text()).includes('Voucher promotor'),'Voucher SSR failed');
 const aliasPage=await fetch(origin+'/akun/tautan',{headers:{Cookie:promoterCookie},redirect:'manual'});check(await pageRedirects(aliasPage,'/akun/mitra?tab=links'),'Old referral page does not lead to unified hub');
 const created=await api('/api/admin/orders','POST',{leadId:lead.lead.id,lines:[{name:'Tes STIFIn Personal',unitPrice:650000,quantity:1}],key:randomUUID()});const id=created.order.id;
 await api('/api/admin/orders/'+id,'POST',{action:'update',lines:[{name:'Tes STIFIn Personal',unitPrice:650000,quantity:1}],key:randomUUID()});await api('/api/admin/orders/'+id,'POST',{action:'issue',key:randomUUID()});
 const receipt={action:'receipt',amount:650000,reason:'Mutasi sintetis terverifikasi',reference:'QA-ONLY',key:randomUUID()};await api('/api/admin/orders/'+id,'POST',receipt);const repeated=await api('/api/admin/orders/'+id,'POST',receipt);check(repeated.order.balance===650000&&repeated.order.ledger.length===1,'Duplicate payment counted');
 const invoice=await privatePage('/admin/pesanan/'+id,'Rincian pesanan');check(invoice.includes('123456'),'Missing transfer details');
 await privatePage('/admin/leads?leadId='+lead.lead.id,'Klien &amp; Promotor');await privatePage('/admin/pengaturan','Atur operasional platform');await privatePage('/admin/konten','Kelola materi dan penawaran');

 // Learning upgrade: real HTTP + packaged worker, synthetic users and local files only.
 await privatePage('/admin/kelas','Kelola produk dan pembelajaran');
 const lp=(await api('/api/learning','POST',{action:'product.save',title:'Kelas Uji',slug:'kelas-uji',description:'Sintetis untuk QA',kind:'course',price:100000,state:'published',accessDays:30,commissionBps:1000,attributionEnabled:true})).result;
 await mkdir(image+'/storage/learning',{recursive:true});await writeFile(image+'/storage/learning/worksheet.txt','SYNTHETIC WORKSHEET');
 const ll=(await api('/api/learning','POST',{action:'lesson.save',productId:lp.id,title:'Worksheet Uji',module:'Modul 1',kind:'file',filePath:'worksheet.txt',body:'Materi uji aman',required:true,position:1,unlockDays:0,state:'published'})).result;
 const memberCredentials={email:'learner@example.test',password:'Learner-'+randomUUID()};
 const register=await fetch(origin+'/api/account/register',{method:'POST',headers:{Cookie:refCookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...memberCredentials,name:'Peserta Uji',phone:'081234567810',province:'Jawa Barat',city:'Bandung',district:'Cibiru',readingType:'Ti'})});check(register.ok,'Learner registration failed '+register.status);
 check((await db.query("select 1 from platform_contact_profiles where district='Cibiru' and reading_type='Ti' and display_name='Peserta Uji'")).rows.length===1,'Registration preferences missing');
 const signup = body => fetch(origin+'/api/account/register', {
   method:'POST', headers:{Origin:origin,'Content-Type':'application/json'}, body:JSON.stringify(body)
 });
 check((await signup({padding:'x'.repeat(17000)})).status===413,'Oversized registration accepted');
 const profileOnly = await signup({email:'reader-only@example.test',password:randomUUID(),name:'Pembaca Uji',readingType:'Se'});
 check(profileOnly.ok,'Registration without address failed');
 check((await db.query("SELECT 1 FROM platform_contact_profiles WHERE display_name='Pembaca Uji' AND reading_type='Se' AND province='' AND city=''")).rows.length===1,'Preference lost without address');
 const referralActivity=await partnerApi('/api/account/referral/activity');check(referralActivity.counts.registrations===1&&referralActivity.registrations.length===1,'Registration missing from affiliate activity');check(!JSON.stringify(referralActivity).includes(memberCredentials.email),'Partner can read participant email');
 const brokenReferral=await fetch(origin+'/r/no-such-affiliate',{redirect:'manual'});check(brokenReferral.status===404,'Invalid affiliate silently loses attribution');
 const signupLink=await fetch(origin+'/r/synthetic-partner?to=/akun/daftar',{redirect:'manual'});check(signupLink.headers.get('location')==='/akun/daftar','Signup referral destination is not available');
 const memberLogin=await fetch(origin+'/api/account/login',{method:'POST',headers:{Cookie:refCookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(memberCredentials)});check(memberLogin.ok,'Learner login failed');const memberCookie=memberLogin.headers.get('set-cookie').split(';')[0];
 const unifiedLogin = await fetch(origin+'/login');
 check(unifiedLogin.ok && (await unifiedLogin.text()).includes('Masuk ke akun Anda'),'Unified login unavailable');
 for (const [path,session,target] of [
   ['/admin/login',null,'/login'],
   ['/akun/login?next=%2Fakun',null,'/login'],
   ['/akun/login?next=%2Fakun%2Fprofil',null,'/login?next=%2Fakun%2Fprofil'],
   ['/akun/tujuan',null,'/login'],
   ['/akun/tujuan',memberCookie,'/akun'],
   ['/akun/tujuan',cookie,'/admin']
 ]) {
   const res=await fetch(origin+path,{redirect:'manual',headers:session?{Cookie:session}:{}});
   check(await pageRedirects(res,target),'Unexpected login redirect from '+path+' to '+res.headers.get('location')+', expected '+target);
 }
 const memberApi=async(endpoint,method='GET',body)=>{const r=await fetch(origin+endpoint,{method,headers:{Cookie:memberCookie+'; '+refCookie,Origin:origin,'Content-Type':'application/json'},body:body?JSON.stringify(body):undefined});const json=await r.json();check(r.ok,endpoint+' learner HTTP '+r.status+' '+JSON.stringify(json));return json;};
 const learningReady=await api('/api/learning?view=setup','GET');check(learningReady.ready===true,'Learning readiness reports missing schema after migration');
 const users=await api('/api/learning?view=users&q=learner','GET');check(users.users.some(u=>u.email==='learner@example.test'),'Admin account search failed');
 check((await fetch(origin+'/api/learning?view=users&q=learner',{headers:{Cookie:memberCookie}})).status===403,'Member can search account directory');
 const growth=await privatePage('/admin/pertumbuhan?hari=30','Pusat pertumbuhan');
 check(growth.includes('Otomatisasi email V32')&&!growth.includes('Data cohort belum tersedia')&&!growth.includes('Data email tidak tersedia')&&!growth.includes('Laporan kampanye belum tersedia')&&!growth.includes('Data CRM belum tersedia'),'Growth aggregate unavailable');
 const memberJourney=await fetch(origin+'/akun/perjalanan',{headers:{Cookie:memberCookie}});const journeyHtml=await memberJourney.text();
 check(memberJourney.ok&&journeyHtml.includes('Perjalanan saya')&&journeyHtml.includes('Pilih materi pertama')&&!journeyHtml.includes('Status perjalanan belum tersedia'),'Member journey unavailable');
 check(await pageRedirects(await fetch(origin+'/admin/pertumbuhan',{headers:{Cookie:memberCookie},redirect:'manual'}),'/admin/login'),'Member can read growth administration');
 check(await pageRedirects(await fetch(origin+'/akun/perjalanan',{redirect:'manual'}),'/akun/login',true),'Guest can read own journey');
 const center=await api('/api/admin/mail-center','GET');
 check(Array.isArray(center.history)&&typeof center.study==='boolean'&&typeof center.series==='boolean','Email controls missing');
 check((await fetch(origin+'/api/admin/mail-center',{headers:{Cookie:memberCookie}})).status===403,'Member can read email center');
 await api('/api/admin/mail-center','POST',{action:'save',confirmed:true,event:'member',day:90,letter:{subject:'Sintetis',title:'Contoh',body:'Tanpa pengiriman',cta:'Buka'}});
 console.log('PASS Mail center access, synthetic template save and member denial');
 const series40=await privatePage('/admin/pertumbuhan/seri','Seri edukasi 90 hari');check(series40.includes('Pratinjau · 20 email per kontak.')&&series40.includes('Pengiriman dari aplikasi')&&series40.includes('96087'),'Series preview missing');
 const ops40=await privatePage('/admin/pertumbuhan/operasional','Ruang kerja pertumbuhan');check(ops40.includes('Segmentasi member saat ini')&&!ops40.includes('Data segmentasi belum tersedia')&&!ops40.includes('Antrean CRM belum tersedia'),'Operations data unavailable');
 check(await pageRedirects(await fetch(origin+'/admin/pertumbuhan/seri',{headers:{Cookie:memberCookie},redirect:'manual'}),'/admin/login'),'Member can view series');
 const denied40=await fetch(origin+'/akun/cabang/pembinaan',{headers:{Cookie:memberCookie}});check((await denied40.text()).includes('Akses kepala cabang diperlukan'),'Member can access coaching');
 const member40=(await db.query('SELECT id FROM platform_users WHERE email=$1',[memberCredentials.email])).rows[0].id;
 await db.query("INSERT INTO platform_user_roles VALUES($1,'branch_manager')",[member40]);
 await db.query("INSERT INTO platform_branch_manager_assignments VALUES($1,'JML-CAB-62',true)",[member40]);
 try{
  const branchHome=await fetch(origin+'/akun/cabang',{headers:{Cookie:memberCookie}});
  const branchHtml=await branchHome.text();
  check(branchHome.ok && branchHtml.includes('Fokus cabang') && /href="#(pengajuan|pembinaan)-0"/.test(branchHtml),'Missing branch priority link');
  check(branchHtml.includes('Tren tes enam bulan') && branchHtml.includes('Ada agenda tanpa pendaftaran referral'),'Branch evaluation missing');
  if(process.env.LAUNCH_QA_MODULE){
    const {chromium}=await import(process.env.LAUNCH_QA_MODULE);
    const browser=await chromium.launch({executablePath:process.env.LAUNCH_CHROMIUM,headless:true,args:['--no-sandbox']});
    try{
      const page=await browser.newPage({viewport:{width:390,height:844}});
      await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
      await page.context().addCookies([{name:memberCookie.split('=')[0],value:memberCookie.split('=')[1],url:origin}]);
      await page.goto(origin+'/akun/cabang');
      const trend=page.getByRole('region',{name:'Tren tes cabang'}).first();
      await trend.waitFor();
      for(const width of [320,390,1440]){
        await page.setViewportSize({width,height:844});
        check(await trend.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Branch chart overflow '+width);
      }
      await page.getByLabel('Cari promotor').first().fill('Synthetic Promoter 0');
      await page.getByText('Tampilkan semua promotor',{exact:true}).first().click({timeout:5000});
      await page.goto(origin+'/akun/cabang/pembinaan');
      await page.waitForLoadState('networkidle',{timeout:4000}).catch(()=>{});
      await page.getByRole('searchbox',{name:'Cari nama atau kode'}).fill('Synthetic Promoter 0');
      await page.getByText('1 promotor sesuai pilihan',{exact:true}).waitFor({timeout:5000});
      await page.getByText('Siapkan pesan pembinaan',{exact:true}).first().click({timeout:6000});
      const draft=page.locator('details[open] textarea');
      check((await draft.inputValue({timeout:5000})).includes('Synthetic Promoter 0'),'Wrong draft recipient');
      await draft.fill('Draf simulasi');
      for(const width of [320,390,1440]){
        await page.setViewportSize({width,height:844});
        check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'Weekly coaching overflow '+width);
      }
      console.log('PASS BM chart and search 320/390/1440');
    }finally{await browser.close()}
  }
  const coaching40=await fetch(origin+'/akun/cabang/pembinaan',{headers:{Cookie:memberCookie}});const html40=await coaching40.text();
  check(coaching40.ok&&html40.includes('Ruang pembinaan cabang')&&html40.includes('Synthetic Promoter 0')&&!html40.includes('Data cabang belum tersedia'),'Scoped branch coaching missing');
 }finally{
  await db.query('DELETE FROM platform_branch_manager_assignments WHERE user_id=$1',[member40]);
  await db.query("DELETE FROM platform_user_roles WHERE user_id=$1 AND role='branch_manager'",[member40]);
 }
 console.log('PASS V36–V40 series, segment, CRM, weekly promoter and branch scope');
 const conv50=await privatePage('/admin/pertumbuhan/konversi?hari=30','Konversi layanan');
 check(conv50.includes('Penerimaan')||conv50.includes('penerimaan'),'Conversion ledger missing');
 check(!conv50.includes('Data konversi belum tersedia')&&!conv50.includes('Laporan kampanye belum tersedia'),'Conversion query unavailable');
 check(await pageRedirects(await fetch(origin+'/admin/pertumbuhan/konversi',{headers:{Cookie:memberCookie},redirect:'manual'}),'/admin/login'),'Member can read conversion data');
 const pathway50=await fetch(origin+'/akun/jalur-promotor',{headers:{Cookie:memberCookie}});const pathwayHtml50=await pathway50.text();
 check(pathway50.ok&&pathwayHtml50.includes('Kenali peluang promotor')&&pathwayHtml50.includes('Aktivasi role promotor belum tercatat')&&!pathwayHtml50.includes('Catatan pengajuan belum dapat dibaca')&&!pathwayHtml50.includes('Data akses belum tersedia'),'Candidate path unavailable');
 const activated50=await fetch(origin+'/akun/jalur-promotor',{headers:{Cookie:promoterCookie}});check((await activated50.text()).includes('Role dan pemetaan promotor tercatat aktif'),'Promoter mapping not detected');
 const estimate50=await fetch(origin+'/cek-biaya-tes?utm_source=smoke&utm_campaign=qa');const estimateHtml50=await estimate50.text();check(estimate50.ok&&estimateHtml50.includes('Sesuaikan dengan kebutuhan Anda')&&estimateHtml50.includes('Jumlah calon peserta'),'Calculator unavailable');
 console.log('PASS V41–V50 estimated packages, conversions, candidate path and guards');


 const learnerPage=await fetch(origin+'/akun',{headers:{Cookie:memberCookie}});const learnerHtml=await learnerPage.text();check(learnerPage.ok&&learnerHtml.includes('Kelas, tes dan pendampingan'),'Member services panel missing');
 check(!learnerHtml.includes('href="/akun/voucher"')&&!learnerHtml.includes('href="/admin/whatsapp"'),'Member navigation includes promoter-only menu');
 const learningHtml=await (await fetch(origin+'/belajar',{headers:{Cookie:memberCookie}})).text();check(learningHtml.includes('class="ks-learning-title"')&&!learningHtml.includes('class="hero"'),'Learning header shares public hero styling');
 check(!learningHtml.includes('class="lr-member-summary"')&&!learningHtml.includes('aria-label="Jalan pintas"')&&!learningHtml.includes('aria-label="Ruang belajar"'),'Duplicate learning navigation or purchase summary');
 check((await fetch(origin+'/api/learning?view=admin',{headers:{Cookie:memberCookie}})).status===403,'Learner can read admin learning data');
 await memberApi("/api/account/cart","POST",{operation:"add",id:lp.id});const basket=await fetch(origin+"/akun/keranjang",{headers:{Cookie:memberCookie}});check(basket.ok&&(await basket.text()).includes("Kelas Uji"),"Cart missing saved course");
 const checkoutInput={action:'checkout',productId:lp.id,key:randomUUID(),name:'Peserta Sintetis',phone:'0812345678'};
 const crossDevice=await fetch(origin+'/api/learning',{method:'POST',headers:{Cookie:memberCookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...checkoutInput,key:randomUUID()})});check(crossDevice.ok,'Cross-device checkout failed');const deviceOrder=(await crossDevice.json()).result;const deviceAttribution=(await db.query('SELECT partner_user_id FROM learning_purchases WHERE order_id=$1',[deviceOrder.id])).rows[0];check(Boolean(deviceAttribution?.partner_user_id),'Registered affiliate attribution lost without browser cookie');
 const classroomAnonymous=await fetch(origin+'/belajar/kelas/'+lp.id+'?materi='+ll.id,{redirect:'manual'});check(await pageRedirects(classroomAnonymous,'/akun/login?next=',true),'Classroom does not redirect to login');check((await fetch(origin+'/api/learning?view=classroom&id='+lp.id)).status===401,'Classroom API allows unauthenticated access');
 const lo=(await memberApi('/api/learning','POST',checkoutInput)).result;
 check((await memberApi('/api/learning','POST',checkoutInput)).result.id===lo.id,'Learning checkout not idempotent');
 check((await fetch(origin+'/api/learning/files/'+ll.id,{headers:{Cookie:memberCookie}})).status===400,'Unpaid learner can download');
 await api('/api/admin/orders/'+lo.id,'POST',{action:'receipt',amount:50000,reason:'Bank Uji',reference:'LEARN-P1',key:randomUUID()});
 check((await memberApi('/api/learning?view=dashboard')).grants.length===0,'Partial payment opened class');
 await api('/api/admin/orders/'+lo.id,'POST',{action:'receipt',amount:50000,reason:'Bank Uji',reference:'LEARN-P2',key:randomUUID()});
 let learningDash=await memberApi('/api/learning?view=dashboard');check(learningDash.grants.length===1,'Paid class access missing');
 const order55=learningDash.purchases.find(p=>Number(p.order_id)===Number(lo.id));
 check(order55?.order_grants?.length===1&&order55.order_grants[0].status==='active','Purchase-specific active grant missing');
 const status55=await privatePage('/admin/pesanan/'+lo.id,'Akses, notifikasi &amp; referral');
 check(status55.includes('Akses aktif')&&status55.includes('Mailketing · status list akun')&&!status55.includes('Kontrol pemenuhan pesanan belum dapat dibaca'),'V55 status unavailable');
 const search55=await privatePage('/admin/pesanan?doit=settled&q='+encodeURIComponent('Peserta Sintetis'),'Daftar pesanan');
 check(search55.includes('Peserta Sintetis')&&search55.includes('Lunas terverifikasi'),'V55 customer search failed');
 console.log('PASS V51–V55 purchase-specific entitlement, order diagnostics and search');
 const learnerId=learningDash.grants[0].user_id;
 const download=await fetch(origin+'/api/learning/files/'+ll.id,{headers:{Cookie:memberCookie}});check(download.ok&&(await download.text())==='SYNTHETIC WORKSHEET','Protected worksheet download failed');
 check((await fetch(origin+'/api/learning/files/'+ll.id)).status===401,'Anonymous file access allowed');
 check((await fetch(origin+'/api/learning/files/'+ll.id,{headers:{Cookie:promoterCookie}})).status===400,'Unrelated account can download file');
 await memberApi('/api/learning','POST',{action:'complete',id:ll.id});await memberApi('/api/learning','POST',{action:'complete',id:ll.id});
 learningDash=await memberApi('/api/learning?view=dashboard');check(learningDash.progress.length===1,'Progress duplicate');
 const cert=(await api('/api/learning','POST',{action:'certificate.issue',userId:learnerId,productId:lp.id,name:'Peserta Sintetis'})).result;
 const verify=await fetch(origin+'/sertifikat/'+cert.code);const certHtml=await verify.text();check(verify.ok&&certHtml.includes('Peserta Sintetis')&&!certHtml.includes('learner@example.test'),'Public certificate failed or exposed email');
 // A new paid order survives loss of request-side fulfillment; native worker recovers it.
 const second=(await memberApi('/api/learning','POST',{...checkoutInput,key:randomUUID()})).result;
 await db.query("INSERT INTO commerce_ledger(order_id,kind,amount,reason,reference,actor) VALUES($1,'receipt',100000,'Worker recovery','LEARN-WORKER','smoke')",[second.id]);
 if(!native){
  const worker=spawn(process.execPath,['scripts/learning-worker.mjs'],{cwd:image,env,stdio:'ignore'});
  await new Promise(r=>setTimeout(r,6000));
  if(worker.exitCode===null)await new Promise(resolve=>{worker.once('exit',resolve);worker.kill('SIGTERM')});
 }
 let learned=false;for(let i=0;i<80;i++){if((await memberApi('/api/learning?view=dashboard')).grants.length===2){learned=true;break;}await new Promise(r=>setTimeout(r,200));}check(learned,'Packaged learning worker recovery failed');
 const partnerCommission=await partnerApi('/api/learning?view=partner');check(partnerCommission.commissions.length===2,'Referral commission snapshot missing');const commissionId=partnerCommission.commissions[0].id;
 await api('/api/learning','POST',{action:'commission',id:commissionId,state:'approved',reason:'QA approval'});await api('/api/learning','POST',{action:'commission',id:commissionId,state:'available',reason:'QA release'});
 const payout=(await partnerApi('/api/learning','POST',{action:'payout.request',key:randomUUID(),details:'Bank sintetis'})).result;
 await api('/api/learning','POST',{action:'payout',id:payout.id,state:'approved',reason:'QA approved'});await api('/api/learning','POST',{action:'payout',id:payout.id,state:'paid',reason:'SYNTHETIC-TRANSFER'});
 check((await partnerApi('/api/learning?view=partner')).available===0,'Paid payout retained balance');
 await api('/api/learning','POST',{action:'product.save',id:lp.id,title:'Kelas Uji',slug:'kelas-uji',description:'Sintetis untuk QA',kind:'course',price:150000,state:'published',accessDays:30,commissionBps:0,attributionEnabled:false});
 check((await memberApi('/api/learning?view=dashboard')).purchases.some(p=>p.total===100000||p.total==='100000'),'Original order price changed');
 const summary=await api('/api/admin/orders','GET');check(Boolean(summary),'Order endpoint unavailable after upgrade');
 await command(['scripts/audit-launch.mjs']);
 for(const key of ['simulation','operational','outstanding']){const html29=await privatePage('/admin/pesanan?doit='+key,'Pesanan');check(!html29.includes('Daftar pesanan belum dapat dibaca')&&!html29.includes('Filter Doit.id tidak valid'),'Filter '+key)}
 console.log('PASS V29 order filters and read-only audit');
 await api('/api/admin/orders/'+lo.id,'POST',{action:'refund',amount:100000,reason:'Synthetic refund',reference:'LEARN-RF',key:randomUUID()});
 check((await memberApi('/api/learning?view=dashboard')).grants.some(g=>g.status==='suspended'),'Refund did not suspend original grant');

 // Version 0.10 regression: unified services, protected ebook upload, service affiliate and deletes.
 const catalog10=(await memberApi('/api/learning?view=catalog')).products;
 for(const key of ['tesPersonal','tesPasangan','paketKeluarga','paketKeluargaPlus']) check(catalog10.some(p=>p.source_product_key===key),'Missing unified service '+key);
 const family=catalog10.find(p=>p.source_product_key==='paketKeluarga');
 await api('/api/learning','POST',{action:'product.save',...family,price:Number(family.price),commissionBps:1000,attributionEnabled:true});
 const selectedReferral=await fetch(origin+'/r/synthetic-partner?to=/belajar&product=paketKeluarga',{redirect:'manual'});
 check(selectedReferral.headers.get('location')==='/produk/layanan/paketKeluarga','Product referral exposes internal host or loses product');
 const serviceLeadResponse=await fetch(origin+'/api/interests',{method:'POST',headers:{'Content-Type':'application/json',Cookie:refCookie},body:JSON.stringify({name:'Family Referral QA',phone:'081234500009',email:'family@example.test',city:'Bandung',service:'Paket Tes Keluarga',productKey:'paketKeluarga',sourcePath:'/belajar',leadType:'test_service',consentToContact:true,consentToShare:true,idempotencyKey:randomUUID(),startedAt:Date.now()-3000})});
 check(serviceLeadResponse.ok,'Service referral form failed');
 const serviceLead=(await db.query("SELECT id FROM public_interest_leads WHERE name='Family Referral QA'")).rows[0];
 const familyOrder=(await api('/api/admin/orders','POST',{leadId:Number(serviceLead.id),key:randomUUID(),lines:[{name:family.title,unitPrice:Number(family.price),quantity:1}]})).order;
 await api('/api/admin/orders/'+familyOrder.id,'POST',{action:'issue',key:randomUUID()});
 await api('/api/admin/orders/'+familyOrder.id,'POST',{action:'receipt',amount:Number(family.price),reason:'Family QA',reference:'FAMILY-QA',key:randomUUID()});
 const familyEntry=(await partnerApi('/api/learning?view=partner')).commissions.find(e=>e.order_number===familyOrder.number);
 check(Number(familyEntry?.amount)===Math.floor(Number(family.price)*1000/10000),'Service commission missing or wrong amount');
 const form=new FormData();form.set('file',new Blob(['%PDF-1.4\nSynthetic ebook QA'],{type:'application/pdf'}),'ebook.pdf');
 const upload=await fetch(origin+'/api/learning/upload',{method:'POST',headers:{Cookie:cookie,Origin:origin},body:form});const uploaded=await upload.json();check(upload.ok,'Private ebook upload failed '+JSON.stringify(uploaded));
 const ebook=(await api('/api/learning','POST',{action:'product.save',title:'Ebook Praktis STIFIn',slug:'',kind:'ebook',state:'published',price:0,ebookFilePath:uploaded.filePath})).result;
 check(ebook.slug==='ebook-praktis-stifin','Automatic slug failed');
 const ebookOrder=(await memberApi('/api/learning','POST',{action:'checkout',productId:ebook.id,key:randomUUID(),name:'Learner QA',phone:'081234'})).result;check(ebookOrder.free,'Free ebook grant failed');
 const bookFile=(await memberApi('/api/learning?view=syllabus&id='+ebook.id)).lessons[0];
 check((await fetch(origin+'/api/learning/files/'+bookFile.id,{headers:{Cookie:memberCookie}})).ok,'Ebook download denied to owner');
 check((await fetch(origin+'/api/learning/files/'+bookFile.id,{headers:{Cookie:promoterCookie}})).status===400,'Ebook exposed to unrelated partner');
 const unused=(await api('/api/learning','POST',{action:'product.save',title:'Draft salah',kind:'course',state:'draft',price:0})).result;
 check((await api('/api/learning','POST',{action:'product.delete',id:unused.id})).result.archived,'Unused product cannot be archived');
 check((await api('/api/learning','POST',{action:'product.delete',id:ebook.id})).result.archived,'Purchased ebook is not archived safely');
 console.log('PASS: 0.10 unified legacy catalog, product-specific relative referral, CRM service paid commission, auto slug, private ebook upload/download ownership, delete and archive.');

 const landingHtml=await (await fetch(origin+'/tes-stifin')).text();check(landingHtml.includes('href="/produk/layanan/paketKeluarga"'),'Landing product link differs from canonical detail');
 const affiliateHtml=await (await fetch(origin+'/affiliate')).text();check(!affiliateHtml.includes('belum menyediakan akun affiliate'),'Obsolete affiliate account claim remains');check(affiliateHtml.includes('/akun/mitra'),'Affiliate landing misses partner entry');
 for(const font of ['manrope-latin','dm-sans-latin']){const asset=await fetch(origin+'/fonts/'+font+'.woff2');check(asset.ok&&(await asset.arrayBuffer()).byteLength>10000,'Missing local font '+font);}
 const familyDetail=await fetch(origin+'/produk/layanan/paketKeluarga');const familyDetailHtml=await familyDetail.text();check(familyDetailHtml.includes('rel="canonical" href="'+origin+'/produk/layanan/paketKeluarga"')||familyDetailHtml.includes('https://konsepstifin.com/produk/layanan/paketKeluarga'),'Product canonical points to the wrong page');check(familyDetail.ok&&familyDetailHtml.includes('Tes STIFIn Keluarga')&&/Ajukan (?:Family Test|layanan ini)|Bandingkan Paket/i.test(familyDetailHtml),'Canonical family detail failed');
 const oldFamily=await fetch(origin+'/belajar?product=paketKeluarga');check(oldFamily.url.endsWith('/produk/layanan/paketKeluarga')||await pageRedirects(oldFamily,'/produk/layanan/paketKeluarga'),'Old catalog product link not redirected');
 const workshopCatalog=(await (await fetch(origin+'/api/learning?view=catalog')).json()).products;
 for(const [key,amount] of [['wsl1',750000],['wsl2',4500000],['idDanAlat',4500000],['paketPromotor',8500000]]){
  const item=workshopCatalog.find(p=>p.source_product_key===key);
  check(Number(item?.price)===amount,'Workshop catalog price mismatch: '+key);
  const response=await fetch(origin+'/produk/layanan/'+key);
  check(response.ok&&(await response.text()).includes('Rp'+amount.toLocaleString('id-ID')),'Workshop detail price mismatch: '+key);
 }
 const workshopBundle=workshopCatalog.find(p=>p.source_product_key==='paketPromotor');
 check(Number(workshopBundle.compare_at_price)===9750000,'Workshop package comparison missing');
 const workshopLanding=await (await fetch(origin+'/jadi-promotor')).text();
 check(workshopLanding.includes('id="year-end-workshop"')&&workshopLanding.includes('<s>Rp9.750.000</s>')&&workshopLanding.includes('Rp8.500.000'),'Workshop landing prices or anchor missing');
 console.log('PASS: workshop catalog, product details, comparison price and workshop anchor.');
 const digitalDetail=await fetch(origin+'/produk/kelas-uji');check(digitalDetail.ok&&(await digitalDetail.text()).includes('Masuk untuk melanjutkan'),'Canonical digital detail missing checkout');
 const newVideo=(await api('/api/learning','POST',{action:'lesson.save',productId:lp.id,module:'Modul 1',title:'Video Pendahuluan',kind:'video',url:'https://youtu.be/M7lc1UVf-VE',required:false,state:'published',position:2})).result;
 check(Boolean(newVideo.id),'Video lesson was not saved');
 const fastClass=await memberApi('/api/learning?view=classroom&id='+lp.id);check(Number(fastClass.grant?.product_id)===Number(lp.id)&&Boolean(fastClass.material),'Scoped classroom response missing');check(!JSON.stringify(fastClass).includes('file_path'),'Classroom exposes storage paths');check(!('purchases' in fastClass)&&!('tickets' in fastClass),'Classroom loads unrelated dashboard data');
 const lightAccess=await memberApi('/api/learning?view=dashboard&section=classes');check(Array.isArray(lightAccess.grants)&&Array.isArray(lightAccess.progress)&&!('purchases' in lightAccess),'Access library still returns full dashboard');
 console.log('PASS: focused classroom response, protected files, and section-scoped access library.');
 const serviceFixture=(await db.query("INSERT INTO public_interest_leads(name,phone,service,status,scheduled_at) VALUES('QA member','0','Jadwal Contoh QA','dijadwalkan',now()+interval '2 days') RETURNING id")).rows[0];
 await db.query("INSERT INTO lead_status_history(lead_id,old_status,new_status,note,actor,event_type,details) VALUES($1,'baru','dijadwalkan','QA','QA','created',jsonb_build_object('requestOwner',$2::text))",[serviceFixture.id,member40]);
 const owned=await (await fetch(origin+'/akun/aktivitas',{headers:{Cookie:memberCookie}})).text();
 const unrelated=await (await fetch(origin+'/akun/aktivitas',{headers:{Cookie:promoterCookie}})).text();
 check(owned.includes('Jadwal Contoh QA') && owned.includes('Unduh pengingat kalender') && !unrelated.includes('Jadwal Contoh QA'),'Private service schedule ownership failed '+JSON.stringify([owned.includes('Jadwal Contoh QA'),owned.includes('Unduh pengingat kalender'),unrelated.includes('Jadwal Contoh QA'),owned.includes('Riwayat belum'),owned.includes('Kabar saya')]));
 console.log('PASS private service schedule');
 console.log('PASS: canonical service/digital detail, legacy product redirects and shared checkout destination.');
 if(process.env.LAUNCH_QA_MODULE){
  const {chromium}=await import(process.env.LAUNCH_QA_MODULE);
  const browser=await chromium.launch({executablePath:process.env.LAUNCH_CHROMIUM,headless:true,args:['--no-sandbox']});
  try{
   const page=await browser.newPage();
   await page.route('**/*',r=>r.request().url().startsWith(origin+'/')?r.continue():r.abort());
   const faults=[];
   page.on('pageerror',e=>faults.push(e.message.slice(0,100)));
   for(const [session,urls] of [[null,['/','/tes-stifin','/jadi-promotor','/akun/daftar','/login','/akun/pulihkan','/produk/kelas-uji?checkout=1']],[memberCookie,['/akun','/akun/aktivitas','/akun/keranjang','/akun/profil','/akun/ebook','/belajar?tab=classes','/belajar/kelas/'+lp.id]],[promoterCookie,['/akun/mitra?tab=growth','/akun/mitra/agenda','/akun/mitra?tab=growth&kit=customer#kit18','/akun']],[cookie,['/admin','/admin/pengaturan#member-terdaftar','/admin/kelas?section=products','/admin/website']]]){
    await page.context().clearCookies();
    if(session)await page.context().addCookies([{name:session.split('=')[0],value:session.split('=')[1],url:origin}]);
    for(const url of urls){
     await page.setViewportSize({width:390,height:844});
     const res=await page.goto(origin+url,{waitUntil:'domcontentloaded'});
     await page.waitForLoadState('networkidle',{timeout:1600}).catch(()=>{});
     if(url==='/akun'&&session===memberCookie){
       const dock=page.getByRole('region',{name:'Pintasan saya'});
       await dock.getByRole('button',{name:'Atur pintasan'}).click({timeout:6000});
       await dock.getByRole('button',{name:/1 · Kelas/}).click();
       check(await dock.getByRole('button',{name:/Simpan/}).isDisabled(),'Incomplete shortcut list can be saved');
       await dock.getByRole('button',{name:/· Profil/}).click();
       await dock.getByRole('button',{name:/Simpan/}).click();
       await page.reload({waitUntil:'domcontentloaded'});
       await dock.getByRole('link',{name:'Profil'}).waitFor({timeout:6000});
       check(await dock.getByRole('link').count()===4,'Shortcut count after reload');
     }
     if(url==='/akun/aktivitas'){
       await page.getByLabel('Cari layanan atau nomor KSF').fill('Jadwal Contoh QA');
       await page.getByText('Unduh pengingat kalender',{exact:true}).first().waitFor({timeout:6000});
     }
     if(url.includes('kit=customer')){
       const selector=page.getByLabel('Layanan yang ingin dibagikan');
       await selector.waitFor({timeout:7000});
       check(await selector.inputValue()==='customer','Wrong kit selected');
     }
     if(url==='/akun/mitra?tab=growth'){
       await page.getByRole('region',{name:'Prioritas hari ini'}).waitFor({state:'visible'});
     }
     if(url==='/admin/kelas?section=products'){
       await page.locator('#admin-primary-menu a[aria-current="page"][href="/admin/kelas?section=products"]').waitFor({state:'attached'});
       await page.locator('td small').filter({hasText:/Katalog Rp/}).first().waitFor({timeout:12000});
       console.log('PASS V28 public price in inventory');
     }
     for(const width of [390,320,1440]){
      await page.setViewportSize({width,height:844});
      const view=await page.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,title:document.querySelector('h1')?.textContent?.slice(0,55),bad:document.body.innerText.includes('Application error'),wide:[...document.querySelectorAll('main *')].filter(n=>n.getBoundingClientRect().right>innerWidth+3).slice(0,3).map(n=>n.tagName+'.'+n.className)}));
      if(width===390||view.overflow>2)console.log('QA26',url,width,res.status(),new URL(page.url()).pathname,JSON.stringify(view));
      if(!res.ok()||view.bad||view.overflow>2||new URL(page.url()).pathname!==new URL(origin+url).pathname)faults.push(url+' '+width);
     }
    }
   }
   console.log('QA26 faults',JSON.stringify(faults));check(!faults.length,'Layout or browser errors');
  }finally{await browser.close()}
 }
 if(process.env.LEARNING_VISUAL_QA_MODULE){
  const {chromium}=await import(process.env.LEARNING_VISUAL_QA_MODULE);const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  try{const page=await browser.newPage({viewport:{width:1440,height:1000}});const browserReads=[];page.on('request',r=>{if(r.url().includes('/api/learning?'))browserReads.push(new URL(r.url()).search);});page.on('pageerror',e=>console.log('Browser script error:',e.message));page.on('requestfailed',r=>{if(r.url().includes('/api/learning'))console.log('Browser read failure:',r.failure()?.errorText);});page.on('response',r=>{if(r.url().includes('/api/learning')&&!r.ok())console.log('Browser read HTTP:',r.status(),new URL(r.url()).pathname+new URL(r.url()).search);});await page.context().addCookies([{name:memberCookie.split('=')[0],value:memberCookie.split('=')[1],url:origin}]);await page.goto(origin+'/belajar?tab=classes');await page.getByRole('heading',{name:'Kelas Uji',exact:true}).first().waitFor();check(browserReads.some(u=>u.includes('section=classes'))&&!browserReads.some(u=>u.includes('view=catalog')),'Access library eagerly fetched catalog or full dashboard');const browserData=await page.evaluate(async()=>{const r=await fetch('/api/learning?view=dashboard');const d=await r.json();return {status:r.status,grants:d.grants?.length,message:d.message};});console.log('Browser dashboard check:',JSON.stringify(browserData));const browserCatalog=await page.evaluate(async()=>{const r=await fetch('/api/learning?view=catalog');const d=await r.json();return {status:r.status,products:d.products?.length,message:d.message};});console.log('Browser catalog check:',JSON.stringify(browserCatalog));check(browserCatalog.status===200,'Browser catalog API failed');await writeFile(process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-initial.txt'),await page.locator('body').innerText());await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-initial.png'),fullPage:true});await page.getByRole('heading',{name:'Kelas Uji',exact:true}).first().waitFor();await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT||image+'/learning.png',fullPage:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:(process.env.LEARNING_VISUAL_QA_OUTPUT||image+'/learning.png').replace('.png','-mobile.png'),fullPage:true});

  check(await page.locator('iframe').count()===0,'Access library contains an embedded player');browserReads.length=0;await page.getByRole('link',{name:/Lanjutkan belajar|Mulai belajar/}).first().click();await page.waitForURL('**/belajar/kelas/**');await page.getByRole('button',{name:/Daftar materi/}).waitFor();check(browserReads.some(u=>u.includes('view=classroom'))&&!browserReads.some(u=>u.includes('view=dashboard')||u.includes('view=syllabus')),'Classroom still requires chained dashboard and syllabus requests');await page.getByRole('button',{name:/Daftar materi/}).click();await page.getByRole('button',{name:/Video Pendahuluan/}).click();await page.locator('iframe[title="Video Pendahuluan"]').waitFor();check(await page.locator('iframe[title="Video Pendahuluan"]').getAttribute('src')==='https://www.youtube-nocookie.com/embed/M7lc1UVf-VE?rel=0&playsinline=1','Video not embedded');check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Classroom overflows at 390px');await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-video-mobile.png'),fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-classroom-desktop.png'),fullPage:true});await page.setViewportSize({width:320,height:844});check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Classroom overflows at 320px');await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-classroom-320.png'),fullPage:true});
  await page.goto(origin+'/sertifikat/'+cert.code);await page.getByRole('heading',{name:'SERTIFIKAT',exact:true}).waitFor();await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-certificate.png'),fullPage:true});await page.pdf({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-certificate.pdf'),format:'A4',landscape:true,printBackground:true,preferCSSPageSize:true});await page.setViewportSize({width:390,height:844});await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-certificate-mobile.png'),fullPage:true});
  await page.goto(origin+'/produk/layanan/paketKeluarga');await page.getByRole('button',{name:/Ajukan Family Test|Ajukan layanan ini|Bandingkan Paket/i}).waitFor();await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-product-mobile.png'),fullPage:true});check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Product detail overflows mobile');
  await page.context().clearCookies();await page.context().addCookies([{name:cookie.split('=')[0],value:cookie.split('=')[1],url:origin}]);await page.goto(origin+'/admin/kelas?section=products');await page.getByRole('heading',{name:'Semua produk',exact:true}).waitFor();await page.getByRole('button',{name:'Edit',exact:true}).first().waitFor();await page.screenshot({path:(process.env.LEARNING_VISUAL_QA_OUTPUT||image+'/learning.png').replace('.png','-admin-mobile.png'),fullPage:true});await page.setViewportSize({width:1440,height:1000});await page.screenshot({path:(process.env.LEARNING_VISUAL_QA_OUTPUT||image+'/learning.png').replace('.png','-admin.png'),fullPage:true});
  await page.context().clearCookies();await page.context().addCookies([{name:promoterCookie.split('=')[0],value:promoterCookie.split('=')[1],url:origin}]);await page.goto(origin+'/akun/produk');await page.getByRole('heading',{name:'Tes STIFIn Personal',exact:true}).waitFor();await page.screenshot({path:(process.env.LEARNING_VISUAL_QA_OUTPUT||image+'/learning.png').replace('.png','-partner.png'),fullPage:true});
  for(const width of [390,1440]){await page.setViewportSize({width,height:1000});check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Partner layout overflows '+width);}

  await page.goto(origin+'/akun/mitra?tab=activity');await page.getByRole('heading',{name:'Aktivitas referral',exact:true}).waitFor();await page.getByText('Peserta ',{exact:false}).first().waitFor();await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-referral-activity.png'),fullPage:true});
  const publicPages=[['home','/'],['test','/tes-stifin'],['promoter','/jadi-promotor'],['affiliate','/affiliate'],['contact','/kontak'],['about','/tentang'],['directory','/promotor'],['regions','/wilayah'],['education','/edukasi']];
  for(const [name,route] of publicPages){for(const width of [1440,390]){await page.setViewportSize({width,height:1000});await page.goto(origin+route);await page.locator('main h1').first().waitFor();await page.evaluate(()=>document.fonts.ready);check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Public page overflows: '+name+' '+width);await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-public-'+name+'-'+width+'.png'),fullPage:true});}}
  await page.setViewportSize({width:320,height:844});await page.goto(origin+'/');await page.getByLabel('Buka menu navigasi').click();await page.getByRole('navigation',{name:'Navigasi mobile'}).getByRole('link',{name:/Kelas & Ebook/}).waitFor();check(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth),'Mobile menu overflows at 320px');await page.screenshot({path:process.env.LEARNING_VISUAL_QA_OUTPUT.replace('.png','-public-menu-320.png'),fullPage:true});
  await page.route('**/tentang*',async route=>{await new Promise(resolve=>setTimeout(resolve,500));await route.continue();});await page.evaluate(()=>{const a=document.createElement('a');a.href='/tentang?qa=nav';a.textContent='QA navigation';a.id='qa-navigation';document.body.appendChild(a);});let navigationFeedback=false;page.on('console',msg=>{if(msg.text()==='QA_NAVIGATION_FEEDBACK')navigationFeedback=true;});await page.evaluate(()=>{const watch=new MutationObserver(()=>{if(document.querySelector('.navigation-pending'))console.log('QA_NAVIGATION_FEEDBACK');});watch.observe(document.body,{childList:true,subtree:true});});await page.locator('#qa-navigation').click();check(navigationFeedback,'Navigation feedback was never rendered before navigation');await page.waitForURL('**/tentang?qa=nav');await page.unroute('**/tentang*');
  console.log('PASS: lazy access/catalog loading, one classroom read path, navigation feedback and small-screen layout.');
  console.log('PASS: refreshed public home, test, promoter, affiliate, contact, about, directory, regions and education at desktop/mobile widths, plus mobile menu at 320px.');
}finally{await browser.close();}
 }
 console.log('PASS: learning registration, checkout snapshot/idempotency, partial/full payment, protected file ownership, progress, public certificate privacy, native learning worker recovery, referral commission and manual payout.');
 await privatePage('/admin/website','Editor website');
 const cms={key:'home',version:0,body:{headline:'Judul QA',phone:'08123456789'}};
 const postSite=Cookie=>fetch(origin+'/api/admin/website',{method:'POST',headers:{Cookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(cms)});
 check((await postSite(memberCookie)).status===403,'Member CMS guard');
 await api('/api/admin/website','POST',cms);
 check((await postSite(cookie)).status===409,'Stale revision accepted');
 check((await (await fetch(origin+'/')).text()).includes('Judul QA'),'Homepage missing headline');
 check((await api('/api/admin/website','POST',{...cms,version:1,body:{headline:'Baru'}})).revision.previous.headline==='Judul QA','Lost history');
 const trial=(await db.query("insert into learning_products (slug,title,kind,state,price) values ('qa-couple','Akses Couple','course','published',0) returning id")).rows[0];
 await db.query("insert into learning_lessons(product_id,module,title,kind,body,state) select $1,'Awal','Topik '||i,'text','Latihan penting '||i,'published' from generate_series(1,3)i",[trial.id]);
 for(let i=0;i<2;i++)await api('/api/admin/workbook','POST',{id:trial.id,title:'Akses Couple'});
 check((await db.query("select * from learning_lessons where product_id=$1 and module='Praktik terpandu' and not required and not preview",[trial.id])).rows.length===4,'Workbook count');
 await api('/api/admin/website','POST',{key:String(trial.id),version:0,body:{goal:'Contoh latihan',work:'Materi rahasia QA',check:'Apa hasilnya?'}});
 const qaPage=await (await fetch(origin+'/produk/qa-couple')).text();
 check(qaPage.includes('Contoh latihan')&&!qaPage.includes('Materi rahasia QA'),'Product preview scope');
 await memberApi('/api/learning','POST',{action:'checkout',productId:trial.id,key:randomUUID(),name:'Learner QA',phone:'081234567891'});
 check((await memberApi('/api/learning?view=classroom&id='+trial.id)).exercise?.work==='Materi rahasia QA','Exercise missing');
 const profileQA=async()=>check((await (await fetch(origin+'/akun/profil',{headers:{Cookie:memberCookie}})).text()).includes('Nama tampilan'),'Profile missing');
 check((await fetch(origin+work23,{headers:{Cookie:memberCookie}})).status===403,'Member may read promoter work');
 await profileQA();
 await db.query('alter table platform_learning_alerts rename to alerts_qa');
 try{await profileQA()}finally{await db.query('alter table alerts_qa rename to platform_learning_alerts')}
 const profileText=async()=>await (await fetch(origin+'/akun/profil',{headers:{Cookie:memberCookie}})).text();
 const hint='Isi kolom kosong dari pesanan terakhir';
 check(!(await profileText()).includes(hint),'Suggestion shown over completed profile');
 await db.query("update platform_contact_profiles set display_name='' where user_id=(select id from platform_users where email='learner@example.test')");
 check((await profileText()).includes(hint),'Missing own order hint');
 const f22=new FormData();
 for(const [k,v] of Object.entries({name:'Peserta Uji',phone:'081234567810',province:'Jawa Barat',city:'Bandung'}))f22.set(k,v);
 const saved22=await fetch(origin+'/api/account/profile',{method:'POST',headers:{Origin:origin,Cookie:memberCookie},body:f22});
 check(saved22.ok&&!(await profileText()).includes(hint),'Profile not restored');
 const grant23={action:'grant',productId:trial.id,userId:(await db.query('select id from platform_users where email=$1',[memberCredentials.email])).rows[0].id,reason:'Uji duplikasi'};
 const duplicate23=await fetch(origin+'/api/learning',{method:'POST',headers:{Cookie:cookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify(grant23)});
 check(!duplicate23.ok&&(await duplicate23.text()).includes('Akses masih aktif'),'Active grant duplicated');
 await privatePage('/admin/pengaturan','Diagnostik V29');
 console.log('V22 profile suggestion and save OK');
 console.log('V21 CMS, workbook, exercises and profile OK');
 if(process.env.PG19_ZIP){
  const {createHash}=await import('node:crypto');
  const m=JSON.parse(await readFile(app+'/src/lib/pg19.json','utf8')),zip=await readFile(process.env.PG19_ZIP);
  const part=(key,body,who=cookie)=>fetch(origin+'/api/learning/pg?part='+key,{method:'POST',headers:{Cookie:who,Origin:origin},body});
  check((await part('start',undefined,memberCookie)).status===403,'Member can import books');
  await db.query("insert into learning_products (slug,title,kind,state,price) values ('penjelasan-hasil-tes','penjelasan hasil tes','ebook','published',0),('hasil-penjelasan-tes-ti','Hasil Penjelasan Tes Ti','ebook','draft',0)");
  check((await part('start')).ok,'Private database unavailable');
  check((await part(m.books[0].chunks[0],Buffer.from('wrong'))).status===400,'Wrong file accepted');
  for(const b of m.books){
   for(const [i,key] of b.chunks.entries()){
    const offset=b.start+i*786432;
    const res=await part(key,zip.subarray(offset,Math.min(offset+786432,b.start+b.packed)));
    check(res.ok,'ZIP chunk failed '+b.code+' '+res.status+' '+await res.text());
   }
  }
  const pub=await part('publish'),result=await pub.json();
  check(pub.ok&&result.books.filter(b=>b.status==='Dilengkapi').length===2&&result.books.filter(b=>b.status==='Dibuat').length===8,'PG publication failed '+JSON.stringify(result));
  const repeat=await (await part('publish')).json();
  check(repeat.books.every(b=>b.status==='Sudah ada'),'PG import not idempotent');
  const shelf=await fetch(origin+'/akun/ebook',{headers:{Cookie:memberCookie}});
  check(shelf.ok&&(await shelf.text()).includes('Rak buku'),'Member library unavailable');
  for(const b of m.books){
   const row=(await db.query('select p.id,l.id as lid from learning_products p join learning_lessons l on l.product_id=p.id where p.slug=$1 and p.price=0 and p.state=\'published\'',[b.slug])).rows[0];
   const url=origin+'/api/learning/files/'+row.lid;
   check((await fetch(url)).status===401,'Anonymous access to '+b.code);
   check(!(await fetch(url,{headers:{Cookie:promoterCookie}})).ok,'Unrelated user access to '+b.code);
   const tryQuick=expectedPrice=>fetch(origin+'/api/learning',{method:'POST',headers:{Cookie:memberCookie,Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({action:'checkout',productId:row.id,key:randomUUID(),name:'Member QA',phone:'081234567891',expectedPrice,quickFree:true})});
   if(b.code==='9PG')check((await tryQuick(199000)).status===400,'Stale price accepted');
   const grant=(await memberApi('/api/learning','POST',{action:'checkout',productId:row.id,key:randomUUID(),quickFree:true,expectedPrice:0,name:'Member QA',phone:'081234567891'})).result;
   check(grant.free,'Not free '+b.code);
   if(b.code==='9PG')check((await tryQuick(0)).status===400,'Repeat activation accepted');
   const file=await fetch(url,{headers:{Cookie:memberCookie}});
   check(file.ok&&createHash('sha256').update(Buffer.from(await file.arrayBuffer())).digest('hex')===b.digest,'Download mismatch '+b.code);
   console.log('PASS PDF '+b.code);
  }
 }
 check((await fetch(origin+'/api/admin/check-books',{headers:{Cookie:memberCookie}})).status===403,'Member can check private inventory');
 void (await db.query("INSERT INTO learning_products(slug,title,kind,state,price) VALUES ('qa-missing','QA File Missing','ebook','published',0) returning id")).rows[0];
 const report26=await api('/api/admin/check-books','GET');
 check(report26.count>0&&report26.failed.includes('QA File Missing'),'Missing ebook report');
 console.log('QA26 books',report26.count,'flagged',report26.failed.length);
 const summary27=await privatePage('/admin','Kesiapan operasional');
 check(summary27.includes('produk digital terbit')&&!summary27.includes('Ringkasan belum tersedia.'),'Admin metrics missing');
 const seo27=await (await fetch(origin+'/produk/kelas-uji?checkout=1')).text();
 check(seo27.includes('noindex'),'Checkout missing noindex');
 console.log('PASS V27 launch dashboard and checkout robots');
 const updated24='QA-'+randomUUID();
 await api('/api/admin/accounts','PATCH',{id:grant23.userId,password:updated24});
 check(!(await fetch(origin+'/api/learning?view=dashboard',{headers:{Cookie:memberCookie}})).ok,'Previous session still usable after reset');
 const login24=await fetch(origin+'/api/account/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({...memberCredentials,password:updated24})});
 check(login24.ok,'Unable to sign in after reset');
 const dash24=await fetch(origin+'/api/learning?view=dashboard',{headers:{Cookie:login24.headers.get('set-cookie').split(';')[0]}});
 check(dash24.ok&&(await dash24.json()).grants.some(g=>Number(g.product_id)===Number(trial.id)),'Access lost after reset');
 console.log('PASS V24 reset, fresh login and retained classroom access');
 await api('/api/admin/logout','POST',{});check((await fetch(origin+'/api/admin/orders',{headers:{Cookie:cookie}})).status===401,'Revoked session still accepted');
 if(!native&&process.env.LAUNCH_RESTORE_QA==='1'){
  const snapshotQuery='SELECT (SELECT count(*) FROM learning_grants) AS grants,(SELECT count(*) FROM learning_purchases) AS purchases,(SELECT count(*) FROM platform_users) AS users,(SELECT count(*) FROM ks_partner_work) AS work';
  const expected=(await db.query(snapshotQuery)).rows[0];
  const copy=await PGlite.create({loadDataDir:await db.dumpDataDir()});
  try{
   const actual=(await copy.query(snapshotQuery)).rows[0];
   check(JSON.stringify(expected)===JSON.stringify(actual)&&Number(actual.grants)>0,'Test snapshot differs');
   console.log('PASS QA26 synthetic snapshot restore',JSON.stringify(actual));
  }finally{await copy.close()}
 }
 console.log('PASS: standalone operators, network import/idempotency, 10 pending promoters+owner, one-use activation, promoter login/scoped leads/admin denial, referral aliases/attribution, own voucher balance, checkout idempotency, payment-triggered test fulfillment, native worker recovery, voucher ownership/SSR, privacy headers, admin login, CSRF, settings, CRM, order issue/payment dedupe, private SSR pages, logout.');
 console.log('Disposable test database only; does not use DATABASE_URL supplied by your environment. No Docker or real PostgreSQL concurrency claim. Browser checks run only when LEARNING_VISUAL_QA_MODULE is supplied.');
}catch(error){console.error(error instanceof Error?error.message:'Smoke test failed');console.error((await readFile(path.join(image,'smoke.log'),'utf8')).slice(-5000));process.exitCode=1;}
finally{if(server){server.kill('SIGTERM');await new Promise(resolve=>server.exitCode!==null?resolve():server.once('exit',resolve));}await socket?.stop();await new Promise(resolve=>setTimeout(resolve,100));await db.close();await new Promise(resolve=>logs.end(resolve));await rm(image,{recursive:true,force:true});}
