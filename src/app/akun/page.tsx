import {ordinaryMember} from "@/lib/ordinary-member";
import Horizon from './components/horizon';
import Dock from './components/dock';
import ContactSearch from './components/contact-search';
import {nextService} from './components/next-service';
import ContactPages,{contactUrl} from './components/contact-pages';
import MemberHome from './components/member-home';
import {getDatabaseClient} from '@/lib/article-store';
import AccountShortcuts from './components/shortcuts';
import Practice from './components/practice';
import StudyHub from './components/study-hub';
import FirstClientPlan from './components/first-client-plan';
import NextActions from './components/next-actions';
import LeadList from './components/lead-list';
import PromoterWorkbench from './components/promoter-workbench';

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAccountPrincipal } from '@/lib/identity/server';
import { getPromoterPortal } from '@/lib/network-store';
import MemberMenu from './components/member-menu';

export const dynamic = 'force-dynamic';
export default async function PromoterPortalPage({searchParams}:{searchParams?:Promise<{ruang?:string;kontak?:string;halaman?:string}>}) {
    let principal;
    try {
        principal = await getAccountPrincipal();
    }
    catch {
        return <main className="portal-shell"><section className="portal-card"><h1>Layanan akun belum tersedia</h1><p>Silakan coba kembali setelah layanan akun terhubung.</p><Link href="/akun/login">Kembali ke halaman masuk</Link></section></main>;
    }
    if (!principal || !principal.active || !principal.sessionValid)
        redirect('/akun/login');
    const isAdmin = principal.roles.some(role => role === 'admin' || role === 'super_admin');
    const isAffiliate = principal.roles.includes('affiliate');
    const params=await searchParams;
    const personal=params?.ruang==='pribadi';
    const contactView = principal.roles.includes('promoter') && !!(params?.kontak || params?.halaman);
    if (isAdmin && !personal && !contactView) redirect('/admin');
    if (!personal && principal.roles.includes('branch_manager') && !principal.roles.includes('promoter') && !isAffiliate) redirect('/akun/cabang');
    const menu = <MemberMenu roles={principal.roles} active={personal?"/akun?ruang=pribadi":principal.roles.includes("promoter")?"/akun?kontak=semua":"/akun"}/>;
    const secondary = <><AccountShortcuts roles={principal.roles}/>{!isAdmin&&<details><summary>Profil, metode masuk dan bantuan</summary><nav className="ks-jump" aria-label="Akses akun"><Link href="/akun/profil">Profil saya</Link><Link href="/akun/keamanan">Keamanan dan preferensi</Link><Link href="/akun/metode-masuk">Metode masuk</Link><Link href="/belajar?tab=orders">Pembelian saya</Link><Link href="/belajar?tab=support">Bantuan</Link></nav></details>}</>;
    const header=<>{menu}{secondary}</>;
    if (personal || (!principal.roles.includes('promoter') && !isAffiliate)){
        const [next,stage,courses,books]=await Promise.all([nextService(principal.userId).catch(()=>null),Promise.resolve().then(async()=> (await getDatabaseClient()`select m.display_name,m.workshops,m.verified_at,m.test_state,m.interests,to_jsonb(c)->>'reading_type' as reading_type from ks_member_index m left join platform_contact_profiles c on c.user_id=m.id where m.id=${principal.userId}`)[0]).catch(()=>null),
        Promise.resolve().then(async()=> (await getDatabaseClient()`SELECT p.id,p.title,p.slug,p.price, EXISTS(SELECT 1 FROM learning_grants g WHERE g.product_id=p.id AND g.user_id=${principal.userId} AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now())) AS owned
        FROM learning_products p WHERE p.kind='course' AND p.source_product_key IS NULL AND p.state='published' AND p.price>=0 AND EXISTS(SELECT 1 FROM learning_lessons l WHERE l.product_id=p.id AND l.state='published') ORDER BY owned DESC,p.price,p.id LIMIT 150`).map(c=>({id:Number(c.id),title:String(c.title),slug:String(c.slug),price:Number(c.price),owned:!!c.owned}))).catch(()=>[]),
        Promise.resolve().then(async()=> (await getDatabaseClient()`
          SELECT p.title,p.slug FROM learning_products p
          WHERE p.kind='ebook' AND p.price=0 AND p.state='published'
            AND p.source_product_key IS NULL AND trim(p.slug)<>''
            AND EXISTS (SELECT 1 FROM learning_lessons l WHERE l.product_id=p.id
              AND l.state='published' AND l.kind='file' AND trim(l.file_path)<>'')
          ORDER BY p.id`).map(b=>({title:String(b.title),slug:String(b.slug)}))).catch(()=>[])
        ])
        return <main className="portal-shell">{menu}
          <MemberHome hourWib={Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Jakarta',hourCycle:'h23',hour:'2-digit'}).format(new Date()))} personalSetup={!!stage&&ordinaryMember(principal.roles)} key={principal.userId} firstName={String(stage?.display_name??"").trim().split(/\s+/)[0].slice(0,40)} partner={principal.roles.some(role=>role==="promoter"||role==="branch_manager")} attended={/\bwsl\s*1\b|workshop\s+level\s+1\b/i.test(String(stage?.workshops??""))} next={next} courses={courses} books={books} code={String(stage?.reading_type??"")} interests={Array.isArray(stage?.interests)?stage.interests:[]}
            verify={!!stage&&!stage.verified_at} tested={stage?.test_state==='yes'}
            wantsPromotion={Array.isArray(stage?.interests)&&stage.interests.includes('Promotor')}/>
        </main>;
    }
    if (isAffiliate && !principal.roles.includes('promoter'))
        return <main className="portal-shell">{header}<StudyHub/><Practice/><section className="portal-welcome"><span className="portal-eyebrow">RUANG AFFILIATE</span><h1>Selamat datang di pusat mitra.</h1><p>Akun Anda terdaftar sebagai affiliate. Gunakan tautan dan materi promosi sesuai ketentuan kerja sama. Aktivitas affiliate tidak otomatis memberikan status promotor aktif. Ajukan peningkatan peran melalui akun ini; tidak perlu mendaftar akun baru.</p></section><section className="member-shortcuts" aria-label="Akses cepat affiliate"><Link href="/akun/mitra"><strong>Pusat bisnis affiliate</strong><span>Dapatkan klien, Rekrut promotor, Undang member dan Jual produk digital.</span><small>Pilih layanan →</small></Link><Link href="/akun/tautan"><strong>Tautan saya</strong><span>Buat dan salin tautan referral.</span><small>Kelola tautan →</small></Link><Link href="/tes-stifin#layanan"><strong>Layanan STIFIn</strong><span>Lihat layanan yang dapat Anda rekomendasikan.</span><small>Lihat layanan →</small></Link><Link href="/belajar?tab=support"><strong>Bantuan</strong><span>Hubungi tim untuk pertanyaan akun atau kerja sama.</span><small>Ajukan bantuan →</small></Link></section></main>;
    const group=params?.kontak;
    const initialContact=group==='due'||group==='new'||group==='today'||group==='upcoming'||group==='unscheduled'?group:'';
    const raw=params?.halaman;
    const page=typeof raw==='string' && /^[1-9][0-9]{0,7}$/.test(raw) && Number(raw)<=21474837 ? Number(raw):1;
    let portal;
    try {
        portal = initialContact || page>1 ? await getPromoterPortal(principal.userId,initialContact,page) : await getPromoterPortal(principal.userId);
    }
    catch {
        return <main className="portal-shell">{header}<section className="portal-card"><h1>Data cabang belum tersedia</h1><p>Hubungi kepala cabang untuk memeriksa konfigurasi dan impor jaringan.</p></section></main>;
    }
    if (!portal)
        return <main className="portal-shell">{header}<section className="portal-card"><h1>Keanggotaan cabang belum tersedia</h1><p>Akun Anda belum dipetakan ke jaringan cabang. Hubungi kepala cabang untuk memeriksa keanggotaan.</p></section></main>;
    const { profile, leads } = portal;
    const paged=portal.total>100;
    return <main className="portal-shell">{menu}
    <Horizon label={profile.isManager ? "RUANG BRANCH MANAGER" : "RUANG PROMOTOR"} title="Kontak saya" detail={profile.name+" · "+profile.branchName}
      metrics={[['Jatuh tempo',portal.due,contactUrl('due')],['Belum dihubungi',portal.fresh,contactUrl('new')],['Hari ini',portal.today,contactUrl('today')]]}/>
    <Link href="/akun/mitra?tab=growth">← Kembali ke Pusat Bisnis</Link>
    <section style={{scrollMarginTop:100}} id="my-leads" className="portal-card portal-leads"><div className="portal-section-title"><div><span className="portal-eyebrow">TINDAK LANJUT</span><h2>Kontak yang ditugaskan</h2></div><span className="portal-count">{portal.total} lead</span></div><p>Daftar ini hanya memuat kontak yang ditugaskan kepada Anda dan bersedia dihubungi.</p>
    {paged && <ContactSearch key={initialContact+page}/>}
    {paged && <ContactPages counts={portal} group={initialContact} page={page}/>}
    {!initialContact && portal.total > leads.length && leads.length > 0 && <p className="portal-muted">Menampilkan {leads.length} lead berdasarkan prioritas tindak lanjut dari {portal.total} lead.</p>}
    {!leads.length && paged ? <p role="status">Tidak ada kontak pada halaman ini. <Link href={contactUrl()}>Lihat semua kontak</Link></p> : !leads.length ? <div className="portal-empty"><h3>Belum ada lead yang ditugaskan</h3><p>Permintaan layanan yang disetujui untuk dibagikan dan ditugaskan kepada Anda akan tampil di sini. Pendaftaran akun baru dapat dilihat di <Link href="/akun/mitra?tab=activity">Aktivitas referral</Link>.</p></div> : <LeadList key={initialContact+page} paged={paged} initial={paged?'':initialContact} leads={leads}/>}
    </section>
    <details className="ks-dashboard-more"><summary>Pintasan pilihan saya</summary><Dock scope="promotor" items={[
      ['Agenda','/akun/mitra/agenda','calendar'],['Promosi','/akun/mitra?tab=growth#kit18','send'],
      ['Voucher','/akun/voucher','ticket'],['Komisi','/akun/mitra?tab=commissions','wallet'],
      ['Inbox','/admin/whatsapp','chat'],['Tautan','/akun/tautan','send'],
      ['Kelas','/belajar?tab=classes','book'],['Referral','/akun/mitra?tab=activity','chart']
    ]}/></details>
    <details className="ks-dashboard-more"><summary>Menu promotor dan akun</summary>
    <Link href="/akun/mitra?tab=growth">Agenda dan Marketing Kit</Link> · <Link href="/akun/mitra?tab=commissions">Komisi</Link>
    <nav className="ks-jump" aria-label="Pintasan promotor">
      <Link href={contactUrl()}>Kontak saya ({portal.total})</Link>
      <Link href={contactUrl('today')}>Hari ini · {portal.today}</Link>
      <Link href={contactUrl('upcoming')}>7 hari ke depan · {portal.upcoming}</Link>
      <Link href={contactUrl('unscheduled')}>Belum dijadwalkan · {portal.unscheduled}</Link>
      <a href="/akun/voucher">Voucher cabang</a>
      <Link href="/belajar?tab=classes">Ruang belajar</Link>
      <Link href="/belajar?tab=certificates">Sertifikat saya</Link>
      {principal.roles.includes('branch_manager')&&<Link href="/akun/cabang">Laporan cabang</Link>}
    </nav>
    {secondary}</details>
    <details className="ks-dashboard-more"><summary>Panduan, profil dan alat promotor</summary>
    {profile.isManager&&<section className="portal-card"><h2>Rekrut dan bina promotor</h2><p>Bagikan tautan rekrutmen pribadi dan pantau pendaftaran melalui aktivitas referral.</p><div className="lr-actions"><Link href="/akun/tautan">Tautan rekrutmen</Link><Link href="/akun/mitra?tab=activity">Aktivitas referral</Link><Link href="/jadi-promotor">Tahapan promotor</Link></div></section>}<details><summary>Panduan pekerjaan promotor</summary><NextActions promoter total={portal.total}/></details><section className="portal-task-grid" aria-label="Akses cepat promotor"><a href="#my-leads"><strong>{portal.total} kontak ditugaskan</strong><span>Tindak lanjuti klien yang menjadi tanggung jawab Anda.</span><small>Lihat kontak →</small></a><Link href="/akun/voucher"><strong>Voucher tes</strong><span>Cek saldo dan buat pembelian voucher.</span><small>Kelola voucher →</small></Link><Link href="/admin/whatsapp"><strong>WhatsApp Inbox</strong><span>Baca dan balas pesan calon klien yang ditugaskan kepada Anda.</span><small>Buka percakapan →</small></Link><Link href="/akun/mitra"><strong>Pusat bisnis promotor</strong><span>Dapatkan klien, Rekrut promotor, Undang member dan Jual produk digital.</span><small>Pilih layanan →</small></Link><Link href="/belajar?tab=classes"><strong>Kelas saya</strong><span>Belajar melalui akun promotor yang sama.</span><small>Lanjutkan belajar →</small></Link></section>

    <section className="portal-card"><h2>Ringkasan pekerjaan promotor</h2><p>{portal.total} kontak ditugaskan. Rincian berikut hanya dari {leads.length} kontak yang dimuat.</p><ul className="portal-status-summary">{Object.entries(leads.reduce<Record<string,number>>((acc,lead)=>{acc[lead.status]=(acc[lead.status]||0)+1;return acc;},{})).map(([status,count])=><li key={status}><b>{count}</b>{status}</li>)}</ul><Link href="/akun/tautan">Siapkan tautan promosi →</Link></section><details><summary>Profil, cabang, dan tautan pribadi</summary><div className="portal-profile-grid"><section className="portal-card"><span className="portal-eyebrow">PROFIL ANDA</span><h2>{profile.name}</h2><dl className="portal-details"><dt>Kode promotor</dt><dd>{profile.promoterCode}</dd><dt>Email</dt><dd>{profile.email}</dd><dt>Area layanan</dt><dd>{profile.area || 'Belum ditentukan'}</dd><dt>Peran cabang</dt><dd>{profile.isManager ? 'Kepala Cabang' : 'Promotor'}</dd></dl></section>
    <section id="voucher-cabang" className="portal-card"><span className="portal-eyebrow">CABANG RESMI</span><h2>{profile.branchName}</h2><p>Kode cabang: <strong>{profile.branchCode}</strong></p><h3>Voucher tes STIFIn</h3><p>Beli voucher melalui cabang dan pantau saldo akun STIFIn Anda.</p><p><Link href="/akun/voucher">Cek saldo dan beli voucher →</Link></p><h3>Tautan referral pribadi</h3><p>Bagikan tautan produk atau pendaftaran dari pusat affiliate. Lihat akun baru yang terhubung di tab Aktivitas referral.</p><p><Link href="/akun/tautan">Atur dan salin tautan saya →</Link></p></section></div></details>
  <StudyHub promoter/><FirstClientPlan key={principal.userId} userId={principal.userId}/><PromoterWorkbench key={principal.userId} total={portal.total} userId={principal.userId}/>
    </details>
</main>;
}
