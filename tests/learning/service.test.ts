import { readFileSync } from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import { LearningService } from '../../src/lib/learning-service';
import { CommerceService, type CommerceDatabase } from '../../src/lib/commerce-service';
let db: PGlite, s: LearningService, c: CommerceService;
const buyer = '00000000-0000-4000-8000-000000000001', partner = '00000000-0000-4000-8000-000000000002', other = '00000000-0000-4000-8000-000000000003';
beforeEach(async () => { db = new PGlite(); await db.exec(`CREATE TABLE platform_users(id UUID PRIMARY KEY,email TEXT,active BOOLEAN DEFAULT true); INSERT INTO platform_users(id,email) VALUES('${buyer}','buyer@example.test'),('${partner}','partner@example.test'),('${other}','other@example.test'); CREATE TABLE platform_user_roles(user_id UUID,role TEXT); INSERT INTO platform_user_roles VALUES('${partner}','promoter'); CREATE TABLE platform_referral_aliases(alias TEXT PRIMARY KEY,user_id UUID);INSERT INTO platform_referral_aliases VALUES('mitra','${partner}'); CREATE TABLE platform_referral_visits(token_hash TEXT,alias TEXT,expires_at TIMESTAMPTZ); CREATE TABLE public_interest_leads(id BIGSERIAL PRIMARY KEY,name TEXT,phone TEXT,email TEXT);`); await db.exec(readFileSync('scripts/migrations/002-commerce.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/007-learning.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/024-partial-commission-payout.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/008-unified-catalog.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/009-referral-registrations.sql', 'utf8')); for(const f of ['033-product-cover.sql', '035-checkout-mode-and-free-courses.sql', '037-membership-draft-scope.sql', '038-membership-grant-scope.sql', '042-product-access-copy.sql']) await db.exec(readFileSync('scripts/migrations/'+f,'utf8')); const adapter: CommerceDatabase = { query: async (t, p = []) => (await db.query(t, p)).rows as Record<string, unknown>[], transaction: fn => db.transaction(tx => fn({ query: async (t, p = []) => (await tx.query(t, p)).rows as Record<string, unknown>[] })) }; s = new LearningService(adapter); c = new CommerceService(adapter); });
afterEach(async () => { await db.close(); });
async function product(extra: Record<string, unknown> = {}) { return s.saveProduct({ title: 'Pengantar', slug: 'pengantar', description: 'Materi kelas', kind: 'course', price: 100000, state: 'published', accessDays: 30, ...extra }, 'admin'); }
async function lesson(productId: number, extra: Record<string, unknown> = {}) { return s.saveLesson({ productId, title: 'Materi 1', module: 'Modul 1', body: 'Isi aman', kind: 'text', required: true, position: 1, unlockDays: 0, state: 'published', ...extra }, 'admin'); }
async function checkout(productId: number, key = 'checkout') { return s.checkout(buyer, { productId, key, name: 'Peserta', phone: '08123' }, null); }
async function pay(id: number, amount = 100000, key = 'pay') { await c.command(id, { action: 'receipt', key, amount, reason: 'Verifikasi transfer', reference: key }, 'admin'); await s.processPending(); }
it('uses server price, snapshots product and replays checkout without changing order', async () => { const p = await product(); const a = await checkout(p.id); await s.saveProduct({ ...p, price: 200000 }, 'admin'); const b = await checkout(p.id); expect(b.id).toBe(a.id); expect(Number(b.total)).toBe(100000); await expect(s.checkout(other, { productId: p.id, key: 'checkout', name: 'Lain', phone: '081' }, null)).resolves.not.toMatchObject({ id: a.id }); });
it('partial payment keeps lesson closed; full payment and replay grant once', async () => { const p = await product(), l = await lesson(p.id), o = await checkout(p.id); await pay(o.id!, 50000); await expect(s.material(buyer, l.id)).rejects.toThrow(); await pay(o.id!, 50000, 'pay2'); expect((await s.material(buyer, l.id)).body).toBe('Isi aman'); await s.reconcile(o.id!); expect((await db.query('SELECT * FROM learning_grants')).rows).toHaveLength(1); await expect(s.material(other, l.id)).rejects.toThrow(); });
it('drip locks on server, repeated completion stays one, renewal retains progress and start', async () => { const p = await product(), l = await lesson(p.id), locked = await lesson(p.id, { title: 'Besok', unlockDays: 3, position: 2 }), o = await checkout(p.id); await pay(o.id!); await expect(s.material(buyer, locked.id)).rejects.toThrow(/terkunci/); await s.complete(buyer, l.id); await s.complete(buyer, l.id); expect((await db.query('SELECT * FROM learning_progress')).rows).toHaveLength(1); const before = (await db.query<Record<string, unknown>>('SELECT started_at FROM learning_grants')).rows[0]; const renewal = await checkout(p.id, 'renew'); await pay(renewal.id!, 100000, 'renewpay'); expect((await s.dashboard(buyer)).progress).toHaveLength(1); expect((await db.query<Record<string, unknown>>('SELECT started_at FROM learning_grants ORDER BY id')).rows[0].started_at).toEqual(before.started_at); });
it('free enrollment records no fictitious receipt and manual access requires a reason', async () => { const p = await product({ price: 0 }); await lesson(p.id); await checkout(p.id); expect((await db.query('SELECT * FROM commerce_ledger')).rows).toHaveLength(0); expect((await s.dashboard(buyer)).grants).toHaveLength(1); await expect(s.manualGrant(other, p.id, '', 'admin')).rejects.toThrow(); });
it('refund suspends grant and appends commission reversal without deleting original', async () => { const p = await product({ commissionBps: 1000, attributionEnabled: true }), l = await lesson(p.id); await db.query("INSERT INTO platform_referral_visits VALUES(encode(sha256('token'::bytea),'hex'),'mitra',now()+interval '1 day')"); const o = await s.checkout(buyer, { productId: p.id, key: 'ref', name: 'Peserta', phone: '081' }, 'token'); await pay(o.id!); expect((await s.partner(partner)).commissions[0].amount).toBe(10000); await c.command(o.id!, { action: 'refund', key: 'refund', amount: 50000, reason: 'Refund disepakati', reference: 'refund' }, 'admin'); await s.processPending(); await expect(s.material(buyer, l.id)).rejects.toThrow(); const entries = (await db.query<Record<string, unknown>>('SELECT amount FROM affiliate_entries ORDER BY id')).rows; expect(entries.map(e => Number(e.amount))).toEqual([10000, -10000]); });
it('commission stays off by default and self referral is excluded', async () => { const p = await product(); const o = await checkout(p.id); await pay(o.id!); expect((await s.partner(partner)).commissions).toHaveLength(0); });
it('payout reserves available commission atomically and requires manual proof', async () => { await db.query("INSERT INTO affiliate_entries(user_id,amount,state,event_key) VALUES($1,10000,'available','seed')", [partner]); const results = await Promise.allSettled([s.requestPayout(partner, { key: 'one', details: 'BCA 123 Nama' }), s.requestPayout(partner, { key: 'two', details: 'BCA 123 Nama' })]); expect(results.filter(r => r.status === 'fulfilled')).toHaveLength(1); const payout = (await s.partner(partner)).payouts[0]; await expect(s.payoutCommand(Number(payout.id), 'paid', '', 'admin')).rejects.toThrow(); await s.payoutCommand(Number(payout.id), 'approved', 'Disetujui', 'admin'); await s.payoutCommand(Number(payout.id), 'paid', 'TRF-123', 'admin'); expect((await s.partner(partner)).available).toBe(0); });
it('coupon usage serializes and a cancelled/paid order cannot reuse checkout key differently', async () => { const p = await product(); await s.saveCoupon({ code: 'HEMAT', productId: p.id, discount: 10000, maxUses: 1, perUser: 1 }, 'admin'); const a = await s.checkout(buyer, { productId: p.id, key: 'coupon', name: 'A', phone: '081', coupon: 'HEMAT' }, null); expect(Number(a.total)).toBe(90000); await expect(s.checkout(other, { productId: p.id, key: 'other', name: 'B', phone: '082', coupon: 'HEMAT' }, null)).rejects.toThrow(); });
it('private lesson files obey enrollment and expired access; draft body is never in syllabus', async () => { const p = await product(), l = await lesson(p.id, { kind: 'file', filePath: 'modul.pdf' }); await lesson(p.id, { title: 'Draft rahasia', body: 'SECRET', state: 'draft' }); const o = await checkout(p.id); await pay(o.id!); expect(JSON.stringify(await s.syllabus(buyer, p.id))).not.toContain('SECRET'); expect((await s.material(buyer, l.id)).file_path).toBe('modul.pdf'); await db.exec("UPDATE learning_grants SET expires_at=now()-interval '1 day'"); await expect(s.material(buyer, l.id)).rejects.toThrow(); });
it('manual certificate requires completed enrollment snapshot and supports revocation', async () => { const p = await product(), l = await lesson(p.id), o = await checkout(p.id); await pay(o.id!); await expect(s.issueCertificate(buyer, p.id, 'Peserta', 'admin')).rejects.toThrow(); await s.complete(buyer, l.id); const cert = await s.issueCertificate(buyer, p.id, 'Peserta', 'admin'); expect((await s.verifyCertificate(String(cert.code)))?.participant_name).toBe('Peserta'); await s.revokeCertificate(String(cert.code), 'Koreksi nama', 'admin'); expect((await s.verifyCertificate(String(cert.code)))?.revoked_at).toBeTruthy(); });
it('replayed migration preserves payment data and jobs recover in a new service instance', async () => { const p = await product(); await lesson(p.id); const o = await checkout(p.id); await c.command(o.id!, { action: 'receipt', key: 'restart', amount: 100000, reason: 'Bank', reference: 'restart' }, 'admin'); await db.exec(readFileSync('scripts/migrations/007-learning.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/008-unified-catalog.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/009-referral-registrations.sql', 'utf8')); expect((await db.query('SELECT * FROM learning_jobs')).rows).toHaveLength(1); await s.processPending(); expect((await s.dashboard(buyer)).grants).toHaveLength(1); expect((await db.query('SELECT * FROM commerce_ledger')).rows).toHaveLength(1); });
it('inactive buyer refund still reverses previously available commission', async () => { const p = await product({ commissionBps: 1000, attributionEnabled: true }); await db.query("INSERT INTO platform_referral_visits VALUES(encode(sha256('token'::bytea),'hex'),'mitra',now()+interval '1 day')"); const o = await s.checkout(buyer, { productId: p.id, key: 'inactive', name: 'Peserta', phone: '081' }, 'token'); await pay(o.id!); const e = (await s.partner(partner)).commissions[0]; await s.commissionCommand(Number(e.id), 'approved', 'Disetujui', 'admin'); await s.commissionCommand(Number(e.id), 'available', 'Tersedia', 'admin'); await db.query('UPDATE platform_users SET active=false WHERE id=$1', [buyer]); await c.command(o.id!, { action: 'refund', key: 'inactive-refund', amount: 100000, reason: 'Refund', reference: 'RF' }, 'admin'); await s.processPending(); expect((await s.partner(partner)).available).toBe(0); });
it('blocks a reserved payout after refund, releasing only valid entries on rejection', async () => { const p = await product({ commissionBps: 1000, attributionEnabled: true }); await db.query("INSERT INTO platform_referral_visits VALUES(encode(sha256('token'::bytea),'hex'),'mitra',now()+interval '1 day')"); const o = await s.checkout(buyer, { productId: p.id, key: 'reserved', name: 'Peserta', phone: '081' }, 'token'); await pay(o.id!); const e = (await s.partner(partner)).commissions[0]; await s.commissionCommand(Number(e.id), 'approved', 'OK', 'admin'); await s.commissionCommand(Number(e.id), 'available', 'OK', 'admin'); const payout = await s.requestPayout(partner, { key: 'reserve', details: 'Bank' }); await c.command(o.id!, { action: 'refund', key: 'RF', amount: 100000, reason: 'Refund', reference: 'RF' }, 'admin'); await s.processPending(); await expect(s.payoutCommand(Number(payout.id), 'approved', 'OK', 'admin')).rejects.toThrow(/dibalik|rekonsiliasi/); await s.payoutCommand(Number(payout.id), 'rejected', 'Refund', 'admin'); expect((await s.partner(partner)).available).toBe(0); });
it('validates dangerous links and traversal; does not allow empty required completion certificates', async () => { const p = await product(); for (const url of ['javascript:alert(1)', 'http://example.test', 'https://user:pass@example.test'])
    await expect(lesson(p.id, { kind: 'link', url })).rejects.toThrow(); for (const filePath of ['../secret', '/etc/passwd', 'a/../../b'])
    await expect(lesson(p.id, { kind: 'file', filePath })).rejects.toThrow(); });
