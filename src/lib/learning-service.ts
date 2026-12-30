import { isWorkshop } from './workshop.ts';
import { editorialMarker, countReadyCourseLessons } from './product-readiness.ts';
import { isUploadedCoverUrl } from './product-cover-url.ts';
/** One ledger, additive learning module. No external payment or messaging side effects. */
import { createHash, randomUUID } from 'node:crypto';
import type { CommerceDatabase, CommerceQuery } from './commerce-service.ts';
import { productSlug } from './slug.ts';
import { groupLearningGrants, learningAccess } from './portal-ui.ts';
type Row = Record<string, unknown>;
export class LearningError extends Error {
}
export function positive(value: unknown) { const n = typeof value === "number" || (typeof value === "string" && /^[1-9][0-9]*$/.test(value)) ? Number(value) : NaN; if (!Number.isSafeInteger(n) || n < 1)
    throw new LearningError('ID tidak valid.'); return n; }
function integer(v: unknown, min = 0, max = 999999999999) { if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max)
    throw new LearningError('Nilai angka tidak valid.'); return v; }
function text(v: unknown, max = 200, optional = false) { if (typeof v !== 'string' || v.length > max || (!optional && !v.trim()))
    throw new LearningError('Isi teks wajib dan batas panjang harus sesuai.'); return v.trim(); }
export function safeLearningUrl(v: unknown) { const raw = text(v ?? '', 2000, true); if (!raw)
    return ''; let u; try {
    u = new URL(raw);
}
catch {
    throw new LearningError('Tautan tidak valid.');
} if (u.protocol !== 'https:' || u.username || u.password)
    throw new LearningError('Gunakan tautan HTTPS tanpa kredensial.'); return u.href; }
export function safePrivatePath(v: unknown) { const s = text(v ?? '', 300, true); if (s && (!/^[a-zA-Z0-9_./-]+$/.test(s) || s.startsWith('/') || s.split('/').some(x => x === '..' || x === '.' || !x)))
    throw new LearningError('Path file privat tidak valid.'); return s; }
