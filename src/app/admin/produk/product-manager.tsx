'use client';

import Link from 'next/link';
import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ManagedProduct, ProductGroup } from '@/lib/product-store';

const groupLabels: Record<ProductGroup, string> = { test: 'Layanan Tes', promoter: 'Jalur Promotor', affiliate: 'Program Affiliate' };

export default function ProductManager({ databaseReady, initialProducts, initialError }: { databaseReady: boolean; initialProducts: ManagedProduct[]; initialError: string }) {
  const router = useRouter();
  const [products, setProducts] = useState(initialProducts);
  const [editing, setEditing] = useState<ManagedProduct | null>(initialProducts.find(p=>p.groupName==='test') ?? null);
  const [group, setGroup] = useState<ProductGroup>('test');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(initialError);
  const [search,setSearch]=useState('');
  function canLeave(){
    if(saving)return false;
    const saved=products.find(p=>p.id===editing?.id);
    return !editing||JSON.stringify(saved)===JSON.stringify(editing)||window.confirm('Perubahan belum disimpan. Pindah produk dan abaikan perubahan?');
  }
  const visible = useMemo(() => products.filter((item) => item.groupName === group && (item.title+' '+item.eyebrow).toLowerCase().includes(search.trim().toLowerCase())), [products, group,search]);

  function selectGroup(value: ProductGroup) { if(!canLeave())return;setSearch("");setGroup(value); setEditing(products.find((item) => item.groupName === value) ?? null); setMessage(''); setError(''); }
  function update<K extends keyof ManagedProduct>(key: K, value: ManagedProduct[K]) { setEditing((current) => current ? { ...current, [key]: value } : current); }
  async function save(event: FormEvent) {
    event.preventDefault(); if (!editing) return; setSaving(true); setMessage(''); setError('');
    try {
      const response = await fetch(`/api/admin/products/${editing.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(editing) });
      const result = await response.json();
      if (response.status === 401) { router.replace('/admin/login'); return; }
      if (!response.ok) throw new Error(result.message ?? 'Produk gagal disimpan.');
      setProducts((current) => current.map((item) => item.id === result.product.id ? result.product : item)); setEditing(result.product); setMessage('Produk dan harga berhasil diperbarui.'); router.refresh();
    } catch(e) { setError(e instanceof Error ? e.message : 'Produk gagal disimpan. Coba kembali.'); }
    finally { setSaving(false); }
  }

  return <div className="article-admin product-admin"><main>
      <div className="admin-page-actions"><Link href="/admin/pengaturan#payment-gateway">Pengaturan pembayaran</Link><Link href="/" target="_blank" rel="noreferrer">Lihat website ↗</Link></div>
    <p className="admin-success"><Link href="/admin/kelas?section=products">Buka semua produk, atur komisi affiliate, dan kelola ebook →</Link></p><section className="article-admin-title"><div><span>PUSAT PRODUK</span><h1>Kelola layanan dan harga</h1><p>Satu perubahan di sini digunakan oleh homepage dan landing page terkait.</p></div><div className="article-admin-metrics"><span><small>Total produk</small><b>{products.length}</b></span><span><small>Aktif</small><b>{products.filter((item) => item.active).length}</b></span></div></section>
    {!databaseReady && <section className="admin-setup-warning"><b>Database belum dihubungkan</b><p>Tambahkan DATABASE_URL agar pengaturan dapat disimpan.</p></section>}
    <div className="product-admin-tabs">{(Object.keys(groupLabels) as ProductGroup[]).map((key) => <button key={key} className={group === key ? 'active' : ''} onClick={() => selectGroup(key)}>{groupLabels[key]}</button>)}</div>
    <div className="product-admin-layout"><aside><label>Cari di kategori ini<input type="search" value={search} onChange={e=>setSearch(e.target.value)} style={{width:'100%',padding:10}}/></label>{!visible.length&&<p>Tidak ada layanan yang cocok.</p>}{visible.map((item) => <button key={item.id} className={editing?.id === item.id ? 'active' : ''} onClick={() => {if(canLeave()){setEditing(item);setMessage("");setError("");}}}><span>{item.eyebrow}</span><b>{item.title}</b><small>{item.price} · {item.active ? 'Tampil' : 'Disembunyikan'}</small></button>)}</aside>
      {editing && <form className="product-admin-form" onSubmit={save}><header><div><span>{groupLabels[editing.groupName]}</span><h2>{editing.title}</h2></div><label className="product-toggle"><input type="checkbox" checked={editing.active} onChange={(event) => update('active', event.target.checked)} /> Tampilkan</label></header>
        <div className="editor-grid"><label>Label/kategori<input value={editing.eyebrow} onChange={(event) => update('eyebrow', event.target.value)} /></label><label>Urutan<input type="number" min="0" value={editing.sortOrder} onChange={(event) => update('sortOrder', Number(event.target.value))} /></label><label className="wide">Nama produk<input value={editing.title} onChange={(event) => update('title', event.target.value)} required /></label><label>Harga tampil<input value={editing.price} onChange={(event) => update('price', event.target.value)} required placeholder="Rp650.000" /></label><label>Catatan harga<input value={editing.priceNote} onChange={(event) => update('priceNote', event.target.value)} placeholder="per peserta" /></label><label className="wide">Deskripsi<textarea rows={3} value={editing.description} onChange={(event) => update('description', event.target.value)} /></label><label className="wide">Benefit/manfaat<textarea rows={7} value={editing.features.join('\n')} onChange={(event) => update('features', event.target.value.split('\n'))} /><small>Satu benefit per baris.</small></label><label className="wide">Bonus<textarea rows={4} value={editing.bonuses.join('\n')} onChange={(event) => update('bonuses', event.target.value.split('\n'))} /><small>Satu bonus per baris.</small></label><label>Teks tombol<input value={editing.action} onChange={(event) => update('action', event.target.value)} /></label><label>Produk unggulan<select value={editing.featured ? 'yes' : 'no'} onChange={(event) => update('featured', event.target.value === 'yes')}><option value="no">Tidak</option><option value="yes">Ya</option></select></label></div>
        {message && <p className="admin-success">{message}</p>}{error && <p className="interest-error">{error}</p>}<footer><button type="submit" disabled={saving || !databaseReady}>{saving ? 'Menyimpan…' : 'Simpan perubahan →'}</button></footer></form>}
    </div>
  </main></div>;
}
