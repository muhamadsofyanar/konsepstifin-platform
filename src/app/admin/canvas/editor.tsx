'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { canvasKinds, emptyCanvas, type CanvasForm } from '@/lib/canvas-model';

export default function Editor() {
  const [form,set] = useState(emptyCanvas);
  const [list,setList] = useState<CanvasForm[]>([]);
  const [products,setProducts] = useState<{id:string;title:string}[]>([]);
  const [mobile,setMobile] = useState(false);
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState('');
  async function load(selected?:string) {
    const r = await fetch('/api/admin/canvas',{cache:'no-store'});
    if (!r.ok) throw Error('Daftar Canvas gagal dimuat. Periksa sesi dan migrasi 025.');
    const data = await r.json();
    setList(data.canvases); setProducts(data.products);
    if (selected) set(data.canvases.find((x:CanvasForm) => x.id === selected) ?? emptyCanvas);
  }
  useEffect(() => { load().catch(e => setNotice(e.message)); },[]);
  function field(k:keyof CanvasForm,v:string|boolean) { set(old => ({...old,[k]:v})); }
  async function save(e:FormEvent) {
    e.preventDefault(); setBusy(true);
    try {
      const r = await fetch('/api/admin/canvas',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
      const data = await r.json();
      if (!r.ok) throw Error(data.message);
      await load(data.id); setNotice('Canvas tersimpan.');
    } catch (e) { setNotice(e instanceof Error ? e.message : 'Gagal menyimpan.'); }
    finally { setBusy(false); }
  }
  return <div className="portal-card"><p role="status">{notice}</p><form onSubmit={save}><fieldset disabled={busy} style={{display:'grid',gap:12}}>
    <label>Pilih Canvas <select value={form.id} onChange={e=>set(list.find(x=>x.id===e.target.value) ?? emptyCanvas)}><option value="">Buat Canvas baru</option>{list.map(x=><option key={x.id} value={x.id}>{x.name} · {x.state}</option>)}</select></label>
    {([['name','Nama'],['slug','Slug'],['headline','Judul halaman'],['cta','Teks tombol produk'],['seoTitle','Judul SEO'],['seoDescription','Deskripsi SEO']] as const).map(([k,label])=><label key={k}>{label} <input value={form[k]} readOnly={k==='slug' && !!form.id} required={k==='slug'||k==='name'} onChange={e=>field(k,e.target.value)}/></label>)}
    <label>Jenis <select value={form.kind} onChange={e=>set({...form,kind:e.target.value,variants:[]})}>{Object.entries(canvasKinds).map(([k,v])=><option key={k} value={k}>{v}</option>)}</select></label>
    <label>Produk <select value={form.product} onChange={e=>set({...form,product:e.target.value,variants:[]})}><option value="">Tanpa produk</option>{products.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select></label>
    {form.kind==='redirect' && <label>Canvas tujuan <select value={form.variants[0]?.id || ''} onChange={e=>set({...form,variants:e.target.value?[{id:e.target.value,weight:1}]:[]})}><option value="">Pilih halaman</option>
      {list.filter(c=>c.id!==form.id && ['product','standalone'].includes(c.kind) && c.product===form.product).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>}
    {form.kind==='rotator' && <fieldset><legend>Bobot variasi</legend><p>Isi bobot pada halaman tujuan. Dua bobot 1 membagi peluang sama rata. Kosongkan untuk mengeluarkan halaman.</p>
      {list.filter(c=>c.id!==form.id && ['product','standalone'].includes(c.kind) && c.product===form.product).map(c=><label key={c.id} style={{display:'block'}}>{c.name} <input type="number" min={1} max={10000} value={form.variants.find(v=>v.id===c.id)?.weight ?? ''} onChange={e=>{
        const weight=Number(e.target.value);
        set(old=>({...old,variants:[...old.variants.filter(v=>v.id!==c.id),...(weight?[{id:c.id,weight}]:[])]}));
      }}/></label>)}</fieldset>}
    <label>Isi halaman <textarea rows={6} value={form.body} onChange={e=>field('body',e.target.value)}/></label>
    <label>Status <select value={form.state} onChange={e=>field('state',e.target.value)}><option value="draft">Draf</option><option value="published">Terbit</option></select></label>
    <label><input type="checkbox" checked={form.visible} onChange={e=>field('visible',e.target.checked)}/> Tersedia untuk affiliate</label>
    <button>Simpan Canvas</button></fieldset></form>
    <h2>Preview</h2><button type="button" onClick={()=>setMobile(!mobile)}>{mobile?'Tampilan desktop':'Tampilan ponsel'}</button>
    <article style={{width:mobile?'375px':'100%',maxWidth:'100%',overflowWrap:'anywhere'}}><h2>{form.headline || form.name}</h2><p style={{whiteSpace:'pre-line'}}>{form.body}</p>{form.product && <span>{form.cta || 'Lihat produk'}</span>}</article></div>;
}