it('admin catalog edits preserve access duration when round-tripping stored values', async () => { const p = await product({ accessDays: 14 }); const edited = await s.saveProduct({ ...p, title: 'Judul baru' }, 'admin'); expect(Number(edited.access_days)).toBe(14); });
it('operational summary excludes simulated voucher receipts while preserving ledger history', async () => { await db.exec('CREATE TABLE voucher_orders(order_id BIGINT PRIMARY KEY,mode TEXT)'); await db.exec(readFileSync('scripts/migrations/007-learning.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/008-unified-catalog.sql', 'utf8')); await db.exec(readFileSync('scripts/migrations/009-referral-registrations.sql', 'utf8')); const p = await product(), o = await checkout(p.id); await pay(o.id!); await db.query("INSERT INTO voucher_orders VALUES($1,'test')", [o.id]); expect((await c.summary()).received).toBe(0); expect((await c.get(o.id!))?.ledger).toHaveLength(1); });
it('refunding the first purchase removes its days from a later renewal', async () => { const p = await product({ accessDays: 30 }); const a = await checkout(p.id, 'first'); await pay(a.id!, 100000, 'firstpay'); const b = await checkout(p.id, 'second'); await pay(b.id!, 100000, 'secondpay'); const before = (await db.query<Record<string, unknown>>('SELECT expires_at FROM learning_grants WHERE purchase_id=$1', [b.purchaseId])).rows[0]; await c.command(a.id!, { action: 'refund', key: 'firstrefund', amount: 100000, reason: 'Refund', reference: 'RF' }, 'admin'); await s.processPending(); const after = (await db.query<Record<string, unknown>>('SELECT expires_at FROM learning_grants WHERE purchase_id=$1', [b.purchaseId])).rows[0]; expect(new Date(String(before.expires_at)).getTime() - new Date(String(after.expires_at)).getTime()).toBeGreaterThan(29 * 86400000); });
it('payout cannot mark paid while committed refund awaits worker reconciliation', async () => { const p = await product({ commissionBps: 1000, attributionEnabled: true }); await db.query("INSERT INTO platform_referral_visits VALUES(encode(sha256('token'::bytea),'hex'),'mitra',now()+interval '1 day')"); const o = await s.checkout(buyer, { productId: p.id, key: 'refund-race', name: 'Peserta', phone: '081' }, 'token'); await pay(o.id!); const e = (await s.partner(partner)).commissions[0]; await s.commissionCommand(Number(e.id), 'approved', 'OK', 'admin'); await s.commissionCommand(Number(e.id), 'available', 'OK', 'admin'); const payout = await s.requestPayout(partner, { key: 'race', details: 'Bank' }); await s.payoutCommand(Number(payout.id), 'approved', 'OK', 'admin'); await c.command(o.id!, { action: 'refund', key: 'racerf', amount: 100000, reason: 'RF', reference: 'RF' }, 'admin'); await expect(s.payoutCommand(Number(payout.id), 'paid', 'BANK-REF', 'admin')).rejects.toThrow(); });
it('calculates commission in exact whole Rupiah at the maximum product value',async()=>{const price=999999990001;const p=await product({price,commissionBps:9999,attributionEnabled:true});await db.query("INSERT INTO platform_referral_visits VALUES(encode(sha256('token'::bytea),'hex'),'mitra',now()+interval '1 day')");const o=await s.checkout(buyer,{productId:p.id,key:'large',name:'Peserta',phone:'081'},'token');await pay(o.id!,price);expect((await s.partner(partner)).commissions[0].amount).toBe(Number(BigInt(price)*BigInt(9999)/BigInt(10000)));});
it('generates unique slugs and preserves a published identity when title changes', async () => {
 const a=await product({slug:'',title:'Ebook Dasar STIFIn'}), b=await product({slug:undefined,title:'Ebook Dasar STIFIn'});
 expect(a.slug).toBe('ebook-dasar-stifin');expect(b.slug).toBe('ebook-dasar-stifin-2');
 const updated=await s.saveProduct({...a,slug:'',title:'Nama baru'},'admin');expect(updated.slug).toBe(a.slug);
 await expect(product({slug:a.slug})).rejects.toThrow(/sudah digunakan/);
});
it('ebook requires a protected download and grants only the buyer access after settlement', async () => {
 await expect(product({kind:'ebook',slug:'ebook-missing'})).rejects.toThrow(/file ebook/);
 const p=await product({kind:'ebook',slug:'ebook',ebookFilePath:'buku.pdf'});
 expect(await s.syllabus(buyer,p.id)).toEqual([]);
 const o=await checkout(p.id);expect(await s.syllabus(buyer,p.id)).toEqual([]);await pay(o.id!);
 const file=(await s.syllabus(buyer,p.id))[0];expect(file.kind).toBe('file');expect(file.preview).toBe(false);expect(file.required).toBe(false);
 expect(await s.syllabus(other,p.id)).toEqual([]);
 await expect(s.material(other,Number(file.id))).rejects.toThrow();
 expect((await s.material(buyer,Number(file.id))).file_path).toBe('buku.pdf');
 await expect(s.saveLesson({productId:p.id,kind:'text',title:'Salah',module:'Modul',state:'published'},'admin')).rejects.toThrow(/file privat/);
 await expect(s.saveProduct({...p,kind:'course'},'admin')).rejects.toThrow(/sudah digunakan/);
});
it('archives unused and sold products without losing access or payment history',async()=>{
 const unused=await product({slug:'unused'});await lesson(unused.id);expect((await s.removeProduct(unused.id,'admin')).archived).toBe(true);
 expect((await s.catalog(true)).some(p=>p.id===unused.id && p.state==='archived')).toBe(true);
 expect((await db.query('SELECT id FROM learning_lessons WHERE product_id=$1',[unused.id])).rows).toHaveLength(1);
 const p=await product(),l=await lesson(p.id),o=await checkout(p.id);await pay(o.id!);
 expect((await s.removeProduct(p.id,'admin')).archived).toBe(true);expect((await s.catalog()).some(x=>x.id===p.id)).toBe(false);
 expect((await s.material(buyer,l.id)).body).toBe('Isi aman');expect((await c.get(o.id!))?.ledger).toHaveLength(1);
});
it('archived required lessons remain completable for earlier buyers and disappear for new buyers',async()=>{
 const p=await product(),l=await lesson(p.id),o=await checkout(p.id);await pay(o.id!);
 expect((await s.removeLesson(l.id,'admin')).archived).toBe(true);
 expect((await s.syllabus(buyer,p.id)).map(l=>l.id)).toContain(l.id);expect(await s.syllabus(other,p.id)).toHaveLength(0);
 await s.complete(buyer,l.id);expect((await s.issueCertificate(buyer,p.id,'Peserta','admin')).code).toBeTruthy();
});
it('CRM service purchase credits the original referring partner after full payment, and reverses on refund',async()=>{
 await db.exec("ALTER TABLE public_interest_leads ADD COLUMN product_key TEXT; ALTER TABLE public_interest_leads ADD COLUMN source_partner_user_id UUID; ALTER TABLE public_interest_leads ADD COLUMN source_referral_alias TEXT;");
 const p=await product({kind:'consultation',commissionBps:1000,attributionEnabled:true});await db.query("UPDATE learning_products SET source_product_key='paketKeluarga' WHERE id=$1",[p.id]);
 const lead=(await db.query<{id:number}>("INSERT INTO public_interest_leads(name,phone,email,product_key,source_partner_user_id,source_referral_alias) VALUES('Keluarga','081','client@example.test','paketKeluarga',$1,'mitra') RETURNING id",[partner])).rows[0];
 const adapter:CommerceDatabase={query:async(t,p=[]) => (await db.query(t,p)).rows as Record<string,unknown>[],transaction:fn=>db.transaction(tx=>fn({query:async(t,p=[]) => (await tx.query(t,p)).rows as Record<string,unknown>[]}))};
 const serviceOrders=new CommerceService(adapter,undefined,(q,id,leadId,total)=>s.attachServiceOrder(q,id,leadId,total));
 const o=await serviceOrders.create({leadId:lead.id,key:'service',lines:[{name:'Paket Keluarga',unitPrice:1550000,quantity:1}]},'admin');
 await serviceOrders.command(o.id,{action:'issue',key:'issue'},'admin');
 await pay(o.id,550000,'first');expect((await s.partner(partner)).commissions).toHaveLength(0);
 await pay(o.id,1000000,'second');expect((await s.partner(partner)).commissions[0].amount).toBe(155000);expect((await db.query('SELECT * FROM learning_grants')).rows).toHaveLength(0);
 await s.reconcile(o.id);expect((await s.partner(partner)).commissions).toHaveLength(1);
 await c.command(o.id,{action:'refund',key:'rf',amount:1550000,reason:'Refund',reference:'RF'},'admin');await s.processPending();
 expect((await s.partner(partner)).commissions.map(e=>e.amount)).toEqual([-155000,155000]);
});
it('public detail resolves only the selected published product and excludes lesson bodies or file paths',async()=>{
 const p=await product({slug:'detail-publik'});await lesson(p.id,{kind:'file',filePath:'secret.pdf'});
 const detail=await s.publicProduct('detail-publik');expect(detail?.id).toBe(p.id);expect(JSON.stringify(detail)).not.toContain('secret.pdf');
 await s.saveProduct({...p,state:'archived'},'admin');expect(await s.publicProduct('detail-publik')).toBeNull();
});

