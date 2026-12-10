'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { query, action, Form, Input, Table, Notice, type DataRow, RowSelect, AccountSelect, EmptyState, StatusBadge, rupiah } from '../../belajar/ui';
import { productPath } from '@/lib/product-links';
import ProductEditor from './product-editor';
import { statusLabel } from '@/lib/portal-ui';
const num = (d: DataRow, fields: string[]) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, fields.includes(k) ? Number(v) : v]));
export default function LearningAdmin({ initialSection = 'overview' }: {
    initialSection?: string;
}) {
    const sections = [['overview', 'Ringkasan'], ['products', 'Semua produk'], ['lessons', 'Modul & materi'], ['students', 'Peserta & akses'], ['promotions', 'Kupon'], ['finance', 'Komisi & pencairan'], ['certificates', 'Sertifikat'], ['support', 'Bantuan peserta'], ['system', 'Status sistem']];
    const [tab, setTab] = useState(sections.some(([id]) => id === initialSection) ? initialSection : 'overview'), [loading, setLoading] = useState(true), [setup, setSetup] = useState<{
        ready: boolean;
        missing: string[];
    } | null>(null);
    function navigate(id: string) { setTab(id); if (typeof window !== 'undefined') {
        const u = new URL(window.location.href);
        u.searchParams.set('section', id);
        window.history.replaceState(null, '', u);
    } }
    const [data, setData] = useState<Record<string, DataRow[]>>({}), [error, setError] = useState(''), [editing, setEditing] = useState<DataRow | null>(null), [lessonEditing, setLessonEditing] = useState<DataRow | null>(null), [busy, setBusy] = useState(false);
    async function load() {
        try {
            setData(await query('view=admin'));
            setError('');
        }
        catch (e) {
            setError(e instanceof Error ? e.message : 'Gagal memuat.');
            void query('view=setup').then(setSetup).catch(() => { });
        }
        finally {
            setLoading(false);
        }
    }
    useEffect(() => {
        let active = true;
        query('view=admin').then(d => {
            if (active)
                setData(d);
        }).catch(e => { if (active) {
            setError(e instanceof Error ? e.message : 'Gagal memuat.');
            void query('view=setup').then(d => { if (active)
                setSetup(d); }).catch(() => { });
        } }).finally(() => { if (active)
            setLoading(false); });
        return () => { active = false; };
    }, []);
    const products = data.products ?? [];
    const productSelect = <label>Produk<select name="productId" required>{products.filter(p => !p.source_product_key).map(p => <option key={String(p.id)} value={String(p.id)}>{String(p.title)} (#{String(p.id)})</option>)}</select></label>;
    const person = <AccountSelect name="userId" rows={data.users ?? []}/>;
    const [notice, setNotice] = useState(''), [productSearch, setProductSearch] = useState(''), [productFilter, setProductFilter] = useState('all');
    async function remove(entity: 'product' | 'lesson', row: DataRow) {
        if (!window.confirm(`Hapus “${row.title}”? Jika sudah digunakan, sistem mengarsipkan dan menjaga riwayatnya.`)) return;
        setBusy(true); setError(''); setNotice('');
        try { const r = await action({ action: entity + '.delete', id: row.id }); setNotice(r.message); if (entity === 'product') setEditing(null); else { setLessonEditing(null); setLessonFile(''); setLessonUploadError(''); } await load(); }
        catch(e) { setError(e instanceof Error ? e.message : 'Gagal menghapus.'); }
        finally { setBusy(false); }
    }
    const [publication,setPublication]=useState('all');
    const [lessonProduct,setLessonProduct]=useState('all');
    const [lessonSearch,setLessonSearch]=useState('');
    const [missingOnly,setMissingOnly]=useState(false);
    const [selectedLessons,setSelectedLessons]=useState<string[]>([]);
    const [bulkUrl,setBulkUrl]=useState('');
    const countLessons=(id:unknown)=>(data.lessons ?? []).filter(l=>String(l.product_id)===String(id)&&(l.state==='published'||(products.find(p=>String(p.id)===String(id))?.state==='draft'&&l.state==='draft'))).length;
    const productKind=(p:DataRow)=>p.source_product_key?'service':String(p.kind);
    const kinds=[['service','Layanan'],['ebook','Ebook'],['course','E-course'],['bundle','Membership / bundel'],['webinar','Webinar'],['consultation','Konsultasi']];
    const productLessons=(id:unknown)=>(data.lessons??[]).filter(l=>String(l.product_id)===String(id));
    const bundleCourses=(id:unknown)=>(data.bundleItems??[]).filter(i=>String(i.bundle_id)===String(id));
    function contentSummary(p:DataRow){
        const rows=productLessons(p.id);
        switch(productKind(p)){
            case 'course': return `${rows.filter(l=>l.state==='published').length} terbit / ${rows.filter(l=>l.state==='draft').length} draf · target 7`;
            case 'ebook': return rows.some(l=>l.kind==='file'&&l.file_path&&l.state!=='archived')?'File tercatat (belum cek fisik)':'File belum tercatat';
            case 'bundle': return `${bundleCourses(p.id).length} kelas penyusun`;
            case 'service': return 'Informasi layanan';
            case 'webinar': return 'Periksa jadwal dan rekaman';
            case 'consultation': return 'Periksa jadwal dan durasi';
            default: return 'Periksa jenis produk';
        }
    }
    function exportInventory(){
        const cell=(v:unknown)=>'"'+String(v??'').replace(/^[=+@\-\t\r]/,"'$&").replace(/"/g,'""')+'"';
        const rows=[['ID','Produk','Jenis','Status','Harga','Isi'],...products.map(p=>[p.id,p.title,productKind(p),p.state,p.price,contentSummary(p)])];
        const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
        const a=document.createElement('a');a.href=url;a.download='inventaris-produk.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
    }
    async function bulkVideo(){
        const rows=visibleLessons.filter(l=>selectedLessons.includes(String(l.id))&&l.kind==='video'&&l.state!=='archived');
        if(!rows.length||!bulkUrl.startsWith('https://')||!window.confirm(`Ganti video ${rows.length} materi terpilih?`))return;
        setBusy(true);setError('');let completed=0;
        try{for(const l of rows){await action({action:'lesson.save',id:l.id,productId:l.product_id,module:l.module,title:l.title,kind:l.kind,body:l.body,url:bulkUrl,filePath:l.file_path,position:l.position,unlockDays:l.unlock_days,required:l.required,preview:l.preview,state:l.state});completed++;}}
        catch(e){setError(e instanceof Error?e.message:'Gagal mengganti video.');}
        finally{await load();setNotice(`${completed}/${rows.length} video diperbarui.`);setSelectedLessons([]);setBusy(false);}
    }
    async function publishSelectedDrafts(){
        const rows=visibleLessons.filter(l=>selectedLessons.includes(String(l.id))&&l.state==='draft');
        if(busy||lessonProduct==='all'||!rows.length||!window.confirm(`Terbitkan ${rows.length} materi draf yang sudah Anda tinjau?`))return;
        setBusy(true);setError('');let completed=0;let failure='';
        try{for(const l of rows){await action({action:'lesson.save',id:l.id,productId:l.product_id,module:l.module,title:l.title,kind:l.kind,body:l.body,url:l.url,filePath:l.file_path,position:l.position,unlockDays:l.unlock_days,required:l.required,preview:l.preview,state:'published'});completed++;}}
        catch(e){failure=e instanceof Error?e.message:'Publikasi gagal.';}
        finally{await load();if(failure)setError(failure);setNotice(`${completed}/${rows.length} materi diterbitkan. Status produk tidak berubah.`);setSelectedLessons([]);setBusy(false);}
    }
    async function duplicateLesson(l:DataRow) {
        if(busy||!window.confirm(`Salin materi “${l.title}” sebagai draf?`))return;
        setBusy(true);setError('');setNotice('');
        try { const position=Math.max(0,...(data.lessons??[]).filter(x=>String(x.product_id)===String(l.product_id)).map(x=>Number(x.position)||0))+1;
            await action({action:'lesson.save',productId:l.product_id,module:l.module,title:String(l.title).slice(0,180)+' (salinan)',kind:l.kind,body:l.body,url:l.url,filePath:l.file_path,position,unlockDays:l.unlock_days,required:l.required,preview:false,state:'draft'});
            await load();setNotice('Salinan draf dibuat.');
        }catch(e){setError(e instanceof Error?e.message:'Gagal menyalin materi.');}finally{setBusy(false);}
    }
    const selectedCourse=products.find(p=>String(p.id)===lessonProduct&&p.kind==='course'&&!p.source_product_key);
    const activeCourseLessons=productLessons(lessonProduct).filter(l=>l.state==='draft'||l.state==='published');
    const missingDrafts=Math.max(0,7-activeCourseLessons.length);
    async function fillCourseDrafts(){
        if(busy||!selectedCourse||!missingDrafts||!window.confirm(`Tambahkan ${missingDrafts} materi sementara sebagai draf? Status produk tidak berubah.`))return;
        const topics=['Tujuan pembelajaran','Konsep dasar','Pertanyaan dan kebutuhan','Studi kasus','Latihan penerapan','Rencana tindakan','Evaluasi'];
        const existing=new Set(activeCourseLessons.map(l=>String(l.title)));
        const candidates=topics.map(t=>`Latihan sementara: ${t}`).filter(t=>!existing.has(t)).slice(0,missingDrafts);
        const base=Math.max(0,...productLessons(lessonProduct).map(l=>Number(l.position)||0));
        setBusy(true);setError('');setNotice('');let completed=0;
        try{for(const title of candidates){await action({action:'lesson.save',productId:selectedCourse.id,module:'Materi sementara',title,kind:'video',body:`Draf latihan untuk ${selectedCourse.title}. ${title}. Catat pertanyaan dan hasil refleksi. Video sementara bukan materi resmi; tinjau sebelum publikasi.`,url:'https://www.youtube.com/watch?v=wp97rjNjuNg&list=PL3E3fJXNQt8MK_j1jevMcAVAL-lfk-DOv',position:base+completed+1,unlockDays:0,required:false,preview:false,state:'draft'});completed++;}}
        catch(e){setError(e instanceof Error?e.message:'Gagal menambah materi.');}
        finally{await load();setNotice(`${completed}/${missingDrafts} draf ditambahkan. Tinjau sebelum terbit.`);setBusy(false);}
    }
    const visibleLessons=(data.lessons ?? []).filter(l=>(lessonProduct==='all'||String(l.product_id)===lessonProduct)&&(`${l.title} ${l.module}`).toLowerCase().includes(lessonSearch.toLowerCase()));
    function selectLessonProduct(id:string){setLessonProduct(id);setSelectedLessons([]);setLessonEditing(null);setLessonFile('');setLessonUploadError('');setLessonSearch('');}

    const [lessonFile,setLessonFile]=useState(''), [lessonUploading,setLessonUploading]=useState(false), [lessonUploadError,setLessonUploadError]=useState('');
    async function uploadLessonFile(file?: File) {
        if (!file || lessonUploading) return;
        setLessonUploadError('');
        if (file.size > 20 * 1024 * 1024) { setLessonUploadError('Ukuran maksimal 20 MB.'); return; }
        setLessonUploading(true);
        try {
            const body = new FormData(); body.set('file', file);
            const response = await fetch('/api/learning/upload', {method:'POST',body});
            const result = await response.json();
            if (!response.ok || typeof result.filePath !== 'string') throw new Error(result.message || 'Unggah gagal.');
            setLessonFile(result.filePath);
        } catch (e) { setLessonUploadError(e instanceof Error ? e.message : 'Unggah gagal.'); }
        finally { setLessonUploading(false); }
    }
    const filteredProducts = products.filter(p => (!missingOnly||(!p.source_product_key&&p.kind==='course'&&countLessons(p.id)<7)) && (publication==='all'||p.state===publication) && (String(p.title) + ' ' + String(p.slug)).toLowerCase().includes(productSearch.toLowerCase()) && (productFilter === 'all' || (productFilter === 'service' ? !!p.source_product_key : !p.source_product_key && p.kind === productFilter)));
    const [selectedProducts,setSelectedProducts]=useState<string[]>([]);
    const publishCandidates=filteredProducts.filter(p=>p.state==='draft'&&!p.source_product_key&&['course','bundle'].includes(String(p.kind)));
    async function publishProducts(){
        const rows=publishCandidates.filter(p=>selectedProducts.includes(String(p.id))).sort((a,b)=>Number(a.kind==='bundle')-Number(b.kind==='bundle'));
        if(busy||!rows.length||!window.confirm(`Terbitkan ${rows.length} produk yang materi dan harganya sudah ditinjau? Produk belum siap akan dilewati.`))return;
        setBusy(true);let completed=0;const failures:string[]=[];
        try{for(const p of rows){try{await action({action:'product.publish',id:p.id});completed++;}catch(e){failures.push(`${p.title}: ${e instanceof Error?e.message:'Gagal'}`);}}}
        finally{await load();setNotice(`${completed}/${rows.length} produk diterbitkan. ${failures.join(' | ')}`);setSelectedProducts([]);setBusy(false);}
    }
    function productForm(p: DataRow | null) { return <ProductEditor key={String(p?.id ?? 'new')} product={p} products={products} bundleItems={data.bundleItems ?? []} lessons={(data.lessons ?? []).filter(l => String(l.product_id) === String(p?.id))} onDone={() => { setEditing(null); void load(); }} onCancel={() => setEditing(null)}/>; }
    return <main className="learning-app lr-admin"><header className="lr-heading" style={{background:"#123f35",color:"#fff"}}><div><span className="lr-eyebrow">PENGELOLAAN PEMBELAJARAN</span><h1>Kelola produk dan pembelajaran</h1><p>Layanan tes, produk digital, peserta, dan penjualan mitra terhubung dalam satu pengelolaan.</p></div><div className="lr-actions"><Link className="lr-button lr-secondary" href="/belajar?tab=catalog">Lihat katalog ↗</Link><button className="lr-secondary" disabled={loading} onClick={() => { setLoading(true); void load(); }}>Muat ulang</button></div></header>
      <Notice message={error} error/><Notice message={notice}/>
      {error && <section className="lr-card lr-setup"><h2>{setup && !setup.ready ? 'Database pembelajaran belum lengkap' : 'Layanan perlu diperiksa'}</h2><p>{setup && !setup.ready ? 'Jalankan migrasi melalui terminal container Coolify, kemudian klik Muat ulang.' : 'Periksa koneksi database dan log aplikasi. Data belum dimuat; jumlah kosong di halaman ini tidak menunjukkan kondisi transaksi.'}</p>{setup && !setup.ready && <><pre>IDENTITY_ADMIN_CONFIRM=yes node scripts/identity-admin.mjs migrate</pre><p className="lr-muted">Jalankan migrasi setelah upgrade ke 0.10. Container sehat hanya menandakan server web berjalan.</p></>}</section>}
      <div className="lr-workspace"><aside className="lr-workspace-nav" aria-label="Bagian pengelolaan kelas"><span className="lr-eyebrow">RUANG KERJA</span>{sections.map(([id, label]) => <button key={id} onClick={() => navigate(id)} aria-current={tab === id ? 'page' : undefined}>{label}</button>)}<Link href="/admin/pesanan">Verifikasi pembayaran ↗</Link></aside><div className="lr-content" aria-busy={loading}>
      {loading && <div className="lr-skeleton" role="status">Memuat data pengelolaan…</div>}
      <section hidden={tab !== 'overview'}><div className="lr-section-title"><div><h2>Ringkasan pembelajaran</h2><p className="lr-muted">Akses cepat untuk pekerjaan yang paling sering dilakukan.</p></div></div><div className="lr-stats">{[['Produk terbit', products.filter(p => p.state === 'published').length, 'products'], ['Peserta aktif', (data.grants ?? []).filter(g => g.status === 'active').length, 'students'], ['Pencairan menunggu', (data.payouts ?? []).filter(p => p.state === 'requested').length, 'finance'], ['Tiket terbuka', (data.tickets ?? []).filter(t => t.state === 'open').length, 'support']].map(([label, value, id]) => <button key={String(id)} className="lr-stat" onClick={() => navigate(String(id))}><span>{label}</span><strong>{loading || error ? '—' : value}</strong><small>Buka rincian →</small></button>)}</div><div className="lr-card lr-get-started"><span className="lr-eyebrow">MULAI DI SINI</span><h3>{products.length ? 'Lanjutkan pengelolaan kelas' : 'Siapkan kelas pertama Anda'}</h3><p>Buat produk, susun materi, lalu terbitkan. Peserta mendapat akses setelah pembayaran lunas diverifikasi.</p><div className="lr-step-grid"><button onClick={() => navigate('products')}><b>01</b><span>Buat produk<small>Tentukan harga dan masa akses</small></span></button><button onClick={() => navigate('lessons')}><b>02</b><span>Susun materi<small>Isi modul dan materi wajib</small></span></button><Link href="/admin/pesanan"><b>03</b><span>Verifikasi pembayaran<small>Cocokkan transfer sebelum akses aktif</small></span></Link></div></div><div className="lr-card"><h3>Perlu ditindaklanjuti</h3><p>{error ? 'Status belum dapat dimuat.' : (data.jobs ?? []).length ? `${data.jobs.length} tugas pemenuhan masih mengantre.` : 'Tidak ada antrean pemenuhan yang ditampilkan.'}</p><button className="lr-secondary" onClick={() => navigate('system')}>Periksa status sistem</button></div></section>
 <section hidden={tab !== 'products'}><h2>Inventaris produk</h2><div className="lr-grid lr-inventory">{kinds.map(([kind,label])=><button key={kind} className="lr-stat" aria-pressed={productFilter===kind} onClick={()=>{setProductFilter(kind);setMissingOnly(false);setSelectedProducts([]);}}><span>{label}</span><strong>{products.filter(p=>productKind(p)===kind).length}</strong><small>{products.filter(p=>productKind(p)===kind&&p.state==='published').length} terbit</small></button>)}</div><div className="lr-actions"><button className="lr-secondary" onClick={()=>{setProductFilter('all');setMissingOnly(false);setPublication('all');setProductSearch('');setSelectedProducts([]);}}>Semua jenis</button><button className="lr-secondary" disabled={loading} onClick={exportInventory}>Unduh inventaris CSV</button></div><p className="lr-muted">Layanan personal, pasangan, keluarga, dan jalur promotor terhubung dengan katalog digital. Voucher menggunakan menu khusus promotor.</p><div className="lr-fields"><label>Cari produk<input type="search" value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder="Nama atau slug…"/></label><label>Jenis produk<select value={productFilter} onChange={e => setProductFilter(e.target.value)}><option value="all">Semua jenis</option><option value="service">Layanan tes & promotor</option><option value="course">E-course</option><option value="ebook">Ebook</option><option value="webinar">Webinar</option><option value="consultation">Konsultasi</option><option value="bundle">Bundel</option></select></label></div><label>Status publikasi<select value={publication} onChange={e=>setPublication(e.target.value)}><option value="all">Semua status</option><option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Arsip</option></select></label><label><input type="checkbox" checked={missingOnly} onChange={e=>setMissingOnly(e.target.checked)}/> Hanya e-course kurang dari 7 materi aktif</label><p role="status">{filteredProducts.length} produk ditemukan</p><details className="lr-card" open={!!editing}><summary>{editing ? `Edit ${editing.title}` : "Tambah produk"}</summary>{productForm(editing)}</details><div className="lr-actions"><button disabled={busy||!publishCandidates.length} onClick={()=>setSelectedProducts(publishCandidates.map(p=>String(p.id)))}>Pilih draf kelas / bundel</button><button disabled={busy} onClick={()=>setSelectedProducts([])}>Batal pilihan</button><button disabled={busy||!publishCandidates.some(p=>selectedProducts.includes(String(p.id)))} onClick={()=>void publishProducts()}>Terbitkan pilihan</button></div><div className="lr-card lr-scroll"><table><thead><tr><th>Produk</th><th>Jenis</th><th>Harga</th><th>Status</th><th>Isi / kesiapan</th><th>Aksi</th></tr></thead><tbody>{filteredProducts.map(p => <tr key={String(p.id)}><td>{publishCandidates.includes(p)&&<input aria-label={`Pilih ${p.title}`} type="checkbox" checked={selectedProducts.includes(String(p.id))} onChange={e=>setSelectedProducts(old=>e.target.checked?[...old,String(p.id)]:old.filter(id=>id!==String(p.id)))}/>} {String(p.title)}</td><td>{p.source_product_key ? 'Layanan' : statusLabel(p.kind)}</td><td className="lr-nowrap">{rupiah(p.price)}</td><td><StatusBadge value={p.state}/></td><td>{contentSummary(p)}</td><td><div className="lr-actions">{p.state === 'published' && <Link href={productPath(p)} target="_blank">Lihat produk ↗</Link>} {productKind(p)==='course'&&<button onClick={() => { selectLessonProduct(String(p.id)); navigate('lessons'); window.scrollTo({top:0,behavior:'smooth'}); }}>Materi ({(data.lessons ?? []).filter(l=>String(l.product_id)===String(p.id)).length})</button>} <button onClick={() => { setEditing(p); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Edit</button> <button className="lr-danger" disabled={busy} onClick={() => void remove('product', p)}>Hapus / arsip</button></div></td></tr>)}</tbody></table></div>
 </section><section hidden={tab !== 'lessons'}><h2>Modul dan materi</h2><label>Filter daftar materi<select value={lessonProduct} onChange={e=>selectLessonProduct(e.target.value)}><option value="all">Semua produk</option>{products.filter(p=>!p.source_product_key).map(p=><option key={String(p.id)} value={String(p.id)}>{String(p.title)}</option>)}</select></label><Form key={'l' + lessonProduct + String(lessonEditing?.id ?? 'new')} title={lessonEditing ? 'Edit materi #' + lessonEditing.id : 'Tambah materi'} actionName="lesson.save" disabled={lessonUploading} onDone={() => { setLessonEditing(null); setLessonFile(''); setLessonUploadError(''); void load(); }} transform={d => ({ ...num(d, ['productId', 'position', 'unlockDays']), ...(lessonEditing ? { id: lessonEditing.id } : {}), required: d.required === 'true', preview: d.preview === 'true' })}><div className="lr-fields"><label>Produk<select name="productId" defaultValue={String(lessonEditing?.product_id ?? (lessonProduct !== 'all' ? lessonProduct : products.find(p => !p.source_product_key)?.id) ?? '')} required>{products.filter(p => !p.source_product_key).map(p => <option key={String(p.id)} value={String(p.id)}>{String(p.title)}</option>)}</select></label><Input name="module" label="Nama modul" defaultValue={String(lessonEditing?.module ?? 'Modul 1')}/><Input name="title" label="Judul materi" defaultValue={String(lessonEditing?.title ?? '')}/><label>Jenis<select name="kind" defaultValue={String(lessonEditing?.kind ?? 'text')}><option value="text">Teks</option><option value="video">Video melalui tautan HTTPS</option><option value="link">Tautan HTTPS</option><option value="file">File privat</option></select></label><Input name="position" label="Urutan" type="number" defaultValue={Number(lessonEditing?.position ?? 0)}/><Input name="unlockDays" label="Buka setelah hari sejak aktivasi" type="number" defaultValue={Number(lessonEditing?.unlock_days ?? 0)}/><label>Materi wajib<select name="required" defaultValue={lessonEditing?.required === false ? 'false' : 'true'}><option value="true">Ya</option><option value="false">Tidak</option></select></label><label>Pratinjau gratis untuk akun masuk<select name="preview" defaultValue={lessonEditing?.preview ? 'true' : 'false'}><option value="false">Tidak</option><option value="true">Ya</option></select></label><label>Status<select name="state" defaultValue={String(lessonEditing?.state ?? 'draft')}><option value="draft">Draf</option><option value="published">Terbit</option><option value="archived">Arsip</option></select></label></div><label>Teks materi<textarea name="body" defaultValue={String(lessonEditing?.body ?? '')} maxLength={100000}/></label><Input name="url" label="Tautan video / materi HTTPS (YouTube, Vimeo, MP4 atau WebM untuk video)" required={false} defaultValue={String(lessonEditing?.url ?? '')} maxLength={2000}/><section className="lr-upload"><label>Unggah lampiran privat (PDF / EPUB)<input type="file" accept=".pdf,.epub" disabled={lessonUploading} onChange={e=>void uploadLessonFile(e.target.files?.[0])}/></label>{lessonUploading && <p role="status">Mengunggah…</p>}<Notice message={lessonUploadError} error/><label>Path file privat<input name="filePath" value={lessonFile} onChange={e=>setLessonFile(e.target.value)} maxLength={300}/></label><p className="lr-muted">Pilih jenis File privat untuk menggunakan lampiran ini.</p></section><p className="lr-muted">Letakkan file di volume privat storage/learning, bukan public. Materi ditampilkan sebagai teks aman. Pratinjau dapat dibuka tanpa pembelian dan mengabaikan jadwal bertahap.</p></Form><div className="lr-card"><label>Cari materi<input type="search" value={lessonSearch} onChange={e=>{setLessonSearch(e.target.value);setSelectedLessons([]);}}/></label><p>{visibleLessons.length} materi ditemukan</p>{lessonProduct!=='all'&&<div className="lr-card"><h3>{String(products.find(p=>String(p.id)===lessonProduct)?.title ?? '')}</h3><p>{countLessons(lessonProduct)} materi sesuai status produk</p><button onClick={()=>{const p=products.find(p=>String(p.id)===lessonProduct);if(p){setEditing(p);navigate('products');window.scrollTo({top:0,behavior:'smooth'});}}}>Edit informasi produk</button>{selectedCourse&&<p><button disabled={busy||!missingDrafts} onClick={()=>void fillCourseDrafts()}>Lengkapi {missingDrafts} materi draf</button> <span className="lr-muted">{activeCourseLessons.length}/7 materi aktif atau draf. Tidak mengaktifkan produk arsip.</span></p>}<label>Tautan video pengganti<input value={bulkUrl} onChange={e=>setBulkUrl(e.target.value)} placeholder="https://..."/></label><button disabled={busy} onClick={()=>setSelectedLessons(visibleLessons.filter(l=>l.kind==='video'&&l.state!=='archived').map(l=>String(l.id)))}>Pilih semua video yang tampil</button> <button disabled={busy||!selectedLessons.length} onClick={()=>void bulkVideo()}>Ganti video terpilih ({selectedLessons.length})</button> <button disabled={busy} onClick={()=>setSelectedLessons(visibleLessons.filter(l=>l.state==='draft').map(l=>String(l.id)))}>Pilih semua draf yang tampil</button> <button disabled={busy||!visibleLessons.some(l=>l.state==='draft'&&selectedLessons.includes(String(l.id)))} onClick={()=>void publishSelectedDrafts()}>Terbitkan draf terpilih</button> <button disabled={busy} onClick={()=>setSelectedLessons([])}>Batalkan pilihan</button><p className="lr-muted">Tinjau isi dan video sebelum publikasi. Penggantian video hanya berlaku pada materi video; publikasi hanya berlaku pada draf.</p></div>}{!visibleLessons.length && <EmptyState title="Tidak ada materi yang ditampilkan" description="Pilih produk lain, ubah pencarian, atau tambahkan materi."/>}<div className="lr-scroll"><table><thead><tr><th>Produk</th><th>Modul</th><th>Materi</th><th>Urutan</th><th>Status</th><th>Aksi</th></tr></thead><tbody>{visibleLessons.map(l => <tr key={String(l.id)}><td>{String(products.find(p=>String(p.id)===String(l.product_id))?.title ?? l.product_id)}</td><td>{String(l.module)}</td><td>{lessonProduct!=='all'&&l.state!=='archived'&&<input aria-label={`Pilih ${l.title}`} type="checkbox" disabled={busy} checked={selectedLessons.includes(String(l.id))} onChange={e=>setSelectedLessons(old=>e.target.checked?[...old,String(l.id)]:old.filter(id=>id!==String(l.id)))}/>} {String(l.title)}</td><td>{String(l.position ?? 0)}</td><td>{statusLabel(l.state)}</td><td> <button disabled={lessonUploading} onClick={() => { setLessonEditing(l); setLessonFile(String(l.file_path ?? '')); setLessonUploadError(''); window.scrollTo({top:0,behavior:'smooth'}); }}>Edit</button> <button disabled={busy||l.state==='archived'} onClick={()=>void duplicateLesson(l)}>Duplikat</button> <button className="lr-danger" disabled={busy} onClick={() => void remove('lesson', l)}>Hapus / arsip</button></td></tr>)}</tbody></table></div></div>
 </section><section hidden={tab !== 'students'}><h2>Peserta dan hak akses</h2><details><summary>Pendaftaran melalui affiliate</summary><p className="lr-muted">Maksimal 200 akun terbaru yang memiliki asal referral. Riwayat ini mulai dicatat sejak rilis 0.10.3.</p><Table rows={data.registrations ?? []} columns={[["participant_email","Peserta"],["partner_email","Affiliate pengundang"],["alias","Alias referral"],["created_at","Tanggal daftar"],["attribution_expires_at","Batas atribusi"]]}/></details><details><summary>Daftar akun untuk pemberian akses</summary><Table rows={data.users ?? []} columns={[["email", "Email"], ["active", "Aktif"]]}/></details><Form title="Berikan akses manual" actionName="grant" onDone={load}>{person}{productSelect}<Input name="reason" label="Alasan pemberian akses" maxLength={1000}/></Form><div className="lr-card"><Table rows={data.grants ?? []} columns={[["id", "ID akses"], ["email", "Email"], ["title", "Kelas"], ["status", "Status"], ["expires_at", "Berakhir"], ["last_lesson_id", "Materi terakhir"], ["completed_count", "Materi selesai"]]}/></div>
 </section><section hidden={tab !== 'promotions'}><h2>Kupon</h2><Form title="Buat / perbarui kupon" actionName="coupon.save" onDone={load} transform={d => num(d, ['productId', 'discount', 'maxUses', 'perUser'])}>{productSelect}<div className="lr-fields"><Input name="code" label="Kode" maxLength={40}/><Input name="discount" label="Diskon Rupiah" type="number"/><Input name="maxUses" label="Batas penggunaan total" type="number"/><Input name="perUser" label="Batas per akun" type="number" defaultValue={1}/><Input name="expiresAt" label="Berakhir (opsional, zona waktu browser)" type="datetime-local" required={false}/></div></Form><div className="lr-card"><Table rows={data.coupons ?? []} columns={[["code", "Kode"], ["product_id", "Produk"], ["discount", "Diskon"], ["max_uses", "Batas total"], ["expires_at", "Berakhir"]]}/></div>
 </section><section hidden={tab !== 'finance'}><h2>Komisi</h2><Form title="Tinjau komisi" actionName="commission" onDone={load} transform={d => num(d, ['id'])}><RowSelect name="id" label="Pilih komisi" rows={(data.commissions ?? []).filter(r => ["pending", "approved"].includes(String(r.state)))} display={r => String(r.email) + " · " + rupiah(r.amount) + " · " + statusLabel(r.state)}/><label>Status berikutnya<select name="state"><option value="approved">Disetujui (dari pending)</option><option value="available">Tersedia (dari approved)</option><option value="rejected">Ditolak</option></select></label><Input name="reason" label="Alasan" maxLength={1000}/></Form><div className="lr-card"><Table rows={data.commissions ?? []} columns={[["id", "ID"], ["email", "Mitra"], ["purchase_id", "Pembelian"], ["amount", "Nominal"], ["state", "Status"], ["reason", "Catatan"]]}/></div>
 <h2>Pencairan manual</h2><Form title="Proses pencairan" actionName="payout" onDone={load} transform={d => num(d, ['id'])}><RowSelect name="id" label="Pilih permintaan pencairan" rows={(data.payouts ?? []).filter(r => ["requested", "approved"].includes(String(r.state)))} display={r => String((data.users ?? []).find(u => u.id === r.user_id)?.email ?? r.user_id) + " · " + rupiah(r.amount) + " · " + statusLabel(r.state)}/><label>Tindakan<select name="state"><option value="approved">Setujui permintaan</option><option value="paid">Catat sudah ditransfer</option><option value="rejected">Tolak dengan alasan</option></select></label><Input name="reason" label="Alasan / referensi bukti transfer (wajib untuk dibayar)" maxLength={1000}/><p className="lr-muted">Sistem mencatat pencairan. Admin melakukan transfer bank secara manual setelah memeriksa nominal dan rekening.</p></Form><div className="lr-card"><Table rows={(data.payouts ?? []).map(r => ({ ...r, partner_email: (data.users ?? []).find(u => u.id === r.user_id)?.email ?? r.user_id }))} columns={[["id", "ID"], ["partner_email", "Mitra"], ["amount", "Nominal"], ["details", "Rekening tujuan"], ["state", "Status"], ["reference", "Bukti / referensi"]]}/></div>
 </section><section hidden={tab !== 'certificates'}><h2>Sertifikat penyelesaian</h2><Form title="Terbitkan sertifikat setelah materi wajib selesai" actionName="certificate.issue" onDone={load} transform={d => num(d, ['productId'])}>{person}{productSelect}<Input name="name" label="Nama peserta di sertifikat"/></Form><Form title="Cabut sertifikat" actionName="certificate.revoke" onDone={load}><Input name="code" label="Nomor sertifikat dari halaman verifikasi" maxLength={100}/><Input name="reason" label="Alasan pencabutan" maxLength={1000}/></Form>
 </section><section hidden={tab !== 'support'}><h2>Bantuan peserta</h2><Form title="Jawab tiket" actionName="ticket.reply" onDone={load} transform={d => num(d, ['id'])}><RowSelect name="id" label="Pilih tiket bantuan" rows={data.tickets ?? []} display={r => "#" + r.id + " · " + String(r.subject)}/><label>Jawaban<textarea name="reply" required maxLength={5000}/></label></Form><div className="lr-card"><Table rows={(data.tickets ?? []).map(r => ({ ...r, participant_email: (data.users ?? []).find(u => u.id === r.user_id)?.email ?? r.user_id }))} columns={[["id", "ID"], ["participant_email", "Peserta"], ["subject", "Subjek"], ["message", "Pesan"], ["reply", "Jawaban"], ["state", "Status"]]}/></div>
 </section><section hidden={tab !== 'system'}><h2>Antrean pemenuhan</h2><p className="lr-muted">Worker memproses pesanan lunas secara berkala. Transaksi pembayaran tetap tersimpan ketika pemenuhan perlu dicoba ulang.</p><button disabled={busy} onClick={async () => {
            setBusy(true);
            try {
                await action({ action: 'reconcile' });
                await load();
            }
            catch (e) {
                setError(e instanceof Error ? e.message : 'Gagal.');
            }
            finally {
                setBusy(false);
            }
        }}>Periksa antrean sekarang</button><div className="lr-card"><Table rows={data.jobs ?? []} columns={[["order_id", "Pesanan"], ["attempts", "Percobaan"], ["last_error", "Pemeriksaan"]]}/></div>
    </section></div></div></main>;
}
