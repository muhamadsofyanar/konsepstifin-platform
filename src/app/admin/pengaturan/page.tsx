import MailLists from './mail-lists';
import EmailStudio from './email-studio';
import CheckBooks from './check-books';
import Tabs from './settings-tabs';
import ManagerAccess from './manager-access';
import {redirect} from 'next/navigation';
import {getAdminPrincipal} from '@/lib/admin-auth';
import {getOperationsService} from '@/lib/operations-store';
import {getDatabaseClient} from '@/lib/article-store';
import MemberDirectory from './member-directory';
import SettingsManager from './settings-manager';
import ArticleAiPanel from './article-ai-panel';
import { getArticleAiConfig, articleAiStatus } from '@/lib/integration-settings';
import IntegrationPanel from './integration-panel';
import { mootaStatus } from '@/lib/moota-client';
import { starsenderStatus } from '@/lib/starsender-client';
import { getIntegrationConfig, getPublicIntegrationSettings } from '@/lib/integration-settings';
import { getPromotionSettings } from '@/lib/promotion-store';
import PromotionManager from './promotion-manager';
export const dynamic='force-dynamic';
export const metadata={title:'Pengaturan Admin | Konsep STIFIn'};
export default async function SettingsPage({searchParams}:{searchParams:Promise<{bm?:string}>}){
 const actor=await getAdminPrincipal();if(!actor)redirect('/admin/login');
  const branchStatus = (await searchParams)?.bm;
 const owner23=actor.roles.includes('super_admin');
 const health=owner23?await getDatabaseClient()`SELECT current_setting('server_version') AS version, to_regclass('learning_grants') IS NOT NULL AS lms,to_regclass('lead_status_history') IS NOT NULL AS crm, (SELECT count(*)=2 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='platform_contact_profiles' AND column_name IN ('district','reading_type')) AS profile,(SELECT count(*)=3 FROM information_schema.columns WHERE table_schema=current_schema() AND table_name='ks_partner_work' AND column_name IN ('work_day','task','user_id')) AS agenda`.then(r=>r[0]).catch(()=>null):null;
 const offers=owner23?await getDatabaseClient()`SELECT id,title FROM learning_products WHERE state='published' AND source_product_key IS NULL AND kind IN ('course','ebook') ORDER BY title`.then(rows=>rows.map(x=>({id:String(x.id),title:String(x.title)}))).catch(()=>[]):[];
 const service=getOperationsService();
 const results=await Promise.allSettled([service.settings(),service.accounts(),service.recentAudit(),getDatabaseClient()`SELECT 1 AS ready`,service.registeredMembers()]);
 const settings=results[0].status==='fulfilled'?results[0].value:null;
 const accounts=results[1].status==='fulfilled'?results[1].value:[];
 const audit=results[2].status==='fulfilled'?results[2].value:[];
 const [moota,starsender,integrationSettings,promotions,fullIntegrationConfig]=await Promise.all([mootaStatus().catch(()=>null),starsenderStatus().catch(()=>null),getPublicIntegrationSettings().catch(()=>null),getPromotionSettings().catch(()=>null),getIntegrationConfig().catch(()=>null)]);
 const ai=await getArticleAiConfig().then(articleAiStatus).catch(()=>null);
 const states=[{label:'Database',ready:results[3].status==='fulfilled'},{label:'Migrasi pengaturan',ready:Boolean(settings)},{label:'Alamat aplikasi',ready:Boolean(process.env.PLATFORM_ORIGIN)},{label:'Integrasi Moota',ready:moota?.apiConfigured},{label:'StarSender',ready:starsender?.configured},{label:'AI artikel',ready:ai&&ai[ai.provider].configured},{label:'AI Chatbot',ready:integrationSettings?.openai.apiKeyConfigured},{label:'Mailketing',ready:integrationSettings?.mailketing.apiTokenConfigured},{label:'Promo pusat',ready:Boolean(promotions?.updatedAt)}];
 return <main className="portal-page"><header className="portal-heading"><div><span className="portal-eyebrow">PENGATURAN</span><h1>Atur operasional platform</h1><p>Kelola kredensial integrasi, promo pusat, pembayaran, dan akses admin tanpa mengubah environment untuk setiap pembaruan.</p></div></header>
 {actor.roles.includes('super_admin')&&<p><a className="portal-primary" href="/admin/website">Edit beranda, halaman produk & latihan →</a></p>}
 {!settings&&<p className="portal-error" role="alert">Pengaturan belum dapat dimuat. Pastikan database terhubung dan migrasi operasi sudah dijalankan. Perubahan tidak disimpan sebelum database siap.</p>}<Tabs owner={actor.roles.includes('super_admin')} slots={{
'status':<>{owner23&&<section className="portal-card"><h2>Diagnostik V29</h2><CheckBooks/>{health?<><p>PostgreSQL {String(health.version)} · pemeriksaan struktur</p><ul>{[['Akses belajar','lms'],['Riwayat CRM','crm'],['Profil 055','profile'],['Agenda 056','agenda']].map(([label,key])=><li key={key}>{label} · {health[key]?'Tersedia':'Perlu diperiksa'}</li>)}</ul>{!health.agenda&&<p>Jalankan di terminal aplikasi <code>node scripts/partner-work.mjs</code></p>}</>:<p>Database belum terbaca.</p>}</section>}<section className="portal-status-grid" aria-label="Status sistem">{states.map(state=><div key={state.label}><span className={state.ready?'status-dot ready':'status-dot'} /><b>{state.label}</b><small>{state.ready?'Tersedia':'Belum tersedia'}</small></div>)}</section></>,
'ai-artikel':<>{ai? <ArticleAiPanel initial={ai} owner={actor.roles.includes('super_admin')} />:<section id="ai-artikel" className="portal-card" role="alert">Pengaturan ai artikel belum dapat dimuat. Muat ulang sebelum mengubah bagian ini.</section>}</>,
'mailketing':owner23?<><details><summary>List tujuan dan riwayat kontak</summary><MailLists/></details><details><summary>Email layanan otomatis</summary><EmailStudio/></details></>:null,
'integrasi':<>{moota&&starsender&&integrationSettings&&fullIntegrationConfig? <IntegrationPanel moota={moota} starsender={starsender} settings={integrationSettings} isOwner={actor.roles.includes('super_admin')} webhookUrl={`${(process.env.PLATFORM_ORIGIN || '').replace(/\/$/, '')}/api/webhooks/moota`} starsenderWebhookUrl={actor.roles.includes('super_admin') && Boolean(process.env.PLATFORM_ORIGIN) && fullIntegrationConfig?.starsender.webhookSecret ? `${(process.env.PLATFORM_ORIGIN || '').replace(/\/$/, '')}/api/webhooks/starsender?token=${encodeURIComponent(fullIntegrationConfig?.starsender.webhookSecret)}` : ''} />:<section id="integrasi" className="portal-card" role="alert">Pengaturan integrasi belum dapat dimuat. Muat ulang sebelum mengubah bagian ini.</section>}</>,
'promo-pusat':<>{promotions? <PromotionManager initialSettings={promotions} isOwner={actor.roles.includes('super_admin')} />:<section id="promo-pusat" className="portal-card" role="alert">Pengaturan promo pusat belum dapat dimuat. Muat ulang sebelum mengubah bagian ini.</section>}</>,
'akses-cabang':<>{actor.roles.includes('super_admin')&&<ManagerAccess actor={actor.userId} status={branchStatus}/>}</>,
'member-terdaftar':<><MemberDirectory offers={offers} members={results[4].status === 'fulfilled' ? results[4].value : null} isOwner={actor.roles.includes('super_admin')} /></>,
'pembayaran-admin':<><SettingsManager initialSettings={settings} initialAccounts={accounts} actorId={actor.userId} isOwner={actor.roles.includes('super_admin')}/></>,
'penyimpanan-admin':<><div className="portal-columns"><section className="portal-card" id="penyimpanan-admin"><h2>Penyimpanan & pemulihan</h2><p>Dokumen pustaka disimpan di direktori <code>/app/storage</code>. Pasang volume persisten di Coolify agar file tetap tersedia saat redeploy.</p><p>Cadangkan database PostgreSQL dan direktori file sebelum pembaruan. Jadwal backup dan uji pemulihan dikelola melalui server/Coolify.</p><p>Token integrasi Moota dan StarSender kini dapat diperbarui dari Pengaturan Admin tanpa redeploy. Nilai rahasia disimpan terenkripsi di database; DATABASE_URL tetap menjadi konfigurasi dasar server.</p></section><section className="portal-card"><h2>Aktivitas administrasi</h2>{audit.length?<ul className="portal-records">{audit.map(row=><li key={String(row.id)}><div><b>{({'branch.enabled':'Akses cabang diaktifkan','branch.disabled':'Akses cabang dinonaktifkan','settings.updated':'Pengaturan diperbarui','account.created':'Admin ditambahkan','account.updated':'Akun diperbarui','account.affiliate_granted':'Akses affiliate diaktifkan'} as Record<string,string>)[String(row.action)]||String(row.action)}</b><span>{String(row.email)}</span><time>{new Date(row.created_at as string).toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})} WIB</time></div></li>)}</ul>:<p className="portal-empty">{results[2].status==='rejected'?'Riwayat belum tersedia.':'Belum ada perubahan administrasi.'}</p>}</section></div></>}}/></main>;
}