export class LearningService {
    private db: CommerceDatabase;
    constructor(db: CommerceDatabase) { this.db = db; }
    private async audit(q: CommerceQuery, actor: string, action: string, entity: unknown, payload: unknown = {}) { await q.query('INSERT INTO learning_audit(actor,action,entity,payload) VALUES($1,$2,$3,$4::text::jsonb)', [actor, action, String(entity), JSON.stringify(payload)]); }
    private async lockUser(q: CommerceQuery, user: string) { if (!(await q.query('SELECT id FROM platform_users WHERE id=$1 AND active=true FOR UPDATE', [user])).length)
        throw new LearningError('Akun aktif diperlukan.'); }
    async publicCurriculum(productId: number) {
        return this.db.query("SELECT l.module,l.title,l.kind FROM learning_lessons l JOIN learning_products p ON p.id=l.product_id WHERE p.id=$1 AND p.state='published' AND l.state='published' AND p.source_product_key IS NULL AND p.kind='course' AND COALESCE(trim(l.body),'') !~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )' ORDER BY l.position,l.id LIMIT 200", [positive(productId)]);
    }
    private readySQL = " AND (kind<>'ebook' OR EXISTS(SELECT 1 FROM learning_lessons f WHERE f.product_id=learning_products.id AND f.kind='file' AND f.state='published' AND trim(f.file_path)<>''))";
    async catalog(admin = false) { return this.db.query(`SELECT id,slug,title,description,kind,state,price,access_days,commission_bps,attribution_enabled,source_product_key,price_note,cover_url,checkout_mode FROM learning_products ${admin ? '' : "WHERE state='published'"+this.readySQL} ORDER BY source_product_key NULLS LAST,id DESC LIMIT 200`); }
    async publicProduct(identifier: string, service = false) {
        return (await this.db.query(`SELECT id,slug,title,description,kind,state,price,access_days,commission_bps,attribution_enabled,source_product_key,price_note,cover_url,checkout_mode FROM learning_products WHERE ${service ? 'source_product_key' : 'slug'}=$1 AND state='published' ${this.readySQL} ${service ? '' : 'AND source_product_key IS NULL'}`, [identifier]))[0] ?? null;
    }
    async saveProduct(input: Row, actor: string): Promise<Row & {
        id: number;
    }> {
        const title = text(input.title), requestedSlug = text(input.slug ?? '', 100, true);
        if (requestedSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(requestedSlug))
            throw new LearningError('Slug tidak valid.');
        const kind = text(input.kind), state = text(input.state);
        if (!['course', 'ebook', 'webinar', 'consultation', 'bundle'].includes(kind) || !['draft', 'published', 'archived'].includes(state))
            throw new LearningError('Jenis atau status tidak valid.');
        const price = integer(input.price), days = (input.accessDays === undefined ? input.access_days : input.accessDays) === null || (input.accessDays === undefined ? input.access_days : input.accessDays) === undefined || input.accessDays === '' ? null : integer(input.accessDays === undefined ? input.access_days : input.accessDays, 1, 36500), bps = integer(input.commissionBps ?? input.commission_bps ?? 0, 0, 10000);
        if (input.attributionEnabled !== true && input.attribution_enabled !== true && bps)
            throw new LearningError('Aktifkan kebijakan atribusi sebelum menetapkan komisi.');
        return this.db.transaction(async (q) => {
        // Serialize slug allocation with product updates/deletes, including concurrent inserts.
        await q.query('LOCK TABLE learning_products IN SHARE ROW EXCLUSIVE MODE');
        const current = input.id ? (await q.query('SELECT * FROM learning_products WHERE id=$1 FOR UPDATE', [positive(input.id)]))[0] : null;
        if (input.id && !current) throw new LearningError('Produk tidak ditemukan.');
        if (current?.source_product_key && kind !== 'consultation') throw new LearningError('Layanan lama harus tetap bertipe layanan.');
        if (current && current.kind !== kind && (await q.query('SELECT id FROM learning_purchases WHERE product_id=$1 UNION ALL SELECT id FROM learning_grants WHERE product_id=$1 LIMIT 1', [current.id])).length)
            throw new LearningError('Jenis produk yang sudah digunakan tidak dapat diganti. Buat produk baru.');
        let slug = requestedSlug || (current ? String(current.slug) : productSlug(title));
        const existing = await q.query('SELECT id,slug FROM learning_products WHERE id<>$1', [current?.id ?? 0]);
        if (requestedSlug && existing.some(p => p.slug === slug)) throw new LearningError('Slug sudah digunakan. Kosongkan untuk membuat otomatis atau pilih slug lain.');
        if (!requestedSlug && !current) { const base = slug; let suffix = 2; while (existing.some(p => p.slug === slug)) slug = base + '-' + suffix++; }
        const ebookFile = kind === 'ebook' ? safePrivatePath(input.ebookFilePath) : '';
        if(/\.mp4$/i.test(ebookFile))throw new LearningError('Video hanya untuk materi kelas.');
        const downloads = current ? await q.query("SELECT * FROM learning_lessons WHERE product_id=$1 AND kind='file' ORDER BY id", [current.id]) : [];
        if (kind === 'ebook' && state === 'published' && !ebookFile && !downloads.some(l => l.state === 'published' && safePrivatePath(l.file_path)))
            throw new LearningError('Unggah file ebook sebelum menerbitkan produk.');
        const cover = input.coverUrl === undefined ? String(current?.cover_url ?? "") : (isUploadedCoverUrl(input.coverUrl) ? input.coverUrl : safeLearningUrl(input.coverUrl));
        const args = [slug, title, text(input.description ?? '', 20000, true), kind, state, price, days, bps, input.attributionEnabled === true || input.attribution_enabled === true];
        let rows; if (input.id) {
            rows = await q.query('UPDATE learning_products SET slug=$1,title=$2,description=$3,kind=$4,state=$5,price=$6,access_days=$7,commission_bps=$8,attribution_enabled=$9,updated_at=now() WHERE id=$10 RETURNING *', [...args, positive(input.id)]);
        }
        else {
            rows = await q.query('INSERT INTO learning_products(slug,title,description,kind,state,price,access_days,commission_bps,attribution_enabled) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *', args);
        } if (!rows[0])
            throw new LearningError('Produk tidak ditemukan.');
        await q.query("UPDATE learning_products SET cover_url=$1 WHERE id=$2", [cover, rows[0].id]);
        rows[0].cover_url = cover;
        if (input.accessHeading !== undefined || input.accessInstructions !== undefined) {
            const heading = text(input.accessHeading ?? current?.access_heading ?? '', 200, true);
            const instructions = text(input.accessInstructions ?? current?.access_instructions ?? '', 5000, true);
            await q.query('UPDATE learning_products SET access_heading=$1,access_instructions=$2 WHERE id=$3', [heading,instructions,rows[0].id]);
            rows[0].access_heading = heading;
            rows[0].access_instructions = instructions;
        }
        const checkoutMode = input.checkoutMode === undefined ? String(current?.checkout_mode ?? 'choice') : String(input.checkoutMode);
        if (!['choice','direct','later'].includes(checkoutMode)) throw new LearningError('Metode checkout tidak valid.');
        await q.query('UPDATE learning_products SET checkout_mode=$1 WHERE id=$2', [checkoutMode, rows[0].id]);
        rows[0].checkout_mode = checkoutMode;
        if (kind === 'bundle' && input.bundleCourseIds !== undefined) {
            if (!Array.isArray(input.bundleCourseIds) || input.bundleCourseIds.length > 200) throw new LearningError('Daftar kelas tidak valid.');
            const ids = [...new Set(input.bundleCourseIds.map(id => positive(id)))];
            for (const id of ids) {
                const course = (await q.query("SELECT id FROM learning_products WHERE id=$1 AND kind='course' AND source_product_key IS NULL AND state<>'archived'", [id]))[0];
                if (!course) throw new LearningError('Kelas paket tidak valid.');
            }
            await q.query('DELETE FROM learning_bundle_items WHERE bundle_id=$1', [rows[0].id]);
            for (const id of ids) await q.query('INSERT INTO learning_bundle_items(bundle_id,course_id) VALUES($1,$2)', [rows[0].id,id]);
            await this.audit(q, actor, 'bundle.items.save', rows[0].id, { ids });
        }
        if (kind === 'bundle' && state === 'published') {
            const items = await q.query("SELECT c.id,c.state,c.kind,c.source_product_key FROM learning_bundle_items i JOIN learning_products c ON c.id=i.course_id WHERE i.bundle_id=$1", [rows[0].id]);
            if (!items.length || items.some(c => c.state !== 'published' || c.kind !== 'course' || c.source_product_key)) throw new LearningError('Terbitkan seluruh kelas paket terlebih dahulu.');
            for (const c of items) if (!(await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND state='published' LIMIT 1", [c.id])).length) throw new LearningError('Setiap kelas paket harus memiliki materi terbit.');
        }
        if (ebookFile) {
            const download = downloads.find(l => l.state === 'published') ?? downloads.find(l => l.state === 'draft');
            if (download) await q.query("UPDATE learning_lessons SET title=$1,file_path=$2,state=$3,preview=false,unlock_days=0,required=false WHERE id=$4", [title, ebookFile, state === 'archived' ? download.state : state, download.id]);
            else await q.query("INSERT INTO learning_lessons(product_id,module,title,kind,file_path,required,preview,state) VALUES($1,'Ebook',$2,'file',$3,false,false,$4)", [rows[0].id, title, ebookFile, state === 'published' ? 'published' : 'draft']);
        }
        if (current?.source_product_key) await q.query('UPDATE public_products SET title=$1,description=$2,price=$3,active=$4,features=COALESCE($6::text::jsonb,features),bonuses=COALESCE($7::text::jsonb,bonuses),price_note=COALESCE($8,price_note),eyebrow=COALESCE($9,eyebrow),updated_at=now() WHERE product_key=$5', [title, args[2], 'Rp' + price.toLocaleString('id-ID'), state === 'published', current.source_product_key, typeof input.featuresText==='string'?JSON.stringify(text(input.featuresText,20000,true).split('\n').map(s=>s.trim()).filter(Boolean)):null,typeof input.bonusesText==='string'?JSON.stringify(text(input.bonusesText,20000,true).split('\n').map(s=>s.trim()).filter(Boolean)):null,typeof input.priceNote==='string'?text(input.priceNote,500,true):null,typeof input.eyebrow==='string'?text(input.eyebrow,200,true):null]);
        if (kind === 'ebook') await q.query("UPDATE learning_lessons SET preview=false,unlock_days=0,required=false,state=CASE WHEN kind='file' THEN state ELSE 'archived' END WHERE product_id=$1", [rows[0].id]);
        await this.audit(q, actor, 'product.save', rows[0].id, { title, price, bps, days }); return { ...rows[0], id: Number(rows[0].id) }; });
    }
    async publishReadyProduct(id: number, actor: string) {
        return this.db.transaction(async q => {
            await q.query('LOCK TABLE learning_products IN SHARE ROW EXCLUSIVE MODE');
            const p = (await q.query('SELECT * FROM learning_products WHERE id=$1 FOR UPDATE', [positive(id)]))[0];
            if (!p || p.state !== 'draft' || p.source_product_key || (p.kind !== 'course' && p.kind !== 'bundle')) throw new LearningError('Hanya draf kelas atau bundel lokal dapat diterbitkan massal.');
            const ready = async (productId: number) => countReadyCourseLessons(await q.query("SELECT product_id,state,kind,title,body,file_path,url FROM learning_lessons WHERE product_id=$1 AND state='published'", [productId])) >= 7;
            if (p.kind === 'course' && !(await ready(positive(p.id)))) throw new LearningError('Minimal tujuh judul materi terbit berbeda dan berisi diperlukan.');
            if (p.kind === 'bundle') {
                const items = await q.query('SELECT c.* FROM learning_bundle_items i JOIN learning_products c ON c.id=i.course_id WHERE i.bundle_id=$1', [p.id]);
                if (!items.length) throw new LearningError('Paket belum memiliki kelas.');
                for (const c of items) if (c.state !== 'published' || c.kind !== 'course' || c.source_product_key || !(await ready(positive(c.id)))) throw new LearningError('Kelas penyusun belum siap.');
            }
            await q.query("UPDATE learning_products SET state='published',updated_at=now() WHERE id=$1", [p.id]);
            await this.audit(q, actor, 'product.publish', p.id, {});
            return {id: p.id};
        });
    }
    async removeProduct(id: number, actor: string) {
        return this.db.transaction(async q => {
            await q.query('LOCK TABLE learning_products IN SHARE ROW EXCLUSIVE MODE');
            const p = (await q.query('SELECT * FROM learning_products WHERE id=$1 FOR UPDATE', [positive(id)]))[0];
            if (!p) throw new LearningError('Produk tidak ditemukan.');
            if (p.source_product_key) {
                await q.query("UPDATE learning_products SET state='archived',updated_at=now() WHERE id=$1", [id]);
                await q.query('UPDATE public_products SET active=false,updated_at=now() WHERE product_key=$1', [p.source_product_key]);
                await this.audit(q, actor, 'product.archive', id);
                return { archived: true, message: 'Layanan disembunyikan dari katalog dan halaman publik. Riwayat tetap tersimpan.' };
            }
            await q.query("UPDATE learning_products SET state='archived',updated_at=now() WHERE id=$1", [id]);
            await this.audit(q, actor, 'product.archive', id);
            return { archived: true, message: 'Produk diarsipkan. Materi, kupon, akses pembeli dan riwayat tetap tersimpan.' };
        });
    }
    async removeLesson(id: number, actor: string) {
        return this.db.transaction(async q => {
            // Same lock order as checkout: product, then lesson.
            const ref = (await q.query('SELECT product_id FROM learning_lessons WHERE id=$1', [positive(id)]))[0];
            if (!ref) throw new LearningError('Materi tidak ditemukan.');
            await q.query('SELECT id FROM learning_products WHERE id=$1 FOR UPDATE', [ref.product_id]);
            const l = (await q.query('SELECT * FROM learning_lessons WHERE id=$1 FOR UPDATE', [id]))[0];
            if (!l) throw new LearningError('Materi tidak ditemukan.');
            await q.query("UPDATE learning_lessons SET state='archived' WHERE id=$1", [id]);
            await this.audit(q, actor, 'lesson.archive', id);
            return { archived: true, message: 'Materi diarsipkan. Materi wajib pada pembelian lama tetap dapat diselesaikan.' };
        });
    }
    async reorderLessons(actor:string,productId:number,before:unknown,after:unknown){
        if(!Array.isArray(before)||!Array.isArray(after)||!before.length||before.length>1000||after.length!==before.length)throw new LearningError('Daftar materi tidak valid.');
        const ids=before.map(v=>positive(v)),next=after.map(v=>positive(v));
        if(new Set(next).size!==ids.length||next.some(id=>!ids.includes(id)))throw new LearningError('Materi tidak sesuai.');
        return this.db.transaction(async q=>{
          const [parent]=await q.query("SELECT id FROM learning_products WHERE id=$1 AND kind='course' AND source_product_key IS NULL AND state<>'archived' FOR UPDATE",[productId]);
          if(!parent)throw new LearningError('Kelas tidak tersedia.');
          const rows=await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND state<>'archived' ORDER BY position,id FOR UPDATE",[productId]);
          if(rows.length!==ids.length||rows.some((r,i)=>Number(r.id)!==ids[i]))throw new LearningError('Urutan berubah. Muat ulang sebelum menyusun kembali.');
          await q.query("UPDATE learning_lessons l SET position=x.pos::int FROM jsonb_array_elements_text($1::text::jsonb) WITH ORDINALITY x(id,pos) WHERE l.product_id=$2 AND l.id=x.id::bigint",[JSON.stringify(next),productId]);
          await this.audit(q,actor,'lesson.reorder',productId,{before:ids,after:next});
          return {count:ids.length};
        });
    }
    async saveLesson(input: Row, actor: string): Promise<Row & {
        id: number;
    }> {
        const productId = positive(input.productId), kind = text(input.kind), state = text(input.state ?? 'draft');
        if (!['text', 'video', 'link', 'file'].includes(kind) || !['draft', 'published', 'archived'].includes(state))
            throw new LearningError('Jenis atau status materi tidak valid.');
        const args = [productId, text(input.module), text(input.title), kind, text(input.body ?? '', 100000, true), safeLearningUrl(input.url), safePrivatePath(input.filePath), integer(input.position ?? 0, 0, 100000), integer(input.unlockDays ?? 0, 0, 36500), input.required !== false, input.preview === true, state];
        if (kind === 'file' && !args[6] || ['video', 'link'].includes(kind) && !args[5])
            throw new LearningError('Isi tautan atau file materi.');
        return this.db.transaction(async (q) => {
        const parent = (await q.query('SELECT * FROM learning_products WHERE id=$1 FOR UPDATE', [productId]))[0];
        if (!parent) throw new LearningError('Produk tidak ditemukan.');
        if(/\.mp4$/i.test(String(args[6])) && (parent.kind!=='course'||kind!=='file'||input.preview===true))throw new LearningError('Video privat hanya untuk peserta kelas. Pilih File privat tanpa pratinjau gratis.');
        if (parent.kind === 'ebook' && (kind !== 'file' || input.preview === true || Number(input.unlockDays ?? 0) > 0)) throw new LearningError('Ebook menggunakan file privat tanpa pratinjau atau jadwal modul.');
        if (state === 'published' && (editorialMarker(args[4]) || (kind === 'text' && !String(args[4]).trim())))
            throw new LearningError('Lengkapi isi materi dan selesaikan catatan editorial sebelum menerbitkan.');
        if (input.id && (await q.query('SELECT id FROM learning_grants WHERE product_id=$1 UNION ALL SELECT id FROM learning_purchases WHERE product_id=$1 LIMIT 1', [productId])).length) {
            const original = (await q.query('SELECT required FROM learning_lessons WHERE id=$1 AND product_id=$2', [positive(input.id), productId]))[0];
            if (original?.required && state !== 'published' && state !== 'archived') throw new LearningError('Materi wajib sudah digunakan. Gunakan arsip agar pembeli lama tetap dapat menyelesaikannya.');
        }
        let rows; if (input.id) {
            rows = await q.query('UPDATE learning_lessons SET product_id=$1,module=$2,title=$3,kind=$4,body=$5,url=$6,file_path=$7,position=$8,unlock_days=$9,required=$10,preview=$11,state=$12 WHERE id=$13 AND product_id=$1 RETURNING *', [...args, positive(input.id)]);
        }
        else
            rows = await q.query('INSERT INTO learning_lessons(product_id,module,title,kind,body,url,file_path,position,unlock_days,required,preview,state) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *', args); if (!rows[0])
            throw new LearningError('Materi tidak ditemukan.'); await this.audit(q, actor, 'lesson.save', rows[0].id); return { ...rows[0], id: Number(rows[0].id) }; });
    }
    async saveCoupon(input: Row, actor: string) { const code = text(input.code, 40).toUpperCase(); if (!/^[A-Z0-9-]+$/.test(code))
        throw new LearningError('Kode kupon tidak valid.'); const values = [code, positive(input.productId), integer(input.discount, 1), integer(input.maxUses, 1, 1000000), integer(input.perUser ?? 1, 1, 1000000), input.expiresAt ? new Date(String(input.expiresAt)).toISOString() : null]; return this.db.transaction(async (q) => { await q.query('INSERT INTO learning_coupons(code,product_id,discount,max_uses,per_user,expires_at) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(code) DO UPDATE SET discount=$3,max_uses=$4,per_user=$5,expires_at=$6', values); await this.audit(q, actor, 'coupon.save', code); return { code }; }); }
    async checkout(user: string, input: Row, referralToken: string | null, doit: "live" | "sandbox" | null = null, available=true, manual=false) {
        const productId = positive(input.productId), key = text(input.key, 100), name = text(input.name), phone = text(input.phone, 40), coupon = text(input.coupon ?? '', 40, true).toUpperCase();
        const payload = JSON.stringify({ productId, name, phone, coupon, ...(doit ? {doit} : {}), ...(manual ? {manual:true} : {}) });
        return this.db.transaction(async (q) => {
            await this.lockUser(q, user);
            const previous = (await q.query('SELECT * FROM learning_purchases WHERE user_id=$1 AND request_key=$2', [user, key]))[0];
            if (previous) {
                if (previous.payload !== payload)
                    throw new LearningError('Kunci permintaan telah digunakan untuk data berbeda.');
                return this.purchaseResult(q, previous);
            }
            const p = (await q.query("SELECT * FROM learning_products WHERE id=$1 AND state='published' FOR SHARE", [productId]))[0];
            if (!p)
                throw new LearningError('Produk belum tersedia.');
            const bundleItems = p.kind === 'bundle' ? await q.query("SELECT c.id,c.state,c.kind,c.source_product_key FROM learning_bundle_items i JOIN learning_products c ON c.id=i.course_id WHERE i.bundle_id=$1 ORDER BY c.id FOR SHARE OF c", [productId]) : [];
            if (p.kind === 'bundle' && (!bundleItems.length || bundleItems.some(c => c.state !== 'published' || c.kind !== 'course' || c.source_product_key))) throw new LearningError('Isi paket belum siap.');
            for (const c of bundleItems) if (!(await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND state='published' LIMIT 1", [c.id])).length) throw new LearningError('Materi kelas paket belum siap.');
            const bundleCourses = await Promise.all(bundleItems.map(async c => ({ productId: Number(c.id), required: (await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND state='published' AND required=true ORDER BY position,id", [c.id])).map(r => Number(r.id)) })));
            if (p.source_product_key) throw new LearningError('Layanan tes dipesan melalui formulir layanan untuk koordinasi jadwal dan peserta.');
            if(p.kind==='ebook'&&!(await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND kind='file' AND state='published' AND trim(file_path)<>'' LIMIT 1",[productId])).length)throw new LearningError('File ebook belum tersedia. Aktivasi ditunda.');
            // Do not sell courses containing only test videos or mandatory placeholders.
            for(const course of (p.kind==='course'?[p]:bundleItems)){
                const blocked=await q.query("SELECT 1 FROM learning_lessons WHERE product_id=$1 AND state='published' HAVING bool_or(COALESCE(trim(body),'') ~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )') AND (bool_and(COALESCE(trim(body),'') ~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )') OR bool_or(required AND COALESCE(trim(body),'') ~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )'))",[course.id]);
                if(blocked.length) throw new LearningError('Materi kelas sedang disiapkan. Pembelian belum tersedia.');
            }
            let price = Number(p.price);
            if(input.cartOwner!==undefined&&(p.source_product_key||price<=0||(await q.query("SELECT id FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now()) LIMIT 1",[user,productId])).length))throw new LearningError('Produk sudah dimiliki atau berubah. Muat ulang keranjang.');
            if(input.expectedPrice!==undefined&&input.expectedPrice!==price)throw new LearningError(input.cartOwner!==undefined?'Harga berubah. Periksa keranjang kembali.':'Harga berubah. Buka ulang halaman produk.');
            if(input.quickFree===true&&(price!==0||!['course','ebook'].includes(String(p.kind))))throw new LearningError('Aktivasi cepat hanya untuk kelas dan ebook gratis.');
            if((input.quickFree===true||input.preventDuplicate===true)&&(await q.query("SELECT id FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now()) LIMIT 1",[user,productId])).length)throw new LearningError('Akses sudah aktif. Buka Akses Saya.');
            if (coupon) {
                const cp = (await q.query('SELECT * FROM learning_coupons WHERE code=$1 AND product_id=$2 AND active=true AND (expires_at IS NULL OR expires_at>now()) FOR UPDATE', [coupon, productId]))[0];
                if (!cp)
                    throw new LearningError('Kupon tidak berlaku.');
                const uses = await q.query('SELECT user_id FROM learning_purchases WHERE coupon_code=$1', [coupon]);
                if (uses.length >= Number(cp.max_uses) || uses.filter(r => r.user_id === user).length >= Number(cp.per_user))
                    throw new LearningError('Batas penggunaan kupon tercapai.');
                price = Math.max(0, price - Number(cp.discount));
            }
            let ref: Row | undefined;
            if (p.attribution_enabled === true) {
                ref = (await q.query(`WITH candidates AS (
                  SELECT partner_user_id AS user_id,alias,0 AS priority FROM platform_referral_registrations
                    WHERE user_id=$2 AND attribution_expires_at>now()
                  UNION ALL
                  SELECT a.user_id,v.alias,1 FROM platform_referral_visits v JOIN platform_referral_aliases a ON a.alias=v.alias
                    WHERE v.token_hash=$1 AND v.expires_at>now()
                ) SELECT c.user_id,c.alias FROM candidates c JOIN platform_users u ON u.id=c.user_id
                  WHERE u.active=true AND u.id<>$2 AND EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND r.role IN ('promoter','affiliate'))
                  ORDER BY c.priority LIMIT 1`, [referralToken ? createHash('sha256').update(referralToken).digest('hex') : null, user]))[0];
            }
            const required = (await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND state='published' AND required=true ORDER BY position,id", [productId])).map(r => Number(r.id));
            const snapshot = { ...(manual&&price>0?{manual:true}:{}), title: p.title, kind: p.kind, price, listPrice: Number(p.price), accessDays: p.access_days, commissionBps: Number(p.commission_bps), attribution: 'first-touch-30-days-per-checkout; self-excluded', required, bundleCourses };
            let order: Row | undefined;
            if (price > 0) {
                if(manual && doit) throw new LearningError('Pilih satu cara pembayaran.');
                if(!available)throw new LearningError('Penyedia pembayaran tidak tersedia. Muat ulang halaman untuk melihat pilihan aktif.');
                if(manual||input.preventDuplicate===true){
                  const [pending]=await q.query(`SELECT lp.payload FROM learning_purchases lp JOIN commerce_orders o ON o.id=lp.order_id
                    WHERE lp.user_id=$1 AND lp.product_id=$2 AND o.state='issued'
                    AND (lp.snapshot->>'manual'='true' OR $3::boolean)
                    AND COALESCE((SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id),0)<o.total
                    AND NOT EXISTS(SELECT 1 FROM commerce_ledger WHERE order_id=o.id AND kind='refund')
                    ORDER BY lp.id DESC LIMIT 1`,[user,productId,manual]);
                  if(pending)throw new LearningError('Masih ada pesanan untuk produk ini. Buka Pembelian saya sebelum memesan lagi.');
                }
                // lockUser serializes a second checkout even after a browser reload.
                const [recent]=await q.query(`SELECT lp.* FROM learning_purchases lp
                    JOIN commerce_orders o ON o.id=lp.order_id
                    WHERE lp.user_id=$1 AND lp.product_id=$2 AND lp.payload=$3
                    AND o.state='issued' AND o.total=$4 AND lp.created_at>now()-interval '15 minutes'
                    AND COALESCE(to_jsonb(o)->'doit'->>'status','') NOT IN ('expired','paid')
                    AND NOT EXISTS(SELECT 1 FROM commerce_ledger l WHERE l.order_id=o.id)
                    ORDER BY lp.id DESC LIMIT 1`,[user,productId,payload,price]);
                if(recent)return {...await this.purchaseResult(q,recent),reused:true};
                const account = (await q.query('SELECT email FROM platform_users WHERE id=$1', [user]))[0];
                const number = 'KS-' + randomUUID().toUpperCase();
                order = (await q.query("INSERT INTO commerce_orders(number,lead_id,customer_name,customer_phone,customer_email,state,lines,total,create_key,create_payload,created_by) VALUES($1,NULL,$2,$3,$4,'issued',$5::text::jsonb,$6,$7,$8,$9) RETURNING *", [number, name, phone, account.email, JSON.stringify([{ name: String(p.title), unitPrice: price, quantity: 1 }]), price, (manual?'manual-learning:':'learning:') + user + ':' + key, payload, user]))[0];
                if (doit) await q.query('UPDATE commerce_orders SET doit=$1::text::jsonb WHERE id=$2', [JSON.stringify({mode:doit,status:'new'}), order.id]);
                await q.query('INSERT INTO commerce_audit(order_id,action,operation_key,payload,actor) VALUES($1,$2,$3,$4,$5)', [order.id, 'create', key, payload, user]);
            }
            const purchase = (await q.query('INSERT INTO learning_purchases(user_id,product_id,order_id,request_key,payload,snapshot,partner_user_id,referral_alias,coupon_code) VALUES($1,$2,$3,$4,$5,$6::text::jsonb,$7,$8,$9) RETURNING *', [user, productId, order?.id ?? null, key, payload, JSON.stringify(snapshot), ref?.user_id ?? null, ref?.alias ?? '', coupon || null]))[0];
            if (!price)
                await this.grant(q, purchase, 'free');
            await this.audit(q, user, 'checkout', purchase.id, { productId, orderId: order?.id ?? null });
            return this.purchaseResult(q, purchase);
        });
    }
    /** Called in the same transaction as CRM order creation. No invented customer account. */
    async attachServiceOrder(q: CommerceQuery, orderId: number, leadId: number, total: number) {
        const lead = (await q.query('SELECT * FROM public_interest_leads WHERE id=$1', [leadId]))[0];
        if (!lead?.product_key) return;
        const p = (await q.query("SELECT * FROM learning_products WHERE source_product_key=$1 AND state='published' FOR SHARE", [lead.product_key]))[0];
        if (!p) return;
        const partner = lead.source_partner_user_id && p.attribution_enabled ? (await q.query("SELECT id FROM platform_users WHERE id=$1 AND active=true AND EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=platform_users.id AND r.role IN ('promoter','affiliate')) AND lower(email)<>lower($2)", [lead.source_partner_user_id, lead.email || '']))[0] : null;
        const buyer = lead.email ? (await q.query('SELECT id FROM platform_users WHERE lower(email)=lower($1) AND active=true', [lead.email]))[0] : null;
        const snapshot = { title: p.title, kind: 'service', price: total, listPrice: total, commissionBps: Number(p.commission_bps), accessDays: null, required: [], productKey: lead.product_key, leadId };
        await q.query('INSERT INTO learning_purchases(user_id,product_id,order_id,request_key,payload,snapshot,partner_user_id,referral_alias) VALUES($8,$1,$2,$3,$4,$5::text::jsonb,$6,$7) ON CONFLICT(order_id) DO NOTHING', [p.id, orderId, 'service:' + orderId, JSON.stringify({ leadId, orderId }), JSON.stringify(snapshot), partner?.id ?? null, partner ? lead.source_referral_alias || '' : '', buyer?.id ?? null]);
    }
    private async purchaseResult(q: CommerceQuery, p: Row) { if (p.order_id) {
        const row = (await q.query('SELECT id,number,total,state FROM commerce_orders WHERE id=$1', [p.order_id]))[0];
        return { ...row, id: Number(row.id), purchaseId: Number(p.id), free: false };
    } return { id: null, purchaseId: Number(p.id), total: 0, free: true }; }
    private async grant(q: CommerceQuery, p: Row, source = 'payment') {
        const snap = p.snapshot as Row;
        const targets = snap.kind === 'bundle' ? snap.bundleCourses as {productId:number; required:number[]}[] : [{productId:Number(p.product_id), required:snap.required as number[]}];
        if (!Array.isArray(targets) || !targets.length) throw new LearningError('Snapshot akses paket tidak valid.');
        for (const target of targets) {
        const existing = await q.query('SELECT id FROM learning_grants WHERE purchase_id=$1 AND product_id=$2', [p.id, target.productId]);
        if (existing.length)
            continue;
        const previous = (await q.query("SELECT * FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now()) ORDER BY expires_at DESC NULLS FIRST LIMIT 1", [p.user_id, target.productId]))[0];
        const now = new Date();
        const start = previous?.started_at ?? now.toISOString();
        const base = previous?.expires_at ? Math.max(new Date(String(previous.expires_at)).getTime(), now.getTime()) : now.getTime();
        const expires = previous && previous.expires_at === null ? null : snap.accessDays ? new Date(base + Number(snap.accessDays) * 86400000).toISOString() : null;
        await q.query('INSERT INTO learning_grants(user_id,product_id,purchase_id,source,started_at,expires_at,required_lessons,duration_days) VALUES($1,$2,$3,$4,$5,$6,$7::text::jsonb,$8)', [p.user_id, target.productId, p.id, source, start, expires, JSON.stringify(target.required ?? []), snap.accessDays ?? null]);
        }
        await q.query("INSERT INTO learning_notifications(event_key,user_id,message) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", ['grant:' + p.id, p.user_id, 'Akses tersedia: ' + String(snap.title)]);
    }
    private async rebalanceGrants(q: CommerceQuery, user: string, productId: number) {
        const grants = await q.query("SELECT * FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' ORDER BY created_at,id FOR UPDATE", [user, productId]);
        let end: number | null | undefined;
        for (const g of grants) {
            const at = new Date(String(g.created_at)).getTime();
            const expiry = end === null || g.duration_days === null ? null : Math.max(at, end ?? at) + Number(g.duration_days) * 86400000;
            await q.query('UPDATE learning_grants SET expires_at=$1 WHERE id=$2', [expiry === null ? null : new Date(expiry).toISOString(), g.id]);
            end = expiry;
        }
    }
    private async lockCommissionOrders(q: CommerceQuery, user: string) {
        await q.query('SELECT o.id FROM commerce_orders o WHERE EXISTS(SELECT 1 FROM learning_purchases p JOIN affiliate_entries e ON e.purchase_id=p.id WHERE p.order_id=o.id AND e.user_id=$1) ORDER BY o.id FOR UPDATE', [user]);
    }
    private async assertPayable(q: CommerceQuery, user: string, payoutId?: number) {
        const invalid = await q.query(`SELECT e.id FROM affiliate_entries e JOIN learning_purchases p ON p.id=e.purchase_id JOIN commerce_orders o ON o.id=p.order_id WHERE e.user_id=$1 AND ((e.state='available' AND $2::bigint IS NULL) OR e.payout_id=$2) AND (o.state<>'issued' OR (SELECT COALESCE(sum(amount),0) FROM commerce_ledger WHERE order_id=o.id)<>o.total OR EXISTS(SELECT 1 FROM learning_jobs j WHERE j.order_id=o.id)) LIMIT 1`, [user, payoutId ?? null]);
        if (invalid.length)
            throw new LearningError('Pembayaran komisi berubah atau masih perlu rekonsiliasi. Periksa sebelum pencairan.');
    }
    async reconcile(orderId: number) {
        return this.db.transaction(async (q) => {
            // Lock order then buyer. Receipt and refund serialize on the existing order lock.
            const order = (await q.query('SELECT * FROM commerce_orders WHERE id=$1 FOR UPDATE', [positive(orderId)]))[0];
            if (!order)
                return;
            const p = (await q.query('SELECT * FROM learning_purchases WHERE order_id=$1', [orderId]))[0];
            if (!p)
                return;
            await q.query('SELECT id FROM platform_users WHERE id=$1 OR id=$2 ORDER BY id FOR UPDATE', [p.user_id, p.partner_user_id ?? p.user_id]);
            const ledger = await q.query('SELECT * FROM commerce_ledger WHERE order_id=$1 ORDER BY id', [orderId]);
            const balance = ledger.reduce((a, e) => a + Number(e.amount), 0);
            const paid = balance === Number(order.total) && order.state === 'issued';
            const grants = await q.query('SELECT * FROM learning_grants WHERE purchase_id=$1', [p.id]);
            const grant = grants[0];
            if (paid && (p.snapshot as Row).kind !== 'service' && (!grant || ((p.snapshot as Row).kind === 'bundle' && grants.every(g=>g.status==='active'))))
                await this.grant(q, p);
            if (!paid && grant) {
                await q.query("UPDATE learning_grants SET status='suspended',reason='Pembayaran berkurang; perlu peninjauan admin' WHERE purchase_id=$1 AND status='active'", [p.id]);
                for (const affected of grants) {
                await q.query("UPDATE learning_certificates SET revoked_at=COALESCE(revoked_at,now()),reason='Perubahan pembayaran; perlu peninjauan' WHERE user_id=$1 AND product_id=$2", [p.user_id, affected.product_id]);
                await this.rebalanceGrants(q, String(p.user_id), Number(affected.product_id));
                }
            }
            const snap = p.snapshot as Row, commission = Number(BigInt(String(snap.price)) * BigInt(String(snap.commissionBps)) / BigInt(10000));
            if (p.partner_user_id && commission > 0) {
                // Lock partner before changing any available balance. Payout takes the same lock.
                // Buyer and partner already locked in UUID order above.
                if (paid)
                    await q.query("INSERT INTO affiliate_entries(user_id,purchase_id,amount,event_key) VALUES($1,$2,$3,$4) ON CONFLICT DO NOTHING", [p.partner_user_id, p.id, commission, 'commission:' + p.id]);
                const original = (await q.query("SELECT * FROM affiliate_entries WHERE event_key=$1", ['commission:' + p.id]))[0];
                if (!paid && original) {
                    await q.query("INSERT INTO affiliate_entries(user_id,purchase_id,amount,state,event_key,reverses_id,reason) VALUES($1,$2,$3,'reversed',$4,$5,'Pembayaran dikurangi; penyelesaian manual bila sudah dibayar') ON CONFLICT DO NOTHING", [p.partner_user_id, p.id, -Number(original.amount), 'reversal:' + p.id, original.id]);
                    if (['pending', 'approved', 'available'].includes(String(original.state)))
                        await q.query("UPDATE affiliate_entries SET state='reversed' WHERE id=$1", [original.id]);
                }
            }
            await q.query('DELETE FROM learning_jobs WHERE order_id=$1', [orderId]);
        });
    }
    async processPending(limit = 20) { const rows = await this.db.query('SELECT order_id FROM learning_jobs ORDER BY updated_at LIMIT $1', [limit]); for (const row of rows) {
        try {
            await this.reconcile(Number(row.order_id));
        }
        catch {
            await this.db.query("UPDATE learning_jobs SET attempts=attempts+1,last_error='Rekonsiliasi gagal; periksa akun/database' WHERE order_id=$1", [row.order_id]);
        }
    } return rows.length; }
    async manualGrant(user: string, productId: number, reason: string, actor: string) { text(reason, 1000); return this.db.transaction(async (q) => { await this.lockUser(q, user);
 if((await q.query("SELECT id FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now()) LIMIT 1",[user,positive(productId)])).length)throw new LearningError('Akses masih aktif. Periksa daftar akses.');
 const p = (await q.query('SELECT * FROM learning_products WHERE id=$1', [positive(productId)]))[0]; if (!p)
        throw new LearningError('Produk tidak ditemukan.'); if (p.source_product_key && !isWorkshop(p.source_product_key)) throw new LearningError('Layanan tes dikelola melalui CRM dan pesanan, bukan hak akses kelas.'); const required = (await q.query("SELECT id FROM learning_lessons WHERE product_id=$1 AND required=true AND state='published'", [productId])).map(r => Number(r.id));
        if (isWorkshop(p.source_product_key) && (p.state !== 'published' || !required.length))
            throw new LearningError('Terbitkan workshop dan materi wajib sebelum memberikan akses.');
        const row = (await q.query('INSERT INTO learning_grants(user_id,product_id,source,reason,expires_at,required_lessons,duration_days) VALUES($1,$2,$3,$4,CASE WHEN $5::int IS NULL THEN NULL ELSE now()+$5::int*interval \'1 day\' END,$6::text::jsonb,$5) RETURNING id', [user, productId, 'admin', reason, p.access_days, JSON.stringify(required)]))[0]; await this.audit(q, actor, 'grant.manual', row.id, { reason, user }); return row; }); }
    async syllabus(user: string, productId: number) { return this.syllabusQuery(this.db,user,productId); }
    private async syllabusQuery(q: CommerceQuery,user: string, productId: number) { return q.query(`SELECT l.id,l.product_id,l.module,l.title,l.kind,l.position,l.unlock_days,l.required,l.preview FROM learning_lessons l JOIN learning_products p ON p.id=l.product_id WHERE l.product_id=$1 AND COALESCE(trim(l.body),'') !~* '^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )' AND p.state<>'draft' AND (EXISTS(SELECT 1 FROM learning_grants a WHERE a.product_id=l.product_id AND a.user_id=$2 AND a.status='active' AND (a.expires_at IS NULL OR a.expires_at>now())) OR (p.state='published' AND l.preview=true)) AND (l.state='published' OR (l.state='archived' AND EXISTS(SELECT 1 FROM learning_grants g WHERE g.product_id=l.product_id AND g.user_id=$2 AND g.status='active' AND (g.expires_at IS NULL OR g.expires_at>now()) AND g.required_lessons @> to_jsonb(l.id)))) ORDER BY l.position,l.id`, [positive(productId), user]); }
    private async accessible(q: CommerceQuery, user: string, lessonId: number) {
        const l = (await q.query("SELECT l.*,p.state AS product_state FROM learning_lessons l JOIN learning_products p ON p.id=l.product_id WHERE l.id=$1 AND l.state IN ('published','archived') AND p.state<>'draft'", [positive(lessonId)]))[0];
        if (!l)
            throw new LearningError('Materi tidak ditemukan.');
        const g = (await q.query("SELECT * FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now()) ORDER BY started_at LIMIT 1", [user, l.product_id]))[0];
        if (l.state === 'archived' && (!g || !(g.required_lessons as number[]).includes(Number(l.id)))) throw new LearningError('Materi telah diarsipkan.');
        if (!g && (!l.preview || l.product_state !== 'published'))
            throw new LearningError('Akses kelas belum aktif atau sudah berakhir.');
        if (!l.preview && g && learningAccess(g, Number(l.unlock_days)).locked)
            throw new LearningError('Materi masih terkunci.');
        if (/^(Video sementara untuk uji tampilan|Materi latihan sementara untuk )/i.test(String(l.body??'').trim())) {
            throw new LearningError('Materi ini sedang disiapkan. Pilih materi lain atau hubungi pengelola.');
        }
        delete l.product_state;
        return { l, g };
    }
    private async readMaterial(q: CommerceQuery,user: string, lessonId: number) { const { l, g } = await this.accessible(q, user, lessonId); if (g)
        await q.query('UPDATE learning_grants SET last_lesson_id=$1 WHERE user_id=$2 AND product_id=$3 AND status=$4', [lessonId, user, l.product_id, 'active']);
        const {academy_exam: exam,...material}=l;
        if(Array.isArray(exam))return {...material,questions:exam.map(({question,options})=>({question,options}))} as Row;
        return material as Row; }
    async material(user: string, lessonId: number) { return this.db.transaction(q=>this.readMaterial(q,user,lessonId)); }
    async hasProductAccess(user: string, productId: number) {
        const [row]=await this.db.query("SELECT EXISTS(SELECT 1 FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now())) AS active",[user,positive(productId)]);
        return row.active===true;
    }
    async classroom(user: string, productId: number, requestedLesson?: number) {
        positive(productId);if(requestedLesson!==undefined)positive(requestedLesson);
        return this.db.transaction(async q=>{
            const grants=await q.query('SELECT g.*,p.slug,p.title,p.kind,p.source_product_key,p.cover_url,p.access_heading,p.access_instructions FROM learning_grants g JOIN learning_products p ON p.id=g.product_id WHERE g.user_id=$1 AND g.product_id=$2 ORDER BY g.id DESC',[user,productId]);
            const grant=groupLearningGrants(grants)[0]??null;
            if(!grant||!learningAccess(grant).active)return {grant,lessons:[],progress:[],material:null,materialError:''};

            const lessons=await this.syllabusQuery(q,user,productId);
            const progress=await q.query('SELECT pr.lesson_id,l.product_id FROM learning_progress pr JOIN learning_lessons l ON l.id=pr.lesson_id WHERE pr.user_id=$1 AND l.product_id=$2',[user,productId]);
            const allowed=(l:Row)=>l.preview===true||!learningAccess(grant,Number(l.unlock_days)).locked;
            const requested=requestedLesson?lessons.find(l=>Number(l.id)===requestedLesson):null;
            if(requestedLesson&&!requested)return {grant,lessons,progress,material:null,materialError:'Materi pada tautan ini tidak ditemukan di kelas Anda. Pilih materi lain.'};
            const chosen=requested??lessons.find(l=>Number(l.id)===Number(grant.last_lesson_id)&&allowed(l))??lessons.find(allowed);
            if(chosen&&!allowed(chosen))return {grant,lessons,progress,material:null,materialError:'Materi masih terkunci. Pilih materi yang sudah tersedia.'};
            const material=chosen?await this.readMaterial(q,user,Number(chosen.id)):null;
            return {grant,lessons,progress,material,materialError:''};
        });
    }
    async complete(user: string, lessonId: number, answers?: unknown) { return this.db.transaction(async (q) => { const { g,l } = await this.accessible(q, user, lessonId); if (!g)
        throw new LearningError('Daftar kelas sebelum menyimpan progres.');
        const exam=l.academy_exam;
        let score:number|undefined;
        if(exam!=null){
            if(!Array.isArray(exam)||exam.length!==3||!Array.isArray(answers)||answers.length!==3||
                !answers.every(n=>Number.isInteger(n)&&n>=0&&n<3))throw new LearningError('Jawab semua soal sebelum mengirim.');
            score=exam.filter((item,i)=>item.answer===answers[i]).length;
            if(score<2)throw new LearningError('Skor '+score+'/3. Baca kembali latihan, lalu coba lagi. Minimal 2 jawaban tepat.');
        }
        await q.query('INSERT INTO learning_progress(user_id,lesson_id) VALUES($1,$2) ON CONFLICT DO NOTHING', [user, lessonId]); return score===undefined?{saved:true}:{saved:true,score}; }); }
    async dashboard(user: string, section='all'): Promise<Record<string,Row[]>> {
        const fields:Record<string,string[]>={overview:['grants','progress','purchases','summary'],classes:['grants','progress'],orders:['purchases','grants'],certificates:['certificates'],support:['notifications','tickets'],all:['grants','progress','purchases','notifications','tickets','certificates']};
        if(!Object.hasOwn(fields,section))throw new LearningError('Bagian akun tidak valid.');
        return this.db.transaction(async q=>{const result:Record<string,Row[]>={};
            if(fields[section].includes('summary'))result.summary=await q.query(`SELECT
              (SELECT count(*) FROM learning_purchases WHERE user_id=$1) AS purchases,
              (SELECT count(DISTINCT product_id) FROM learning_grants WHERE user_id=$1) AS products,
              (SELECT count(DISTINCT product_id) FROM learning_grants WHERE user_id=$1 AND status='active' AND (expires_at IS NULL OR expires_at>now())) AS active,
              (SELECT count(*) FROM learning_purchases p JOIN commerce_orders o ON o.id=p.order_id WHERE p.user_id=$1 AND o.state<>'cancelled' AND o.total>0 AND COALESCE((SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id),0)<o.total AND NOT EXISTS(SELECT 1 FROM commerce_ledger WHERE order_id=o.id AND kind='refund')) AS unpaid`,[user]);
            if(fields[section].includes('grants'))result.grants=await q.query('SELECT g.*,p.slug,p.title,p.kind,p.source_product_key,p.cover_url FROM learning_grants g JOIN learning_products p ON p.id=g.product_id WHERE g.user_id=$1 ORDER BY g.id DESC LIMIT 200', [user]);
            if(fields[section].includes('progress'))result.progress=await q.query('SELECT pr.*,l.product_id FROM learning_progress pr JOIN learning_lessons l ON l.id=pr.lesson_id WHERE user_id=$1', [user]);
            if(fields[section].includes('purchases'))result.purchases=await q.query('SELECT p.id,p.product_id,p.snapshot,p.created_at,CASE WHEN p.snapshot->>\'manual\'=\'true\' THEN EXISTS(SELECT 1 FROM learning_tickets t WHERE t.user_id=p.user_id AND t.state=\'open\' AND t.subject=\'Konfirmasi transfer \'||o.number) ELSE false END AS confirmation_pending,COALESCE((SELECT jsonb_agg(jsonb_build_object(\'product_id\',g.product_id,\'status\',g.status,\'expires_at\',g.expires_at)) FROM learning_grants g WHERE g.user_id=p.user_id AND g.purchase_id=p.id),\'[]\'::jsonb) AS order_grants,o.id AS order_id,o.number,o.total,o.state AS order_state,to_jsonb(o)->\'doit\' AS doit,CASE WHEN (to_jsonb(o)->>\'moota_expires_at\')::timestamptz <= now() THEN NULL ELSE to_jsonb(o)->>\'moota_payment_url\' END AS moota_payment_url,to_jsonb(o)->>\'moota_invoice_status\' AS moota_invoice_status,to_jsonb(o)->>\'moota_expires_at\' AS moota_expires_at,EXISTS(SELECT 1 FROM commerce_ledger refund WHERE refund.order_id=o.id AND refund.kind=\'refund\') AS has_refund,COALESCE((SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id),0) AS balance FROM learning_purchases p LEFT JOIN commerce_orders o ON o.id=p.order_id WHERE p.user_id=$1 ORDER BY p.id DESC LIMIT 100', [user]);
            if(fields[section].includes('notifications'))result.notifications=await q.query('SELECT message,created_at FROM learning_notifications WHERE user_id=$1 ORDER BY id DESC LIMIT 50', [user]);
            if(fields[section].includes('tickets'))result.tickets=await q.query('SELECT * FROM learning_tickets WHERE user_id=$1 ORDER BY id DESC LIMIT 50', [user]);
            if(fields[section].includes('certificates'))result.certificates=await q.query('SELECT * FROM learning_certificates WHERE user_id=$1', [user]);
            return result;
        });
    }
    async partnerBalance(user:string,q:CommerceQuery=this.db){
        const [r] = await q.query("SELECT COALESCE(sum(amount) FILTER(WHERE state='available'),0) AS available,COALESCE(sum(amount) FILTER(WHERE state='reversed' AND amount<0 AND reverses_id IN (SELECT id FROM affiliate_entries WHERE state IN ('paid','reserved'))),0) AS debt FROM affiliate_entries WHERE user_id=$1", [user]);
        return {available: Math.max(0, Number(r.available) + Number(r.debt)), debt: Number(r.debt)};
    }
    async partner(user: string) { return this.db.transaction(async q=>{ const [commissions, payouts] = [await q.query("SELECT e.id,e.purchase_id,e.amount,e.state,e.payout_id,e.reason,e.created_at,p.snapshot->>'title' AS product_title,o.number AS order_number FROM affiliate_entries e LEFT JOIN learning_purchases p ON p.id=e.purchase_id LEFT JOIN commerce_orders o ON o.id=p.order_id WHERE e.user_id=$1 ORDER BY e.id DESC LIMIT 200", [user]),
await q.query('SELECT * FROM affiliate_payouts WHERE user_id=$1 ORDER BY id DESC LIMIT 100', [user])]; const balance=await this.partnerBalance(user,q); return { commissions: commissions.map((r): Row & {
            amount: number;
        } => ({ ...r, amount: Number(r.amount) })), payouts, ...balance }; }); }
    async commissionCommand(entryId: number, state: string, reason: string, actor: string) { if (!['approved', 'available', 'rejected'].includes(state))
        throw new LearningError('Status komisi tidak valid.'); text(reason, 1000); return this.db.transaction(async (q) => { const e = (await q.query('SELECT * FROM affiliate_entries WHERE id=$1', [positive(entryId)]))[0]; if (!e)
        throw new LearningError('Komisi tidak ditemukan.'); await q.query('SELECT id FROM platform_users WHERE id=$1 FOR UPDATE', [e.user_id]); const fresh = (await q.query('SELECT * FROM affiliate_entries WHERE id=$1 FOR UPDATE', [entryId]))[0]; const allowed: Record<string, string[]> = { pending: ['approved', 'rejected'], approved: ['available', 'rejected'] }; if (!allowed[String(fresh.state)]?.includes(state))
        throw new LearningError('Urutan status komisi tidak valid.'); await q.query('UPDATE affiliate_entries SET state=$1,reason=$2 WHERE id=$3', [state, reason, entryId]); await this.audit(q, actor, 'commission.' + state, entryId, { reason }); }); }
    async requestPayout(user: string, input: Row) {
        const key = text(input.key, 100), details = text(input.details, 1000);
        const requested = input.entryIds;
        if (requested !== undefined && (!Array.isArray(requested) || !requested.length || requested.length > 200))
            throw new LearningError('Pilih komisi yang ingin dicairkan.');
        const entryIds = requested === undefined ? null : [...new Set((requested as unknown[]).map(id => positive(id)))].sort((a, b) => a - b);
        return this.db.transaction(async (q) => {
            await this.lockCommissionOrders(q, user);
            await this.lockUser(q, user);
            await this.assertPayable(q, user);
            const previous = (await q.query('SELECT * FROM affiliate_payouts WHERE user_id=$1 AND request_key=$2', [user, key]))[0];
            if (previous) {
                if (previous.details !== details || JSON.stringify(previous.requested_entry_ids) !== JSON.stringify(entryIds))
                    throw new LearningError('Kunci pencairan berbeda data.');
                return previous;
            }
            const entries = await q.query("SELECT * FROM affiliate_entries WHERE user_id=$1 AND state='available' FOR UPDATE", [user]);
            const debt = (await q.query("SELECT id FROM affiliate_entries WHERE user_id=$1 AND amount<0 AND reverses_id IN (SELECT id FROM affiliate_entries WHERE state IN ('paid','reserved'))", [user])).length;
            if (debt)
                throw new LearningError('Ada koreksi komisi yang perlu diselesaikan admin.');
            const selected = entryIds ? entries.filter(entry => entryIds.includes(Number(entry.id))) : entries;
            if (entryIds && (selected.length !== entryIds.length || selected.some(entry => Number(entry.amount) <= 0)))
                throw new LearningError('Sebagian komisi sudah tidak tersedia. Muat ulang saldo, lalu pilih kembali.');
            const amount = selected.reduce((a, e) => a + Number(e.amount), 0);
            if (amount <= 0)
                throw new LearningError('Saldo tersedia belum ada.');
            const payout = (await q.query('INSERT INTO affiliate_payouts(user_id,request_key,amount,details,requested_entry_ids) VALUES($1,$2,$3,$4,$5::jsonb) RETURNING *', [user, key, amount, details, entryIds ? JSON.stringify(entryIds) : null]))[0];
            await q.query("UPDATE affiliate_entries SET state='reserved',payout_id=$1 WHERE user_id=$2 AND state='available' AND ($3::bigint[] IS NULL OR id=ANY($3::bigint[]))", [payout.id, user, entryIds]);
            await this.audit(q, user, 'payout.request', payout.id);
            return payout;
        });
    }
    async payoutCommand(payoutId: number, state: string, reason: string, actor: string) { text(reason, 1000); if (!['approved', 'paid', 'rejected'].includes(state))
        throw new LearningError('Status pencairan tidak valid.'); return this.db.transaction(async (q) => { const row = (await q.query('SELECT * FROM affiliate_payouts WHERE id=$1', [positive(payoutId)]))[0]; if (!row)
        throw new LearningError('Pengajuan tidak ditemukan.'); await this.lockCommissionOrders(q, String(row.user_id)); if (state !== 'rejected')
        await this.assertPayable(q, String(row.user_id), payoutId); await q.query('SELECT id FROM platform_users WHERE id=$1 FOR UPDATE', [row.user_id]); const p = (await q.query('SELECT * FROM affiliate_payouts WHERE id=$1 FOR UPDATE', [payoutId]))[0]; if ((state === 'paid' && p.state !== 'approved') || (state === 'approved' && p.state !== 'requested') || (!['requested', 'approved'].includes(String(p.state))))
        throw new LearningError('Urutan pencairan tidak valid.'); const reversed = await q.query("SELECT id FROM affiliate_entries WHERE reverses_id IN (SELECT id FROM affiliate_entries WHERE payout_id=$1)", [payoutId]); if (state !== 'rejected' && reversed.length)
        throw new LearningError('Komisi dibalik; tolak pencairan untuk pemeriksaan.'); await q.query('UPDATE affiliate_payouts SET state=$1,reason=$2,reference=$3,actor=$4,updated_at=now() WHERE id=$5', [state, reason, state === 'paid' ? reason : '', actor, payoutId]); if (state === 'paid')
        await q.query("UPDATE affiliate_entries SET state='paid' WHERE payout_id=$1", [payoutId]); if (state === 'rejected')
        await q.query("UPDATE affiliate_entries SET state=CASE WHEN EXISTS(SELECT 1 FROM affiliate_entries rev WHERE rev.reverses_id=affiliate_entries.id) THEN 'reversed' ELSE 'available' END,payout_id=NULL WHERE payout_id=$1", [payoutId]); await this.audit(q, actor, 'payout.' + state, payoutId, { reason }); }); }
    async issueCertificate(user: string, productId: number, name: string, actor: string) { text(name); return this.db.transaction(async (q) => { await this.lockUser(q, user); const g = (await q.query("SELECT * FROM learning_grants WHERE user_id=$1 AND product_id=$2 AND status='active' AND (expires_at IS NULL OR expires_at>now()) ORDER BY id LIMIT 1", [user, positive(productId)]))[0]; if (!g)
        throw new LearningError('Akses aktif diperlukan.'); const required = g.required_lessons as number[]; const done = (await q.query('SELECT lesson_id FROM learning_progress WHERE user_id=$1', [user])).map(r => Number(r.lesson_id)); if (!required.length || required.some(id => !done.includes(id)))
        throw new LearningError('Materi wajib belum lengkap.'); const p = (await q.query('SELECT title FROM learning_products WHERE id=$1', [productId]))[0]; const cert = (await q.query('INSERT INTO learning_certificates(code,user_id,product_id,participant_name,program_name) VALUES($1,$2,$3,$4,$5) ON CONFLICT(user_id,product_id) DO UPDATE SET participant_name=learning_certificates.participant_name RETURNING *', ['KS-' + randomUUID(), user, productId, name, p.title]))[0]; await this.audit(q, actor, 'certificate.issue', cert.code); return cert; }); }
    async verifyCertificate(code: string) { return (await this.db.query('SELECT code,participant_name,program_name,issued_at,revoked_at FROM learning_certificates WHERE code=$1', [text(code, 100)]))[0] ?? null; }
    async revokeCertificate(code: string, reason: string, actor: string) { text(reason, 1000); await this.db.transaction(async (q) => { await q.query('UPDATE learning_certificates SET revoked_at=now(),reason=$1 WHERE code=$2', [reason, text(code, 100)]); await this.audit(q, actor, 'certificate.revoke', code, { reason }); }); }
    async lessonQuestions(user:string,product:number,lesson:number) {
        const prefix = `[Kelas ${positive(product)} / Materi ${positive(lesson)}] %`;
        return this.db.query("SELECT id,subject,message,reply,created_at FROM learning_tickets WHERE user_id=$1 AND subject LIKE $2 ORDER BY id DESC LIMIT 50",[user,prefix]);
    }
    async ticket(user: string, subject: string, message: string) { return (await this.db.query('INSERT INTO learning_tickets(user_id,subject,message) VALUES($1,$2,$3) RETURNING id', [user, text(subject), text(message, 5000)]))[0]; }
    async searchUsers(term:string){if(typeof term!=='string'||term.trim().length<2||term.length>254)throw new LearningError('Ketik 2–254 karakter email untuk mencari akun.');return this.db.query('SELECT id,email,active FROM platform_users WHERE email ILIKE $1 ORDER BY email LIMIT 50',['%'+term.trim()+'%']);}
    async readiness(){const rows=await this.db.query("SELECT name,to_regclass('public.'||name) AS relation FROM (VALUES ('learning_products'),('learning_lessons'),('learning_coupons'),('learning_purchases'),('learning_grants'),('learning_progress'),('learning_jobs'),('affiliate_payouts'),('affiliate_entries'),('learning_audit'),('learning_notifications'),('learning_certificates'),('learning_tickets'),('platform_referral_registrations'),('public_products'),('public_product_migrations')) AS expected(name)");const missing=rows.filter(r=>!r.relation).map(r=>String(r.name));const columns=await this.db.query("SELECT column_name FROM information_schema.columns WHERE table_name='learning_products' AND column_name IN ('source_product_key','price_note')");if(columns.length<2)missing.push('catalog_0_10');if(rows.some(r=>r.name==='public_product_migrations'&&r.relation)){const [marker]=await this.db.query("SELECT EXISTS(SELECT 1 FROM public_product_migrations WHERE revision='catalog-explicit-010') AS applied");if(!marker.applied)missing.push('catalog_explicit_010');}return {ready:missing.length===0,missing};}
    async adminData() { return this.db.transaction(async q=>{ const [products, lessons, grants, commissions, payouts, jobs, tickets, coupons, users, registrations] = [await q.query('SELECT * FROM learning_products ORDER BY id DESC LIMIT 200'),
await q.query('SELECT * FROM learning_lessons ORDER BY product_id,position,id'),
await q.query('SELECT g.*,u.email,p.title,(SELECT count(*) FROM learning_progress pr JOIN learning_lessons ll ON ll.id=pr.lesson_id WHERE pr.user_id=g.user_id AND ll.product_id=g.product_id) AS completed_count FROM learning_grants g JOIN platform_users u ON u.id=g.user_id JOIN learning_products p ON p.id=g.product_id ORDER BY g.id DESC LIMIT 200'),
await q.query('SELECT e.*,u.email FROM affiliate_entries e JOIN platform_users u ON u.id=e.user_id ORDER BY e.id DESC LIMIT 200'),
await q.query('SELECT * FROM affiliate_payouts ORDER BY id DESC LIMIT 100'),
await q.query('SELECT * FROM learning_jobs ORDER BY updated_at LIMIT 100'),
await q.query('SELECT * FROM learning_tickets ORDER BY id DESC LIMIT 100'),
await q.query('SELECT * FROM learning_coupons ORDER BY code'),
await q.query('SELECT id,email,active FROM platform_users ORDER BY created_at DESC LIMIT 300'),
await q.query('SELECT u.email AS participant_email,p.email AS partner_email,r.alias,r.created_at,r.attribution_expires_at FROM platform_referral_registrations r JOIN platform_users u ON u.id=r.user_id JOIN platform_users p ON p.id=r.partner_user_id ORDER BY r.created_at DESC LIMIT 200')]; const bundleItems = await q.query('SELECT bundle_id,course_id FROM learning_bundle_items ORDER BY bundle_id,course_id'); return { products, lessons, grants, commissions, payouts, jobs, tickets, coupons, users, registrations, bundleItems }; }); }
    async replyTicket(id: number, reply: string, actor: string) { text(reply, 5000); await this.db.transaction(async (q) => { await q.query("UPDATE learning_tickets SET reply=$1,state='closed' WHERE id=$2", [reply, positive(id)]); await this.audit(q, actor, 'ticket.reply', id); }); }
    async logDownload(user: string, id: number) { await this.audit(this.db, user, 'file.download', id); }
}
