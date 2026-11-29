'use client';
import Link from 'next/link';
import MemberMenu from '../components/member-menu';
import { useEffect, useState } from 'react';
import { query, Form, Input, Notice, Table, rupiah, type DataRow } from '../../belajar/ui';
export default function Partner({ roles = [], embedded = false }: {
    roles?: readonly string[];
    embedded?: boolean;
}) {
    const [data, setData] = useState<{
        available: number;
        debt: number;
        commissions: DataRow[];
        payouts: DataRow[];
    } | null>(null), [error, setError] = useState(''), [key, setKey] = useState('');
    const [selected, setSelected] = useState<number[]>([]);
    const selectable = data?.commissions.filter(row => row.state === 'available' && Number(row.amount) > 0) ?? [];
    const totalSelected = selectable.filter(row => selected.includes(Number(row.id))).reduce((total, row) => total + Number(row.amount), 0);
    async function load() {
        try {
            setData(await query('view=partner')); setError('');
            if (!key)
                setKey(crypto.randomUUID());
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Gagal memuat.');
        }
    }
    useEffect(() => {
        let active = true;
        query('view=partner').then(d => {
            if (active) {
                setData(d);
                setKey(crypto.randomUUID());
            }
        }).catch(e => {
            if (active)
                setError(e instanceof Error ? e.message : 'Gagal memuat.');
        });
        return () => { active = false; };
    }, []);
    const Shell=embedded?'section':'main';
    return <Shell className={embedded?'lr-partner-content':'learning-app'}>{!embedded&&<><header className="lr-topbar"><Link href="/" className="lr-brand">KonsepSTIFIn</Link><Link href="/akun">Akun saya ↗</Link></header><MemberMenu roles={roles} active="/akun/komisi"/></>}<header className="lr-heading"><div><span className="lr-eyebrow">RUANG MITRA</span><h1>Komisi dan pencairan.</h1><p>Promosikan layanan dan produk digital. Pantau komisi lalu ajukan pencairan saat saldo tersedia.</p></div>{roles.includes('promoter') && <Link className="lr-button lr-secondary" href="/akun/tautan">Tautan referral ↗</Link>}</header><div className="lr-card lr-get-started"><h2>Pilih produk untuk dipromosikan</h2><p>Tes personal, paket keluarga, pelatihan, ebook, dan e-course tersedia dalam satu katalog mitra.</p><Link className="lr-button" href="/akun/produk">Buka produk promosi →</Link></div><Notice message={error} error/><section className="lr-card"><p>Saldo tersedia</p><div className="lr-price">{data ? rupiah(data.available) : '—'}</div><p>Komisi baru menunggu persetujuan admin. Pencairan melalui transfer manual.</p>{Number(data?.debt) < 0 && <Notice message="Ada koreksi komisi yang sudah dicadangkan atau dibayar. Hubungi admin untuk penyelesaian." error/>}</section><Form disabled={!data || data.available <= 0 || !key} title="Ajukan pencairan" actionName="payout.request" onDone={() => { setKey(crypto.randomUUID()); setSelected([]); void load(); }} transform={d => ({ ...d, key, ...(selected.length ? { entryIds: selected } : {}) })} button="Ajukan pencairan"><Input name="details" label="Bank, nomor rekening, dan nama pemilik rekening" maxLength={1000}/>{selectable.length > 1 && <fieldset><legend>Pilih komisi untuk mencairkan sebagian saldo</legend>
        <p>Kosongkan pilihan untuk mencairkan seluruh saldo.</p>
        {selectable.map(row => {
            const id = Number(row.id);
            return <label key={id}><input type="checkbox" checked={selected.includes(id)} onChange={e => setSelected(ids => e.target.checked ? [...ids, id] : ids.filter(item => item !== id))}/> {row.order_number ? String(row.order_number) : `Komisi #${id}`} · {rupiah(row.amount)}</label>;
        })}
    </fieldset>}<p>Nominal pengajuan: {data ? rupiah(selected.length ? totalSelected : data.available) : '—'}. Komisi yang dipilih dicadangkan sampai pengajuan selesai.</p></Form><h2>Rincian komisi</h2><section className="lr-card"><Table rows={data?.commissions ?? []} columns={[["id", "ID"], ["product_title", "Produk"], ["order_number", "Pesanan"], ["amount", "Rupiah"], ["state", "Status"], ["reason", "Catatan"]]}/></section><h2>Riwayat pencairan</h2><section className="lr-card"><Table rows={data?.payouts ?? []} columns={[["id", "ID"], ["amount", "Rupiah"], ["state", "Status"], ["reference", "Referensi pembayaran"], ["reason", "Catatan"]]}/></section></Shell>;
}
