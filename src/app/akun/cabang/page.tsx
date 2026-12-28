import Horizon from '../components/horizon';
import Dock from '../components/dock';
import Trend from './trend';
import { Priority } from '../components/priority';
import Coaching from './coaching';
import MemberMenu from '../components/member-menu';
import {getDatabaseClient} from '@/lib/article-store';
import {dailyPlan} from '@/lib/pace';
import styles from './growth.module.css';
import {saveGoals} from './goals';
type Row=Record<string,unknown>;
const measures=[['tests','Tes tercatat'],['promoters','Profil promotor baru'],['learners','Member referral belajar']] as const;
import StudyHub from '../components/study-hub';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAccountPrincipal, getIdentityStore } from '@/lib/identity/server';
import { branchReportMonthRange, currentBranchReportMonth, loadTestReportRange } from '@/lib/stifin-branch-report';
import { summarizeBranchTests, validBranchMonth, parsePlanningTarget, targetProgress } from '@/lib/identity/branch-metrics';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Dashboard Cabang | KonsepSTIFIn' };
export default async function BranchDashboard({ searchParams }: { searchParams: Promise<{ bulan?: string | string[]; hasil?:string; target?: string | string[] }> }) {
  const principal = await getAccountPrincipal();
  if (!principal?.active || !principal.sessionValid) redirect('/akun/login?next=%2Fakun%2Fcabang');
  if (!principal.roles.includes('branch_manager')) return <main className="portal-shell"><h1>Akses kepala cabang diperlukan</h1><Link href="/akun">Kembali</Link></main>;
  let branches: Record<string, unknown>[];
  try { branches = await getIdentityStore().branchDashboard(principal.userId); }
  catch { return <main className="portal-shell"><h1>Data cabang belum tersedia</h1><p>Hubungi admin untuk memeriksa konfigurasi penugasan cabang.</p><Link href="/akun">Kembali</Link></main>; }
  const { bulan, target, hasil } = await searchParams;
  const currentMonth=currentBranchReportMonth();
  const month = validBranchMonth(bulan) ? bulan : currentMonth;

  const selected=bulan===undefined||validBranchMonth(bulan);
  const planningTarget=parsePlanningTarget(target);
  const store=getIdentityStore(), uid=principal.userId;
  const {start,end}=branchReportMonthRange(month);
  const [growth,goals,leads,activity,history]=await Promise.all([
    store.branchGrowth(uid,month).catch(()=>null),
    store.branchGoals(uid,month).catch(()=>null),
    store.branchInterests(uid,start,end).catch(()=>null),
    store.branchPartnerActivity(uid,start,end).catch(()=>null),
    store.branchHistory(uid,month).catch(()=>null)
  ]);
  const agenda=selected?await getDatabaseClient()`SELECT p.branch_code,p.name,pa.promoter_code,count(w.task) FILTER (WHERE w.task='tes-personal')::int AS clients,count(w.task) FILTER (WHERE w.task='calon-promotor')::int AS recruits,count(w.task) FILTER (WHERE w.task='ebook-pg')::int AS reading,count(w.task) FILTER (WHERE w.task='customer')::int AS customers,count(w.task)::int as tasks,count(distinct w.work_day)::int as days,max(w.work_day)::text as last_day
 FROM platform_promoter_profiles p JOIN platform_promoter_accounts pa ON pa.user_id=p.user_id
 LEFT JOIN ks_partner_work w ON w.user_id=p.user_id AND w.work_day>=${month+'-01'}::date AND w.work_day<${month+'-01'}::date+interval '1 month'
 WHERE EXISTS(SELECT 1 FROM platform_branch_manager_assignments a WHERE a.active AND a.user_id=${uid} AND a.branch_code=p.branch_code)
 GROUP BY p.branch_code,p.name,pa.promoter_code ORDER BY tasks,p.name`.catch(()=>null):null;
  const reports=new Map<string,ReturnType<typeof summarizeBranchTests>>();
  // Only fetch detailed reports on explicit request. Never serialize participant rows.
  if(validBranchMonth(bulan)) for(const branch of branches){
    const code=String(branch.code);
    try {
      const report=await loadTestReportRange(start,end,code);
      reports.set(code,summarizeBranchTests(report.rows,report.skippedRows));
    } catch { /* show last sync date or unavailable */ }
  }
  const find=(rows:Row[]|null,code:string)=>rows?.find(r=>r.branch_code===code);
  const counts=branches.map(b=>find(leads,String(b.code))?.fresh);
  const fresh=selected&&counts.every(n=>n!=null)?counts.reduce<number>((sum,n)=>sum+Number(n),0):null;
  return <main className="portal-shell">
    <MemberMenu roles={principal.roles} active="/akun/cabang"/>
    <Horizon label="BRANCH MANAGER" title={branches.length===1?String(branches[0].name):'Dashboard Branch Manager'}
      detail={'Periode '+month+' · WIB'} metrics={branches.length?[
        ['Cabang',branches.length,'#cabang-0'],
        ['Akun aktif',branches.reduce((sum,b)=>sum+Number(b.active_count),0),'#cabang-0'],
        ['Pengajuan baru',fresh,branches.length===1?'#pengajuan-0':'#daftar-cabang']
      ]:undefined}/>
    {branches.length>0&&<Dock scope="cabang" items={[
      ['Laporan','#laporan-tes','chart'],['Pembinaan','/akun/cabang/pembinaan','calendar'],
      ['Jaringan','#pengembangan','person'],['Belajar','#ruang-belajar','book'],
      ['Profil','/akun/profil','person'],['Kelas','/belajar?tab=classes','book']
    ]}/>}
    <details><summary>Menu cabang dan akun</summary>
    <header className="portal-header"><Link href="/belajar?tab=classes">Ruang belajar</Link><Link href="/akun/profil">Profil saya</Link><Link href="/akun/metode-masuk">Metode masuk</Link></header>
    <nav className="ks-jump" aria-label="Pintasan kepala cabang">
      {branches.length>0&&<a href="#laporan-tes">Laporan tes</a>}
      {selected&&<a href="#aktivitas-mitra">Aktivitas mitra</a>}
      <a href="#pengembangan">Jaringan</a>
      <Link href="/akun/cabang/pembinaan">Pembinaan pekanan</Link>
      <a href="#ruang-belajar">Ruang belajar</a>
    </nav>
    </details>
    {!branches.length?<section className="portal-card">Belum ada penugasan cabang aktif. Hubungi admin.</section>:
    <section id="laporan-tes" className="portal-card"><h2>Laporan tes bulanan</h2>
      <form action="/akun/cabang" className={styles.form}>
        <label>Periode<input type="month" name="bulan" defaultValue={month} required/></label>
        <label>Simulasi tes (opsional)<input type="number" name="target" min={1} max={999999} defaultValue={planningTarget??undefined}/></label>
        <button type="submit">Periksa laporan terbaru</button>
      </form>
      {!selected&&<p role="alert">Periode tidak valid. Menampilkan bulan berjalan.</p>}
      {hasil==='tersimpan'&&<p role="status">Target cabang tersimpan.</p>}
      {hasil==='gagal'&&<p role="alert">Target belum tersimpan. Periksa angka dan penugasan cabang.</p>}
      <small>Profil dan referral mengikuti pemetaan promotor saat ini. Member dihitung sekali bila menyelesaikan minimal satu materi pada periode tersebut setelah mendaftar lewat referral promotor cabang.</small>
    </section>}
    {branches.length>1&&<nav id="daftar-cabang" className="ks-jump" aria-label="Pilih cabang">{branches.map((branch,i)=><a key={String(branch.code)} href={'#cabang-'+i}>{String(branch.name)} · {String(branch.code)} · {String(counts[i]??'—')} baru</a>)}</nav>}
    {branches.map((branch,i)=>{
      const code=String(branch.code),g=find(growth,code),goal=find(goals,code),lead=find(leads,code),live=reports.get(code);
      const actual:Row={...g,tests:live?.skippedRows?null:live?.total??g?.total};
      const previous=history?.filter(row=>row.branch_code===code);
      const digital=new Map(activity?.filter(a=>a.branch_code===code).map(a=>[String(a.promoter_code),a]));
      const team=agenda?.filter(a=>a.branch_code===code).map(a=>{
        const partner=digital.get(String(a.promoter_code));
        return {name:String(a.name),code:String(a.promoter_code),last:String(a.last_day||''),tasks:Number(a.tasks),
          clients:Number(a.clients),recruits:Number(a.recruits),days:Number(a.days),
          registrations:partner?Number(partner.registrations):null,orders:partner?Number(partner.receipt_orders):null};
      });
      return <section id={'cabang-'+i} className="portal-card" key={code}>
        <small>{code} · {String(branch.regency_name)}</small><h2>{String(branch.name)}</h2>
        <p>{String(branch.active_count)} dari {String(branch.promoter_count)} akun promotor aktif secara administratif.</p>
        {selected && <Priority label={'Fokus cabang · '+month}
          title={lead == null ? 'Data pengajuan belum tersedia' : Number(lead.fresh)>0 ? lead.fresh+' pengajuan baru' : 'Tinjau pembinaan promotor'}
          detail={agenda ? agenda.filter(a=>a.branch_code===code && Number(a.tasks)>0).length+' dari '+agenda.filter(a=>a.branch_code===code).length+' promotor mencatat kegiatan pada periode ini.' : 'Agenda promotor belum dapat dimuat.'}
          action={!lead || Number(lead.fresh)>0?'branch_review':'branch_coach'}
          cta={!lead || Number(lead.fresh)>0?'Periksa pengajuan':'Tinjau pembinaan'}
          href={(!lead || Number(lead.fresh)>0?'#pengajuan-':'#pembinaan-')+i}/>}
        <div className={styles.grid}>{measures.map(([key,label])=>{
          const value=actual[key],limit=Number(goal?.[key]),pct=value==null?null:targetProgress(Number(value),limit||null);
          const pace=value==null?null:dailyPlan(month,Number(value),limit);
          return <div key={key} className={styles.metric}><b>{label}</b>{pace&&<small>Rata-rata yang dibutuhkan per hari sampai akhir bulan · {pace} (termasuk hari ini)</small>}
            <strong>{value==null?'—':String(value)}{limit>0&&<small> / {limit}</small>}</strong>
            {pct!==null?<><progress max={limit} value={Math.min(Number(value),limit)} aria-label={label}/><small>{pct}% · {Number(value)>=limit?'Target tercapai':'Kurang '+(limit-Number(value))}</small></>:<small>{value==null?'Data belum tersedia':goals?'Belum ada target':'Target tidak tersedia'}</small>}
          </div>
        })}</div>
        <p>{live?live.skippedRows?'Laporan belum lengkap. '+live.total+' tes terbaca, '+live.skippedRows+' baris tidak valid.':'Laporan tes diperiksa langsung.':(validBranchMonth(bulan)?'Pemeriksaan langsung gagal. ':'')+(g?.updated_at?'Sinkronisasi tes terakhir '+new Date(String(g.updated_at)).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' WIB.':'Laporan tes belum tersedia.')}</p>
        {previous?.length===5?<Trend currentMonth={currentMonth} points={[
          ...previous.map(row=>({period:String(row.period),total:row.total==null?null:Number(row.total),target:row.tests==null?null:Number(row.tests)})),
          {period:month,total:actual.tests==null?null:Number(actual.tests),target:goal?Number(goal.tests):null}
        ]}/>:<p>Riwayat tes enam bulan belum dapat dimuat.</p>}
        {goal&&month>=currentMonth&&actual.tests!=null&&Number(goal.tests)>Number(actual.tests)&&<div className="lr-card"><strong>Rencana pendampingan · {month}</strong><p>Selisih target {Number(goal.tests)-Number(actual.tests)} tes. {Number(branch.active_count)>0?'Jika dibagi rata, sekitar '+Math.ceil((Number(goal.tests)-Number(actual.tests))/Number(branch.active_count))+' tes per akun promotor aktif, dibulatkan ke atas. Konfirmasikan kesediaan tiap promotor.':'Periksa penugasan promotor sebelum membagi target.'}</p><details><summary>Agenda rapat pekan ini</summary><ol><li>Tanyakan siapa yang siap melayani dan kapan.</li><li>Sepakati jumlah percakapan dengan calon klien yang bersedia.</li><li>Catat jadwal yang disepakati dan tinjau hasil pekan depan.</li></ol></details></div>}
        {planningTarget&&actual.tests!=null&&<p>Simulasi pribadi · {planningTarget} tes · {targetProgress(Number(actual.tests),planningTarget)}% tercapai. Simulasi tidak disimpan.</p>}
        {goals?<details><summary style={{cursor:'pointer'}}>Atur target bersama cabang · {month}</summary>
          <form action={saveGoals} className={styles.form} key={month+String(goal?.created_at)}>
            <input type="hidden" name="code" value={code}/><input type="hidden" name="bulan" value={month}/>
            {measures.map(([key,label])=><label key={key}>{label}<input required type="number" name={key} min={1} max={999999} defaultValue={goal?Number(goal[key]):undefined}/></label>)}
            <button>Simpan target</button>
          </form><small>Perubahan berlaku untuk semua pengelola cabang ini dan dicatat dalam riwayat.</small>
        </details>:<p>Target belum dapat dimuat. Minta admin memeriksa migrasi 043.</p>}
        <div id={'pembinaan-'+i} style={{scrollMarginTop:100}}>{team?<Coaching key={code+month} month={month} rows={team}/>:<p>Agenda belum dapat dimuat. Prioritas pembinaan belum tersedia.</p>}</div>
        <details><summary>Agenda promotor · {month}</summary><small>Centang mandiri dari akun promotor sesuai cabang saat ini. Satu kegiatan dihitung paling banyak sekali per hari. Angka nol tidak menunjukkan aktivitas di luar platform.</small>
 {agenda?<ul>{agenda.filter(a=>a.branch_code===code).map(a=><li key={String(a.promoter_code)}>{String(a.name)} · {String(a.days)} hari · {String(a.tasks)} kegiatan<br/><small>Prospek tes {String(a.clients)} · Rekrutmen {String(a.recruits)} · Berbagi ebook {String(a.reading)} · Penawaran kelas {String(a.customers)}</small></li>)}</ul>:<p>Agenda belum tersedia. Periksa periode dan skema 056.</p>}</details>
 <h3 id={'pengajuan-'+i} style={{scrollMarginTop:100}}>Pengajuan dari tautan promotor</h3>
        {lead&&lead.contacted!=null&&<section aria-label="Hasil tindak lanjut tes">
          <h3>Tindak lanjut {String(lead.requests)} permintaan tes</h3>
          <div className={styles.grid}>
            {([['Kontak pertama tercatat',lead.contacted],['Berstatus dijadwalkan',lead.scheduled],['Closing tercatat',lead.closed_sales],['Tindak lanjut jatuh tempo',lead.overdue]] as const).map(([label,total])=>
              <div className={styles.metric} key={label}><span>{label}</span><strong>{String(total??'—')}</strong></div>)}
          </div>
          <small>Status saat ini untuk referral tes yang dibuat pada bulan pilihan. Satu pengajuan bisa masuk beberapa kelompok. Closing belum membuktikan pembayaran.</small>
          {Number(lead.overdue)>0&&<p><Link href={'#pembinaan-'+i}>Tinjau agenda promotor dan bahas tindak lanjut yang tertunda →</Link></p>}
        </section>}
        {lead&&lead.profiles!=null&&<div><b>{String(lead.productive)} dari {String(lead.profiles)} promotor menghasilkan pengajuan referral pada periode ini.</b>
        <p>{Number(lead.profiles)-Number(lead.productive)} profil belum menghasilkan pengajuan lewat tautan. Periksa aktivitas mitra sebelum menentukan kebutuhan pendampingan.</p><a href="#aktivitas-mitra">Lihat aktivitas mitra →</a></div>}
        {lead?<p>{String(lead.requests)} permintaan tes · {String(lead.candidates)} pengajuan calon promotor · {String(lead.fresh)} pengajuan berstatus baru.</p>:<p>Data pengajuan belum tersedia.</p>}
        {Number(lead?.fresh)>0&&<p>Koordinasikan tindak lanjut pengajuan baru dengan admin CRM.</p>}
        {goal&&g&&Number(g.promoters)<Number(goal.promoters)&&<p><Link href="/jadi-promotor">Tinjau tahapan rekrutmen untuk sesi pengenalan →</Link></p>}
        <Link href="/edukasi">Pilih materi edukasi untuk dibagikan →</Link>
      </section>
    })}
    {selected && <section id="aktivitas-mitra" className="portal-card"><h2>Aktivitas mitra dan penerimaan digital</h2>
 {activity&&activity.length>0&&<div className={styles.grid}>
 <div><strong>{activity.filter(a=>Number(a.registrations)>0).length} dari {activity.length}</strong><p>Mitra dengan pendaftaran referral</p></div>
 <div><strong>{activity.filter(a=>Number(a.receipt_orders)>0).length}</strong><p>Mitra dengan penerimaan digital</p></div>
 <div><strong>{activity.reduce((n,a)=>n+Number(a.net_receipts||0),0).toLocaleString('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0})}</strong><p>Total penerimaan bersih digital</p></div></div>}
 {activity&&activity.some(a=>!Number(a.registrations)&&!Number(a.receipt_orders))&&<details><summary>Prioritas pembinaan · Belum ada referral terdaftar atau penerimaan digital</summary><p>Hubungi secara pribadi untuk menanyakan hambatan. Angka ini tidak mencakup aktivitas tes luring.</p><ul>{activity.filter(a=>!Number(a.registrations)&&!Number(a.receipt_orders)).map(a=><li key={String(a.branch_code)+':'+String(a.promoter_code)}>{String(a.name)} · {String(a.branch_code)}</li>)}</ul></details>}<p>Menurut pemetaan cabang saat ini. Penerimaan bersih ledger mencakup koreksi dan refund, bukan laba atau omzet seluruh cabang. Pesanan dengan penerimaan tidak selalu lunas.</p>{activity === null ? <p>Laporan belum tersedia.</p> : activity.length === 0 ? <p>Belum ada mitra terpetakan.</p> : <div className={styles.table}><table><thead><tr><th>Cabang</th><th>Promotor</th><th>Registrasi referral</th><th>Pesanan dengan penerimaan</th><th>Penerimaan bersih digital (Rp)</th></tr></thead><tbody>{activity.map(row=><tr key={String(row.promoter_code)}><td>{String(row.branch_code)}</td><td>{String(row.name)} · {String(row.promoter_code)}</td><td>{String(row.registrations)}</td><td>{String(row.receipt_orders)}</td><td>{String(row.net_receipts)}</td></tr>)}</tbody></table></div>}</section>}
    <section id="pengembangan" className="portal-card"><h2>Pengembangan jaringan</h2><Link href="/jadi-promotor">Informasi rekrutmen promotor</Link>{principal.roles.some(r => r === 'promoter' || r === 'affiliate') && <p><Link href="/akun/mitra">Business Center & aktivitas referral pribadi</Link></p>}</section>
    <StudyHub branch/>
  </main>;
}