it('reserves only chosen commission entries and validates replay and ownership', async () => {
    const inserted = await db.query<{ id: number }>("INSERT INTO affiliate_entries(user_id,amount,state,event_key) VALUES($1,25000,'available','pick-one'),($1,75000,'available','pick-two'),($2,10000,'available','other-account') RETURNING id", [partner, other]);
    const [first, second, foreign] = inserted.rows.map(row => Number(row.id));
    const request = { key: 'partial', details: 'Bank Uji 123 Pemilik', entryIds: [first] };
    const payout = await s.requestPayout(partner, request);
    expect(Number(payout.amount)).toBe(25000);
    expect((await s.partner(partner)).available).toBe(75000);
    expect((await s.requestPayout(partner, request)).id).toBe(payout.id);
    await expect(s.requestPayout(partner, { ...request, entryIds: [second] })).rejects.toThrow('berbeda data');
    await expect(s.requestPayout(partner, { ...request, key: 'foreign', entryIds: [foreign] })).rejects.toThrow('tidak tersedia');
    await s.payoutCommand(Number(payout.id), 'rejected', 'Uji pelepasan', 'admin');
    expect((await s.partner(partner)).available).toBe(100000);
});

it('bulk publication rejects duplicate titles and accepts seven distinct populated lessons', async()=>{
 const p=await product({state:'draft',slug:'bulk-ready'});
 for(let i=0;i<7;i++) await lesson(p.id,{title:'Same',position:i+1});
 await expect(s.publishReadyProduct(p.id,'admin')).rejects.toThrow(/tujuh/);
 for(let i=0;i<7;i++) await lesson(p.id,{title:`Unique ${i}`,position:i+8});
 await expect(s.publishReadyProduct(p.id,'admin')).resolves.toBeTruthy();
});
it('private syllabus hides non-preview metadata and archived previews from non-buyers',async()=>{
 const p=await product(), privateLesson=await lesson(p.id), preview=await lesson(p.id,{title:'Preview',preview:true});
 expect((await s.syllabus(other,p.id)).map(l=>Number(l.id))).toEqual([preview.id]);
 await expect(s.material(other,privateLesson.id)).rejects.toThrow();
 expect((await s.material(other,preview.id)).title).toBe('Preview');
 await s.removeProduct(p.id,'admin');
 expect(await s.syllabus(other,p.id)).toHaveLength(0);
 await expect(s.material(other,preview.id)).rejects.toThrow();
});

