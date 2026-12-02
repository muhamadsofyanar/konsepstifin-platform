import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getAdminPrincipal } from '@/lib/admin-auth';
import { getNetworkOverview } from '@/lib/network-store';
import { branchReportMonthRange, currentBranchReportMonth, getTestReportRange, isBranchReportMonth, validReportRange } from '@/lib/stifin-branch-report';
import { confirmationDraft } from './confirmation-draft';
import { listConfirmationDevices } from './confirmation-devices';
import ConfirmationSend from './confirmation-send';
import InviteButton from './invite-button';
import { readBranchAdminData } from './branch-admin-data';
import './network.css';
export const dynamic = 'force-dynamic';
export const metadata = { title: 'Jaringan Cabang | Konsep STIFIn', robots: { index: false, follow: false }, referrer: 'no-referrer' as const };
export default async function BranchNetworkPage({ searchParams }: { searchParams: Promise<{ bulan?: string | string[]; mulai?: string; akhir?: string }> }) {
  if (!await getAdminPrincipal()) redirect('/admin/login');
  const { promoterPhones } = readBranchAdminData(process.env.STIFIN_BRANCH_ADMIN_DATA);
  const { bulan, mulai, akhir } = await searchParams;
  const defaults = branchReportMonthRange(isBranchReportMonth(bulan) ? bulan : currentBranchReportMonth());
  const start = typeof mulai === 'string' ? mulai : defaults.start;
  const end = typeof akhir === 'string' ? akhir : defaults.end;
  const valid = validReportRange(start, end);
  const [networkResponse, report, senders] = await Promise.allSettled([
    getNetworkOverview(), valid ? getTestReportRange(start, end) : Promise.resolve([]), listConfirmationDevices(),
  ]);
  const devices = senders.status === 'fulfilled' ? senders.value : [];
  const network = networkResponse.status === 'fulfilled' ? networkResponse.value : null;
  const testResults = report.status === 'fulfilled' ? report.value : [];
  return <main className="branch-network"><header className="network-header"><Link href="/admin">← Dashboard pengelola</Link><Link href="/admin/promotor">Pemetaan promotor nasional ↗</Link></header>
    <section className="network-title"><span>JARINGAN CABANG SENDIRI</span><h1>Akun promotor cabang</h1><p>Kelola anggota cabang dan siapkan akses pribadi mereka.</p></section>
    {!network || !network.members.length ? <section className="network-card"><h2>Jaringan belum disiapkan</h2><p>Jalankan migrasi akun dan impor jaringan melalui <code>scripts/promoter-admin.mjs import</code> di server. Impor memvalidasi data anggota dari API cabang, termasuk kepala cabang.</p><p>Setelah impor berhasil, muat ulang halaman ini untuk menerbitkan tautan aktivasi pribadi.</p></section> : <>
      <section className="network-summary network-card"><div><span>CABANG RESMI</span><h2>{network.branch.name}</h2><p>{network.branch.code} · {network.branch.regencyName} ({network.branch.regencyCode})</p><p>Kepala cabang: {network.members.find(member => member.isManager)?.name || network.branch.managerCode}</p></div><div className="network-metrics"><div><strong>{network.members.length}</strong><span>Anggota termasuk kepala</span></div><div><strong>{network.members.filter(member => member.active).length}</strong><span>Akun aktif</span></div><div><strong>{network.members.filter(member => !member.active).length}</strong><span>Menunggu aktivasi</span></div></div></section>
      <section className="network-card"><h2>Anggota jaringan</h2><p>Kontak anggota dan tautan aktivasi bersifat pribadi. Tautan hanya dapat diterbitkan untuk akun yang belum aktif; penerbitan ulang membatalkan tautan lama.</p><div className="network-table-wrap"><table><thead><tr><th scope="col">No.</th><th>Anggota</th><th>Area layanan</th><th>Status akun</th><th>Akses pribadi</th></tr></thead><tbody>{network.members.map((member, index) => <tr key={member.userId}><td>{index + 1}</td><td><strong>{member.name}</strong><span>{member.promoterCode}{member.isManager ? ' · Kepala Cabang' : ''}</span><span>{member.email}</span><span>{promoterPhones.get(member.promoterCode) || 'Nomor telepon belum tercatat'}</span></td><td>{member.area || 'Belum ditentukan'}</td><td><span className={member.active ? 'network-status active' : 'network-status'}>{member.active ? 'Aktif' : 'Menunggu aktivasi'}</span></td><td>{member.active ? <span className="network-muted">Akun sudah memiliki akses.</span> : <InviteButton userId={member.userId}/>}</td></tr>)}</tbody></table></div></section>
      <section className="network-card"><h2>Alur voucher cabang</h2><p>Promotor membeli voucher dari cabang sendiri. Modul saldo, harga, dan transaksi voucher belum terhubung. Halaman ini menyiapkan keanggotaan dan akses akun.</p></section>
    </>}
    <section className="network-card" id="hasil-tes">
      <h2>Hasil tes STIFIn</h2>
      <form action="/admin/jaringan#hasil-tes">
        <label>Tanggal mulai <input type="date" name="mulai" defaultValue={start} required /></label>{' '}
        <label>Tanggal akhir <input type="date" name="akhir" defaultValue={end} required /></label>{' '}
        <button type="submit">Tampilkan</button>
      </form>
      {!valid && <p role="alert">Pilih tanggal mulai dan akhir yang valid. Tanggal mulai harus pada atau sebelum tanggal akhir.</p>}
      {senders.status === 'rejected' && <p role="alert">Konfigurasi nomor pengirim StarSender belum dapat dimuat.</p>}
      {report.status === 'rejected' && <p role="alert">Laporan STIFIn belum dapat dimuat. Coba lagi.</p>}
      {testResults.length ? <div className="network-table-wrap">
        <table>
          <thead><tr><th scope="col">No.</th><th>Peserta</th><th>Nomor telepon</th><th>Email</th><th>Tanggal lahir</th><th>Tanggal tes</th><th>Kode ID sertifikat</th><th>Hasil tes</th><th>Konfirmasi data</th><th>Sertifikat</th></tr></thead>
          <tbody>{testResults.map(({ certificateId, name, phone, email, birthDate, testedOn, result }, index) => {
            const draft = confirmationDraft({ phone, name, birthDate, email, testedOn });
            return <tr key={certificateId}>
              <td>{index + 1}</td><td>{name}</td><td>{phone || '—'}</td><td>{email || '—'}</td><td>{birthDate || '—'}</td><td>{testedOn || '—'}</td><td>{certificateId}</td><td>{result || '—'}</td>
              <td>{draft ? <>
                {devices.length > 0 && <ConfirmationSend start={start} end={end} certificateId={certificateId} devices={devices} />}
                <a href={`https://wa.me/${draft.number}?text=${encodeURIComponent(draft.message)}`} target="_blank" rel="noreferrer">Konfirmasi via WA</a>
              </> : '—'}</td>
              <td><a href={`/certificate/${certificateId}`} target="_blank" rel="noreferrer">Lihat sertifikat</a></td>
            </tr>;
          })}</tbody>
        </table>
      </div> : valid && report.status === 'fulfilled' && <p>Belum ada hasil tes pada rentang ini.</p>}
    </section>
  </main>;
}
