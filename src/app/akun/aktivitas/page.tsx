import {ordinaryMember} from "@/lib/ordinary-member";
import {AlertList} from '../components/member-tabs';
import ChatUnreadBadge from '../../components/dashboard-chat/unread-badge';
import Requests from './requests';
import Link from 'next/link';
import {redirect} from 'next/navigation';
import {getAccountPrincipal} from '@/lib/identity/server';
import {getDatabaseClient} from '@/lib/article-store';
import MemberMenu from '../components/member-menu';
import Support from './support';

const date=(v:Date)=>new Date(v).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Jakarta'})+' WIB';
export default async function Activity({searchParams}:{searchParams:Promise<{bantuan?:string}>}){
 const p=await getAccountPrincipal();
 if(!p?.active||!p.sessionValid)redirect('/akun/login?next=%2Fakun%2Faktivitas');
  const openSupport = (await searchParams).bantuan==='alat';
 const sql=getDatabaseClient(),user=p.userId,partner=p.roles.includes('promoter')||p.roles.includes('branch_manager');
 const [requests,alerts,orders,read]=await Promise.all([
 sql`SELECT l.id,l.service,l.status,l.created_at,l.scheduled_at,now() AS checked_at FROM public_interest_leads l
 WHERE EXISTS(SELECT 1 FROM lead_status_history h WHERE h.lead_id=l.id AND h.event_type='created' AND h.details->>'requestOwner'=${user})
 ORDER BY CASE WHEN l.status='dijadwalkan' AND l.scheduled_at>=now() THEN l.scheduled_at END ASC NULLS LAST,l.id DESC LIMIT 50`.catch(()=>null),
 sql`SELECT id,message,created_at FROM learning_notifications WHERE user_id=${user} ORDER BY id DESC LIMIT 30`.catch(()=>null),
 sql`SELECT o.number,o.total,p.snapshot->>'title' AS title,o.total-coalesce((SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id),0) AS remaining
 FROM learning_purchases p JOIN commerce_orders o ON o.id=p.order_id WHERE p.user_id=${user} AND o.state='issued'
 AND NOT EXISTS(SELECT 1 FROM commerce_ledger r WHERE r.order_id=o.id AND r.kind='refund')
 AND o.total>coalesce((SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id),0) ORDER BY o.id DESC LIMIT 10`.catch(()=>null),
 !ordinaryMember(p.roles)?null:sql`SELECT value FROM ks_study_marks WHERE user_id=${user} AND kind='goal' AND target='alerts'`.catch(()=>null)
 ]);
 const agenda=requests?.find(r=>r.status==='dijadwalkan'&&r.scheduled_at&&new Date(r.scheduled_at)>=new Date(r.checked_at));
 return <main className="portal-shell"><MemberMenu roles={p.roles} active="/akun/aktivitas"/>
 <section className="hub17">
 <h1>Aktivitas saya</h1>
 <nav className="ks-activity-tabs" aria-label="Ringkasan aktivitas">
 <a href="#notifikasi">Belajar</a>
 <a href="#tagihan">Tagihan {orders?.length===10?'10+':orders?.length??'–'}</a>
 <a href="#permintaan">Agenda</a>
 {!p.roles.some(r=>r==='admin'||r==='super_admin')&&<Link href="/akun/pesan">Pesan<ChatUnreadBadge/></Link>}
 </nav>
 {agenda&&<p><strong>Agenda terdekat</strong> · {agenda.service} · {date(agenda.scheduled_at)}</p>}
 {orders?.length===0 ? <p id="tagihan">Tidak ada tagihan tertunda. <Link href="/belajar?tab=orders">Riwayat pembelian →</Link></p> : <section><h2 id="tagihan">Pembayaran</h2>
 {orders&&orders.length>0&&<p>Periksa pembayaran terakhir sebelum transfer agar tidak membayar dua kali. Menampilkan hingga 10 tagihan digital terbaru.</p>}
 {!orders?<p>Tagihan belum dapat dimuat.</p>:orders.map(o=><article key={o.number}><strong>{o.title} · {o.number}</strong><span>Sisa Rp{Number(o.remaining).toLocaleString('id-ID')}</span><Link href="/belajar?tab=orders">Periksa tagihan →</Link></article>)}
 </section>}
 <section><h2 id="permintaan">Permintaan layanan</h2>
 {!requests?<p>Riwayat belum dapat dimuat. Hubungi admin dengan nomor KSF Anda.</p>:!requests.length?<p>Belum ada permintaan dari akun ini.</p>:<Requests now={new Date(requests[0].checked_at).getTime()} rows={requests.map(r=>({id:String(r.id),service:String(r.service),status:String(r.status),created:date(r.created_at),scheduled:r.status==='dijadwalkan'&&r.scheduled_at?new Date(r.scheduled_at).toISOString():null}))}/>}
 <Link href="/tes-stifin">Ajukan tes →</Link></section>
 <h2 id="notifikasi">Notifikasi belajar</h2>
 {!alerts?<p>Notifikasi belum dapat dimuat.</p>:!alerts.length?<p>Belum ada notifikasi belajar.</p>:<AlertList items={alerts.map(n=>({id:String(n.id),message:String(n.message),date:date(n.created_at),fresh:read!==null&&BigInt(n.id)>BigInt(read[0]?.value||0)}))}/>}
 <Link href="/belajar?tab=classes">Buka kelas dan e-book saya →</Link>
 <div id="bantuan" className="ks-activity-help">
 {partner&&<details open={openSupport}><summary>Bantuan ID, alat dan voucher promotor</summary><Support/></details>}
 <Link href="/belajar?tab=support">Tiket dan balasan admin →</Link></div>
 </section></main>;
}