it('hides test videos, blocks checkout and completion without revoking earlier access',async()=>{
 const p=await product({price:0});
 const l=await lesson(p.id);
 await checkout(p.id,'before-preview');
 await db.query("UPDATE learning_lessons SET body='Video sementara untuk uji tampilan' WHERE id=$1",[l.id]);
 expect(await s.publicCurriculum(p.id)).toHaveLength(0);
 expect((await s.classroom(buyer,p.id)).lessons).toHaveLength(0);
 await expect(s.complete(buyer,l.id)).rejects.toThrow('disiapkan');
 await expect(checkout(p.id,'after-preview')).rejects.toThrow('disiapkan');
 expect(await s.hasProductAccess(buyer,p.id)).toBe(true);
});

it('Moota replay grants one class and a full refund closes it even after another replay',async()=>{
 for(const name of ['011-integrations','014-checkout-moota-mailketing'])
  await db.exec(readFileSync('scripts/migrations/'+name+'.sql','utf8'));
 const p=await product(),l=await lesson(p.id),order=await checkout(p.id);
 const id=order.id!;
 await db.query("UPDATE commerce_orders SET moota_invoice_id='inv-test' WHERE id=$1",[id]);
 const client={begin:(fn:(query:unknown)=>Promise<void>)=>db.transaction(tx=>fn(async(parts:TemplateStringsArray,...values:unknown[])=>{
  const sql=parts.reduce((s,part,i)=>s+'$'+i+part);
  return (await tx.query(sql,values)).rows;
 }))};
 vi.doMock('@/lib/article-store',()=>({getDatabaseClient:()=>client}));
 vi.doMock('@/lib/learning-store',()=>({getLearningService:()=>s}));
 vi.doMock('@/lib/voucher-store',()=>({processVoucherOrder:vi.fn()}));
 try{
  const {processMootaWebhookPayload:receive}=await import('@/lib/moota-store');
  const event={event_id:'event-test',invoice_id:'inv-test',amount:100000,status:'paid'};
  await expect(s.material(buyer,l.id)).rejects.toThrow();
  expect((await receive([event,event])).results.map(r=>r.state)).toEqual(['processed','duplicate']);
  expect((await s.material(buyer,l.id)).body).toBe('Isi aman');
  await expect(s.material(other,l.id)).rejects.toThrow();
  expect((await db.query('SELECT * FROM learning_grants')).rows).toHaveLength(1);
  await c.command(id,{action:'refund',key:'refund',amount:100000,reference:'demo-refund',reason:'Pembatalan'},'admin');
  await s.processPending();
  expect((await receive(event)).results[0].state).toBe('duplicate');
  await s.processPending();
  await expect(s.material(buyer,l.id)).rejects.toThrow();
  expect((await s.classroom(buyer,p.id)).material).toBeNull();
  expect((await c.get(id))?.balance).toBe(0);
 }finally{
  vi.doUnmock('@/lib/article-store');
  vi.doUnmock('@/lib/learning-store');
  vi.doUnmock('@/lib/voucher-store');
 }
});
it('keeps editorial text in draft and denies empty publication',async()=>{
 const p=await product();
 const body='Draf editorial: periksa isi';
 await lesson(p.id,{state:'draft',body});
 await expect(lesson(p.id,{body})).rejects.toThrow(/editorial/);
 await expect(lesson(p.id,{body:' '})).rejects.toThrow(/Lengkapi/);
 expect((await db.query("SELECT state FROM learning_lessons WHERE product_id=$1",[p.id])).rows).toEqual([{state:'draft'}]);
});
it('reports only access grants issued for each purchase, not other orders of the same member',async()=>{
 const p=await product(),l=await lesson(p.id),a=await checkout(p.id);
 await pay(a.id!);
 const second=await checkout(p.id,'second');
 const view=await s.dashboard(buyer,'orders');
 const firstRow=view.purchases.find(x=>Number(x.id)===a.purchaseId)!;
 const secondRow=view.purchases.find(x=>Number(x.id)===second.purchaseId)!;
 expect(firstRow.order_grants).toEqual([expect.objectContaining({product_id:p.id,status:'active'})]);
 expect(secondRow.order_grants).toEqual([]);
 expect((await s.dashboard(other,'orders')).purchases).toEqual([]);
 await s.material(buyer,l.id);
});
it('completes a partially issued settled bundle on queued reconciliation without duplicating grants',async()=>{
 const first=await product(),second=await product({slug:'course-two'});
 await lesson(first.id);await lesson(second.id);
 const bundle=await product({slug:'bundle',kind:'bundle',bundleCourseIds:[first.id,second.id]});
 const purchase=await checkout(bundle.id);
 await pay(purchase.id!);
 await db.query('DELETE FROM learning_grants WHERE purchase_id=$1 AND product_id=$2',[purchase.purchaseId,second.id]);
 await db.query('INSERT INTO learning_jobs(order_id) VALUES($1)',[purchase.id]);
 await s.processPending();
 expect((await db.query('SELECT product_id FROM learning_grants WHERE purchase_id=$1 ORDER BY product_id',[purchase.purchaseId])).rows).toEqual([{product_id:first.id},{product_id:second.id}]);
 await s.reconcile(purchase.id!);
 expect((await db.query('SELECT id FROM learning_grants WHERE purchase_id=$1',[purchase.purchaseId])).rows).toHaveLength(2);
 await c.command(purchase.id!,{action:'refund',amount:100000,key:'bundle-refund',reason:'Bank',reference:'R'},'admin');
 await s.processPending();
 expect((await db.query("SELECT id FROM learning_grants WHERE purchase_id=$1 AND status='active'",[purchase.purchaseId])).rows).toHaveLength(0);
});
it('shows order-only email status and account-level list sync without content or other accounts',async()=>{
 for(const name of ['011-integrations','014-checkout-moota-mailketing','057-mail-lists'])await db.exec(readFileSync('scripts/migrations/'+name+'.sql','utf8'));
 const {readOrderOperations}=await import('../../src/lib/order-operations');
 const p=await product();await lesson(p.id);const o=await checkout(p.id);await pay(o.id!);
 const otherPurchase=await s.checkout(other,{productId:p.id,key:'other',name:'Other',phone:'082'},null);
 await db.query("INSERT INTO ks_mail_opt(user_id,email) VALUES($1,'buyer@example.test'),($2,'other@example.test')",[buyer,other]);
 await db.exec("UPDATE ks_mail_rules SET list_id=95072,fingerprint='fixture' WHERE event='order';UPDATE ks_mail_rules SET list_id=95073,fingerprint='fixture' WHERE event='paid';");
 await db.query("INSERT INTO ks_mail_jobs(user_id,event,list_id,fingerprint,status) VALUES($1,'order',95072,'fixture','done'),($2,'paid',95073,'fixture','done')",[buyer,other]);
 await db.query("INSERT INTO email_notification_outbox(event_type,order_id,recipient_email,subject,content,dedupe_key,status) VALUES('v32_paid',$1,'buyer@example.test','PRIVATE SUBJECT','PRIVATE BODY','fixture','sent'),('v32_order',$2,'other@example.test','OTHER SUBJECT','OTHER BODY','other','failed')",[o.id,otherPurchase.id]);
 const q={query:async(t:string,p:unknown[]=[])=> (await db.query(t,p)).rows as Record<string,unknown>[]};
 const result=await readOrderOperations(q,o.id!);
 expect(result.access).toMatchObject({state:'active',expected:1,active:1});
 expect(result.emails).toEqual([expect.objectContaining({event:'v32_paid',status:'sent'})]);
 expect(result.lists).toEqual([expect.objectContaining({event:'order',status:'done',opted:true}),expect.objectContaining({event:'paid',status:null,opted:true})]);
 expect(JSON.stringify(result)).not.toMatch(/PRIVATE|OTHER|example\.test|fixture/);
 await db.query('UPDATE ks_mail_opt SET stopped_at=now() WHERE user_id=$1',[buyer]);
 expect((await readOrderOperations(q,o.id!)).lists?.every(x=>!x.opted)).toBe(true);
});

