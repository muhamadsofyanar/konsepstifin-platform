import Link from 'next/link';
import {accessStateLabel} from '@/lib/purchase-access';
import type {OrderOperations} from '@/lib/order-operations';
import {statusLabel} from '@/lib/portal-ui';
const states:Record<string,string>={pending:'Menunggu',sending:'Diproses',sent:'Diterima API',done:'Sinkronisasi berhasil',failed:'Gagal',unknown:'Perlu verifikasi',expired:'Kedaluwarsa',cancelled:'Dibatalkan'};
const eventLabels:Record<string,string>={payment_link_created:'Instruksi pembayaran',payment_received:'Penerimaan pembayaran','v32_order':'Konfirmasi pesanan','v32_paid':'Akses pembelian'};
export default function OrderOperationsPanel({data,simulation}:{data:OrderOperations;simulation:boolean}){
 const a=data.access;
 return <section className="commerce-panel" aria-label="Kontrol pemenuhan pesanan">
  <h2>Akses, notifikasi & referral</h2>
  <p>Ringkasan saat halaman dibuka. Tidak memicu pembayaran atau pengiriman email.</p>
  {simulation&&<p role="status">Transaksi simulasi; bukan transaksi operasional atau target edukasi.</p>}
  {!data.available?<p role="alert">Data pembelian belum dapat diperiksa.</p>:!data.linked?<p>Pesanan tidak memiliki pembelian LMS yang tertaut. Periksa CRM atau voucher.</p>:<>
   <h3>Hak akses produk</h3><p><strong>{a?accessStateLabel[a.state]:'Belum diketahui'}</strong>{a&&a.expected>0&&<> · {a.issued}/{a.expected} hak terbit, {a.active} aktif</>}</p>
   {data.attempts!==null&&<p role="status">Rekonsiliasi belum selesai · {data.attempts} percobaan. Periksa status antrean sebelum memberi akses manual.</p>}
   <Link href="/admin/kelas?section=students">Periksa peserta & hak akses</Link>
   <h3>Referral dan komisi</h3>
   <p>{data.attributed?'Referral tercatat'+(data.alias?' · /r/'+data.alias:''):'Tidak ada referral pada pembelian ini.'}</p>
   {data.commissions.length?<ul>{data.commissions.map((c,i)=><li key={i}>{statusLabel(c.state)} · {new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(c.amount)}</li>)}</ul>:<p>Belum ada catatan komisi pada pembelian ini.</p>}
  </>}
  <h3>Email layanan terkait pesanan</h3>
  {data.emails===null?<p role="alert">Riwayat email belum dapat dibaca.</p>:!data.emails.length?<p>Belum ada email yang tercatat untuk pesanan ini.</p>:<ul>{data.emails.map((e,i)=><li key={i}>{eventLabels[e.event]??e.event} · {states[e.status]??e.status} · {e.attempts} percobaan</li>)}</ul>}
  <p>Diterima API bukan bukti masuk inbox.</p>
  <h3>Mailketing · status list akun</h3>
  {data.lists===null?<p role="alert">Status sinkronisasi belum tersedia.</p>:!data.lists.length?<p>Tidak ada data list untuk akun pembeli yang tertaut.</p>:<ul>{data.lists.map(l=><li key={l.event}>{l.event==='order'?'Semua Pemesan':'Pembeli Lunas'}{l.listId>0?' #'+l.listId:''}: <strong>{l.listId===0?'Nonaktif':!l.opted?'Tidak ada izin aktif':l.status?states[l.status]??l.status:'Belum tercatat'}</strong></li>)}</ul>}
  <p>Sinkronisasi adalah status per akun dan list, bukan bukti pengiriman email atas pesanan ini.</p>
  <Link href="/admin/pengaturan#integrasi">Periksa pengaturan Mailketing</Link>
 </section>;
}
