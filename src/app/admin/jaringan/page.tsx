import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { getNetworkOverview } from '@/lib/network-store';
import { currentBranchReportMonth, getBranchTestReport, isBranchReportMonth } from '@/lib/stifin-branch-report';
import { normalizeWhatsAppNumber } from '@/lib/starsender-client';
import InviteButton from './invite-button';
import { readBranchAdminData } from './branch-admin-data';
import './network.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Jaringan Cabang | Konsep STIFIn', robots: { index: false, follow: false }, referrer: 'no-referrer' as const };
const dateFormatter = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'UTC' });
const unrecorded = 'Belum tercatat';

function displayDate(value: string) {
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')
    || !Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) return unrecorded;
  return dateFormatter.format(date);
}

function confirmationLink({ phone, name, birthDate, email, testedOn }: {
  phone: string; name: string; birthDate: string; email: string; testedOn: string;
}) {
  if (!/^\+?[0-9 ()\s-]+$/.test(phone)) return null;
  let number: string;
  try {
    number = normalizeWhatsAppNumber(phone);
  } catch {
    return null;
  }
  if (!/^[1-9]\d{8,14}$/.test(number)) return null;
  const message = [
    'Halo, kami dari KonsepSTIFIn. Sebelum sertifikat dicetak, mohon cek data berikut.',
    [
      `*Nama lengkap:* ${name}`,
      `*Tanggal lahir:* ${displayDate(birthDate)}`,
      `*Email:* ${/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : unrecorded}`,
      `*Nomor HP:* ${phone}`,
      `*Domisili (kota/kabupaten):* ${unrecorded}`,
      `*Tanggal tes:* ${displayDate(testedOn)}`,
    ].join('\n'),
    'Jika data yang tercantum sudah benar, cukup balas *Sudah benar*. Mohon sertakan domisili (kota/kabupaten) dan tuliskan data lain yang perlu dikoreksi atau dilengkapi.',
    'Terima kasih.',
  ].join('\n\n');
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

export default async function BranchNetworkPage({ searchParams }: { searchParams: Promise<{ bulan?: string | string[] }> }) {
  if (!await getAdminPrincipal()) redirect('/admin/login');
  const { promoterPhones } = readBranchAdminData(process.env.STIFIN_BRANCH_ADMIN_DATA);
  const selectedMonth = (await searchParams).bulan;
  const month = isBranchReportMonth(selectedMonth) ? selectedMonth : currentBranchReportMonth();
  const [networkResponse, report] = await Promise.allSettled([getNetworkOverview(), getBranchTestReport(month)]);
  const network = networkResponse.status === 'fulfilled' ? networkResponse.value : null;
  const testResults = report.status === 'fulfilled' ? report.value : [];
  return <main className="branch-network"><header className="network-header"><Link href="/admin">← Dashboard pengelola</Link><Link href="/admin/promotor">Pemetaan promotor nasional ↗</Link></header>
    <section className="network-title"><span>JARINGAN CABANG SENDIRI</span><h1>Akun promotor cabang</h1><p>Kelola anggota cabang dan siapkan akses pribadi mereka.</p></section>
    {!network || !network.members.length ? <section className="network-card"><h2>Jaringan belum disiapkan</h2><p>Jalankan migrasi akun dan impor jaringan melalui <code>scripts/promoter-admin.mjs import</code> di server. Impor memvalidasi data anggota dari API cabang, termasuk kepala cabang.</p><p>Setelah impor berhasil, muat ulang halaman ini untuk menerbitkan tautan aktivasi pribadi.</p></section> : <>
      <section className="network-summary network-card"><div><span>CABANG RESMI</span><h2>{network.branch.name}</h2><p>{network.branch.code} · {network.branch.regencyName} ({network.branch.regencyCode})</p><p>Kepala cabang: {network.members.find(member => member.isManager)?.name || network.branch.managerCode}</p></div><div className="network-metrics"><div><strong>{network.members.length}</strong><span>Anggota termasuk kepala</span></div><div><strong>{network.members.filter(member => member.active).length}</strong><span>Akun aktif</span></div><div><strong>{network.members.filter(member => !member.active).length}</strong><span>Menunggu aktivasi</span></div></div></section>
      <section className="network-card"><h2>Anggota jaringan</h2><p>Kontak anggota dan tautan aktivasi bersifat pribadi. Tautan hanya dapat diterbitkan untuk akun yang belum aktif; penerbitan ulang membatalkan tautan lama.</p><div className="network-table-wrap"><table><thead><tr><th>Anggota</th><th>Area layanan</th><th>Status akun</th><th>Akses pribadi</th></tr></thead><tbody>{network.members.map(member => <tr key={member.userId}><td><strong>{member.name}</strong><span>{member.promoterCode}{member.isManager ? ' · Kepala Cabang' : ''}</span><span>{member.email}</span><span>{promoterPhones.get(member.promoterCode) || 'Nomor telepon belum tercatat'}</span></td><td>{member.area || 'Belum ditentukan'}</td><td><span className={member.active ? 'network-status active' : 'network-status'}>{member.active ? 'Aktif' : 'Menunggu aktivasi'}</span></td><td>{member.active ? <span className="network-muted">Akun sudah memiliki akses.</span> : <InviteButton userId={member.userId}/>}</td></tr>)}</tbody></table></div></section>
      <section className="network-card"><h2>Alur voucher cabang</h2><p>Promotor membeli voucher dari cabang sendiri. Modul saldo, harga, dan transaksi voucher belum terhubung. Halaman ini menyiapkan keanggotaan dan akses akun.</p></section>
    </>}
    <section className="network-card" id="hasil-tes">
      <h2>Hasil tes STIFIn</h2>
      <form action="/admin/jaringan#hasil-tes">
        <label>Bulan tes <input type="month" name="bulan" defaultValue={month} required /></label>{' '}
        <button type="submit">Tampilkan</button>
      </form>
      {report.status === 'rejected' && <p role="alert">Laporan STIFIn belum dapat dimuat. Coba lagi.</p>}
      {testResults.length ? <div className="network-table-wrap">
        <table>
          <thead><tr><th>Peserta</th><th>Nomor telepon</th><th>Email</th><th>Tanggal lahir</th><th>Tanggal tes</th><th>Kode ID sertifikat</th><th>Hasil tes</th><th>Konfirmasi data</th><th>Sertifikat</th></tr></thead>
          <tbody>{testResults.map(({ certificateId, name, phone, email, birthDate, testedOn, result }) => {
            const whatsapp = confirmationLink({ phone, name, birthDate, email, testedOn });
            return <tr key={certificateId}>
              <td>{name}</td><td>{phone || '—'}</td><td>{email || '—'}</td><td>{birthDate || '—'}</td><td>{testedOn || '—'}</td><td>{certificateId}</td><td>{result || '—'}</td>
              <td>{whatsapp ? <a href={whatsapp} target="_blank" rel="noreferrer">Konfirmasi via WA</a> : '—'}</td>
              <td><a href={`/certificate/${certificateId}`} target="_blank" rel="noreferrer">Lihat sertifikat</a></td>
            </tr>;
          })}</tbody>
        </table>
      </div> : report.status === 'fulfilled' && <p>Belum ada hasil tes pada bulan ini.</p>}
    </section>
  </main>;
}
