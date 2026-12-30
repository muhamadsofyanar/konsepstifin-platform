import {studyCase} from '@/lib/study-guide';
import {publicCopy} from '@/lib/site-store';
import {syncedCart,clearOrderedItem} from '@/lib/member-cart';
import { checkoutOptions } from '@/lib/doit';
import { createDoitPayment } from '@/lib/doit-store';
import { familyTestPrice,featuredFamily } from '@/lib/family-test-price';
import { getManagedProducts } from '@/lib/product-store';
import { cookies } from 'next/headers';
import { getLearningService } from '@/lib/learning-store';
import { learningGuard, learningJson, learningFailure } from '@/lib/learning-http';
import { REFERRAL_COOKIE } from '@/lib/referral-service';
import { LearningError, positive } from '@/lib/learning-service';
import {transferAccount} from '@/lib/learning-transfer';
import { createMootaPaymentForOrder } from '@/lib/moota-store';
import { currentPublicCopy, formatRupiah, promoterInvestment } from '@/lib/catalog-presentation';
import { getActivePromotion, workshopOffer } from '@/lib/promotion-store';
import { getPublicIntegrationSettings } from '@/lib/integration-settings';
export const dynamic = 'force-dynamic';
export async function GET(request: Request) {
    try {
        const u = new URL(request.url), view = u.searchParams.get('view') ?? 'catalog';
        if (view === 'catalog') {
            const [products, promo] = await Promise.all([getLearningService().catalog(), getActivePromotion()]);
            const regularInvestment = promoterInvestment(products.filter(product => product.source_product_key).map(product => ({
                productKey: String(product.source_product_key), price: formatRupiah(Number(product.price)),
            })));
            return learningJson({ products: products.filter(product => product.source_product_key !== 'wst' || promo.workshopActive).map(row => {
            const product={...row,price_note:currentPublicCopy(String(row.price_note??'')),description:currentPublicCopy(String(row.description??''))} as typeof row;
                if (promo.familyActive && promo.settings.familySchemes.length &&
                    ['paketKeluarga', 'paketKeluargaPlus'].includes(String(product.source_product_key))) {
                    const schemes = promo.settings.familySchemes;
                    const priceOf = (scheme: typeof schemes[number]) => familyTestPrice(scheme, promo.settings.minimumPaidTestPrice);
                    const first = featuredFamily(schemes,promo.settings.minimumPaidTestPrice,product.source_product_key==='paketKeluargaPlus');
                    return { ...product, price: priceOf(first), compare_at_price: null,
                        price_note: 'Contoh paket · ' + first.label + ' (' + (first.paidTests + first.freeTests) + ' peserta) · Lihat pilihan paket',
                        description: product.source_product_key==='paketKeluargaPlus'?'Bandingkan kapasitas untuk keluarga besar. Pilihan tersedia untuk '+schemes.map(s=>s.paidTests+s.freeTests).join(', ')+' peserta.':'Pilih paket Family Test dan ajukan jadwal tes tatap muka bersama keluarga.' };
                }
                const offer = workshopOffer(promo, String(product.source_product_key ?? ''));
                if (offer) return { ...product, price: offer.price, compare_at_price: offer.compareAt };
                return product.source_product_key === 'paketPromotor' && regularInvestment.saving !== null
                    ? { ...product, compare_at_price: regularInvestment.individual }
                    : product;
            }) });
        }
        if (view === 'certificate')
            return learningJson({ certificate: await getLearningService().verifyCertificate(u.searchParams.get('code') ?? '') });
        const g = await learningGuard(request, false, view === 'admin' || view === 'setup' || view === 'users');
        if (g.response)
            return g.response;
        const user = g.principal!.userId;
        if (view === 'partner' && !g.principal!.roles.some(r => ['promoter', 'affiliate'].includes(r)))
            return learningJson({ message: 'Akses mitra diperlukan.' }, 403);
        const s = getLearningService();
        if (view === 'users')
            return learningJson({ users: await s.searchUsers(u.searchParams.get('q') ?? '') });
        if (view === 'setup')
            return learningJson(await s.readiness());
        if (view === 'admin') { const data=await s.adminData();const legacy=await getManagedProducts();return learningJson({...data,products:data.products.map(p=>({...p,...(p.source_product_key?{serviceDetails:legacy.find(l=>l.productKey===p.source_product_key)}:{})}))}); }
        if (view === 'lesson-questions')
            return learningJson({tickets: await s.lessonQuestions(user,positive(u.searchParams.get('product')),positive(u.searchParams.get('lesson')))});
        if (view === 'dashboard') {
            const dashboard = await s.dashboard(user, u.searchParams.get('section') ?? 'all');
            let whatsappContact = '';
            try { whatsappContact = (await getPublicIntegrationSettings()).starsender.businessNumber || ''; } catch { /* Contact CTA is optional and must not block account data. */ }
            if(u.searchParams.get('section')==='orders'&&dashboard.purchases){
                const options=await checkoutOptions().catch(()=>({doit:null,moota:false}));
                const bank=dashboard.purchases.some(p=>(p.snapshot as Record<string,unknown>)?.manual===true)?await transferAccount():null;
                for(const p of dashboard.purchases){
                    if((p.snapshot as Record<string,unknown>)?.manual===true){
                        p.retry_disabled=true;
                        if(p.order_state==='issued'&&!p.has_refund&&Number(p.total)>Number(p.balance))p.transfer=bank;
                        continue;
                    }
                    const gateway=p.doit as Record<string,unknown>|null;
                    p.retry_disabled=gateway?(!options.doit||gateway.mode!==options.doit):!options.moota;
                }
            }
            return learningJson({ ...dashboard, whatsappContact });
        }
        if (view === 'partner')
            return learningJson(await s.partner(user));
        if(view==='classroom') {
            const d=await s.classroom(user,positive(u.searchParams.get('id')),u.searchParams.has('lesson')?positive(u.searchParams.get('lesson')):undefined);
            const material=d.material?(({file_path,...safe})=>({...safe,hasFile:Boolean(file_path),...(typeof file_path==='string'&&/\.mp4$/i.test(file_path)?{isMp4:true}:{}),isPdf:typeof file_path==='string'&&/\.pdf$/i.test(file_path)}))(d.material):null;
            const exercise=d.material&&d.grant?.kind==='course'?await publicCopy(String(positive(u.searchParams.get('id')))):null;
            return learningJson({...d,material,...(material && d.grant ? {study:studyCase(d.grant.slug)} : {}),...(exercise?.goal?{exercise:{goal:exercise.goal,work:exercise.work,check:exercise.check}}:{})});
        }
        if (view === 'syllabus')
            return learningJson({ lessons: await s.syllabus(user, positive(u.searchParams.get('id'))) });
        if (view === 'material') {
            const l = await s.material(user, positive(u.searchParams.get('id')));
            const { file_path, ...safe } = l;
            return learningJson({ material: { ...safe, hasFile: Boolean(file_path), ...(typeof file_path==='string'&&/\.mp4$/i.test(file_path)?{isMp4:true}:{}), isPdf: typeof file_path==='string'&&/\.pdf$/i.test(file_path) } });
        }
        throw new LearningError('Tampilan tidak dikenal.');
    }
    catch (e) {
        return learningFailure(e);
    }
}
const adminActions = new Set(['lesson.reorder','product.publish', 'product.save', 'product.delete', 'lesson.delete', 'lesson.save', 'coupon.save', 'grant', 'commission', 'payout', 'certificate.issue', 'certificate.revoke', 'ticket.reply', 'reconcile']);
export async function POST(request: Request) {
    try {
        if (Number(request.headers.get('content-length') ?? 0) > 120000)
            return learningJson({ message: 'Data terlalu besar.' }, 413);
        const raw = await request.text();
        if (raw.length > 120000)
            return learningJson({ message: 'Data terlalu besar.' }, 413);
        const input = JSON.parse(raw);
        if (!input || typeof input !== 'object' || Array.isArray(input))
            throw new LearningError('Data tidak valid.');
        const g = await learningGuard(request, true, adminActions.has(input.action));
        if (g.response)
            return g.response;
        const user = g.principal!.userId, s = getLearningService();
        if (input.action === 'payout.request' && !g.principal!.roles.some(r => ['promoter', 'affiliate'].includes(r)))
            return learningJson({ message: 'Akses mitra diperlukan.' }, 403);
        let result;
        switch (input.action) {
            case 'checkout': {
                if(input.cartOwner!==undefined&&(input.cartOwner!==user||!(await syncedCart(user)).ids.includes(Number(input.productId))))throw new LearningError('Keranjang berubah. Muat ulang sebelum melanjutkan.');
                const options=await checkoutOptions();
                const selected=input.gateway??options.primary;
                const mode=selected==='doit'?options.doit:null;
                const manual=selected==='manual'&&options.manual===true;
                if (!manual&&selected!=='moota'&&selected!=='doit')
                    throw new LearningError('Penyedia pembayaran tidak tersedia.');
                const purchase = await s.checkout(user, input, (await cookies()).get(REFERRAL_COOKIE)?.value ?? null, mode, manual || (selected==="doit"?!!mode:options.moota),manual);
                await clearOrderedItem(user,Number(input.productId)).catch(()=>undefined);
                if(!purchase.free && manual)result={...purchase,paymentSetupStatus:'manual'};
                else if (!purchase.free && purchase.id) {
                    try {
                        const payment = await (mode ? createDoitPayment : createMootaPaymentForOrder)(Number(purchase.id), user);
                        result = { ...purchase, paymentUrl: payment.invoice.paymentUrl, paymentExpiresAt: payment.invoice.expiresAt, paymentStatus: payment.order.paymentStatus, paymentSetupStatus: 'ready' };
                    } catch {
                        // The order is durable. The customer can retry from the purchases page without duplicating the order.
                        result = { ...purchase, paymentSetupStatus: 'needs_attention', paymentSetupMessage: 'Pesanan sudah dibuat, tetapi link pembayaran belum berhasil disiapkan. Buka Pembelian saya lalu pilih Coba buat link pembayaran lagi. Jangan transfer manual sebelum instruksi resmi tersedia.' };
                    }
                } else result = purchase;
                break;
            }
            case 'complete':
                result = await s.complete(user, positive(input.id), input.answers);
                break;
            case 'payout.request':
                result = await s.requestPayout(user, input);
                break;
            case 'ticket':
                result = await s.ticket(user, input.subject, input.message);
                break;
            case 'product.save':
                result = await s.saveProduct(input, user);
                break;
            case 'product.publish': result = await s.publishReadyProduct(positive(input.id), user); break;
            case 'product.delete': result = await s.removeProduct(positive(input.id), user); break;
            case 'lesson.delete': result = await s.removeLesson(positive(input.id), user); break;
            case 'lesson.reorder': result=await s.reorderLessons(user,positive(input.productId),input.before,input.after); break;
            case 'lesson.save':
                result = await s.saveLesson(input, user);
                break;
            case 'coupon.save':
                result = await s.saveCoupon(input, user);
                break;
            case 'grant':
                result = await s.manualGrant(input.userId, positive(input.productId), input.reason, user);
                break;
            case 'commission':
                result = await s.commissionCommand(positive(input.id), input.state, input.reason, user);
                break;
            case 'payout':
                result = await s.payoutCommand(positive(input.id), input.state, input.reason, user);
                break;
            case 'certificate.issue':
                result = await s.issueCertificate(input.userId, positive(input.productId), input.name, user);
                break;
            case 'certificate.revoke':
                result = await s.revokeCertificate(input.code, input.reason, user);
                break;
            case 'ticket.reply':
                result = await s.replyTicket(positive(input.id), input.reply, user);
                break;
            case 'reconcile':
                result = await s.processPending();
                break;
            default: throw new LearningError('Tindakan tidak dikenal.');
        }
        return learningJson({ result: result ?? { saved: true } });
    }
    catch (e) {
        return learningFailure(e);
    }
}