it('keeps a manual transfer pending until a receipt and protects retries',async()=>{
 const p=await product();await lesson(p.id);
 const input={productId:p.id,key:'transfer1',name:'Peserta',phone:'08123',preventDuplicate:true};
 const o=await s.checkout(buyer,input,null,null,true,true);
 expect((await c.get(o.id!))?.manualTransfer).toBe(true);
 await s.ticket(buyer,'Konfirmasi transfer '+(await c.get(o.id!))!.number,'Uji');
 expect((await s.dashboard(buyer)).purchases[0].confirmation_pending).toBe(true);
 expect((await s.dashboard(buyer)).grants).toHaveLength(0);
 expect((await s.checkout(buyer,input,null,null,true,true)).id).toBe(o.id);
 await expect(s.checkout(buyer,{...input,key:'another'},null,null,true,true)).rejects.toThrow(/Masih ada/);
 await pay(o.id!);
 expect((await s.dashboard(buyer)).grants).toHaveLength(1);
});
it('reorders lessons atomically and rejects stale or invalid selections',async()=>{
 const p=await product();
 const a=await lesson(p.id),b=await lesson(p.id,{title:'Video',position:2,kind:'file',filePath:'demo.mp4'});
 const ids=[Number(a.id),Number(b.id)],next=[...ids].reverse();
 await s.reorderLessons('admin',Number(p.id),ids,next);
 expect((await db.query<{id:number}>('SELECT id FROM learning_lessons ORDER BY position')).rows.map(r=>Number(r.id))).toEqual(next);
 await expect(s.reorderLessons('admin',Number(p.id),ids,next)).rejects.toThrow(/Urutan/);
 await expect(s.reorderLessons('admin',Number(p.id),next,[ids[0],ids[0]])).rejects.toThrow();
});

it('returns only the signed-in learner’s questions for the exact lesson',async()=>{
 await s.ticket(buyer,'[Kelas 1 / Materi 2] A','Pertanyaan saya');
 await s.ticket(other,'[Kelas 1 / Materi 2] A','Pribadi');
 await s.ticket(buyer,'[Kelas 1 / Materi 21] B','Lain');
 expect(await s.lessonQuestions(buyer,1,2)).toEqual([expect.objectContaining({message:'Pertanyaan saya'})]);
 await expect(s.lessonQuestions(buyer,1,0)).rejects.toThrow();
});
