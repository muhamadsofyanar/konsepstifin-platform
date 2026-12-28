import {after} from 'next/server';
import {canMeasureBooking,recordBooking} from '@/lib/priority-analytics';
import { familyTestPrice } from '@/lib/family-test-price';
import { getAccountPrincipal } from '@/lib/identity/server';
import { ACCOUNT_COOKIE } from '@/lib/identity/http';
import { getReferralService } from '@/lib/referral-store';
import { REFERRAL_COOKIE } from '@/lib/referral-service';
import { NextRequest, NextResponse } from 'next/server';
import { submitInterest } from '@/lib/interest-service';
import { createInterestLead } from '@/lib/interest-store';
import { getPromotersForRegion } from '@/lib/promoter-store';
import { checkRateLimit } from '@/lib/rate-limit';
import { getActivePromotion, workshopOffer, familyScheme } from '@/lib/promotion-store';
import { getPublicIntegrationSettings } from '@/lib/integration-settings';
import { queueWhatsAppMessage, stableNotificationKey } from '@/lib/notification-outbox';

import { publicInterestErrorResponse } from './error-response';

export async function POST(request: NextRequest) {
  let measure=false;
  function report(status:number){
    if(!measure)return;
    try{after(()=>recordBooking(status))}catch{/* Analytics must never interrupt booking. */}
  }
  try {
    const rate = checkRateLimit(request, 'public-interest', 8, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json({ error: 'Terlalu banyak percobaan. Silakan coba kembali nanti.' }, {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfter) },
      });
    }
    const body = await request.json() as Record<string, unknown>;
    if (String(body.website ?? '')) return NextResponse.json({ ok: true });
    const startedAt = Number(body.startedAt);
    if (!Number.isFinite(startedAt) || Date.now() - startedAt < 1_500) {
      return NextResponse.json({ error: 'Formulir dikirim terlalu cepat. Silakan coba kembali.' }, { status: 400 });
    }

    measure=body.allowMetrics===true&&canMeasureBooking(request.headers);
    let proposal: string|undefined;
    if(body.preferredDate||body.preferredTime){
      const date=String(body.preferredDate||''),time=String(body.preferredTime||'');
      if((date&&(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date<new Date(Date.now()+25200000).toISOString().slice(0,10)))||!['','Pagi','Siang','Sore'].includes(time))throw new Error('Pilih tanggal dan waktu yang valid.');
      proposal=[date,time].filter(Boolean).join(' ');
      body.notes=['Usulan tes: '+proposal,body.notes].filter(Boolean).join(' | ');
    }
    const names=body.familyNames;
    if(names!==undefined&&(!Array.isArray(names)||names.length>20||names.some(n=>typeof n!=='string'||n.length>30||!/^[- .’'\p{L}\p{M}]+$/u.test(n)||!n.trim())))throw new Error('Periksa nama peserta, maksimal 30 karakter per nama. Gunakan nama yang valid.');
    const promoKey = String(body.familyPromoKey ?? '').trim();
    if (promoKey) {
      const productKey = String(body.productKey ?? '').trim();
      if (!['paketKeluarga', 'paketKeluargaPlus'].includes(productKey)) throw new Error('Promo Family Test hanya berlaku untuk permintaan tes keluarga.');
      const promo = await getActivePromotion();
      if (!promo.familyActive) throw new Error('Promo Family Test tidak sedang aktif. Silakan muat ulang halaman atau hubungi tim.');
      const scheme = familyScheme(promo.settings, promoKey);
      if (!scheme) throw new Error('Skema promo tidak tersedia. Pilih skema yang aktif pada halaman layanan.');
      if(Array.isArray(names)&&names.length>scheme.paidTests+scheme.freeTests)throw new Error('Jumlah peserta tidak sesuai skema.');
      const packagePrice = familyTestPrice(scheme, promo.settings.minimumPaidTestPrice);
      const currentNotes = String(body.notes ?? '').replace(/PROMO PUSAT (?:FAMILY TEST|YEAR-END WORKSHOP):[^|]*/gi, '').trim().slice(0, 400);
      const verifiedPromoNote = `PROMO PUSAT FAMILY TEST: ${scheme.label}; ${scheme.paidTests} tes berbayar + ${scheme.freeTests} tes gratis; total ${scheme.paidTests + scheme.freeTests} peserta; harga paket Rp${packagePrice.toLocaleString('id-ID')}; periode ${promo.settings.startDate} s.d. ${promo.settings.endDate}. `;
      body.notes = [currentNotes, verifiedPromoNote].filter(Boolean).join(' | ').slice(0, 600);
    } else {
      const productKey = String(body.productKey ?? '').trim();
      if (['wsl1', 'wsl2', 'wst', 'idDanAlat', 'paketPromotor'].includes(productKey)) {
        const promo = await getActivePromotion();
        const offer = workshopOffer(promo, productKey);
        if (offer) {
          const { price } = offer;
          const note = `PROMO PUSAT YEAR-END WORKSHOP: ${productKey.toUpperCase()}; harga promo Rp${price.toLocaleString('id-ID')}; periode ${promo.settings.startDate} s.d. ${promo.settings.endDate}; jadwal dan rincian dikonfirmasi admin.`;
          body.notes = [String(body.notes ?? '').replace(/PROMO PUSAT (?:FAMILY TEST|YEAR-END WORKSHOP):[^|]*/gi, '').trim().slice(0, 400), note].filter(Boolean).join(' | ').slice(0, 600);
        }
      }
    }

    if(Array.isArray(names)&&names.length){
      if(!['paketKeluarga','paketKeluargaPlus'].includes(String(body.productKey))||body.familyConsent!==true)throw new Error('Perlu persetujuan untuk mencatat nama peserta keluarga.');
      const combined=['Peserta keluarga: '+names.map(n=>n.trim()).join(', '),String(body.notes||'')].filter(Boolean).join(' | ');
      if(combined.length>600)throw new Error('Nama dan catatan terlalu panjang. Perlu mempersingkat catatan.');
      body.notes=combined;
    }
    const principal = request.cookies.has(ACCOUNT_COOKIE) ? await getAccountPrincipal() : null;
    const owner=principal?.active&&principal.sessionValid?principal.userId:undefined;
    if(owner&&principal?.roles.includes('promoter')&&body.productKey==='idDanAlat')return NextResponse.json({error:'Gunakan bantuan promotor di menu Aktivitas saya.'},{status:409});
    const registeredSource = principal?.active && principal.sessionValid ? await getReferralService().resolveRegistered(principal.userId) : null;
    const referralSource = registeredSource ?? (request.cookies.get(REFERRAL_COOKIE)?.value ? await getReferralService().resolveToken(request.cookies.get(REFERRAL_COOKIE)?.value) : null);
    const result = await submitInterest(body, {
      referralSource,
      findPromoters: getPromotersForRegion,
      createLead: command=>createInterestLead({...command,requestOwner:owner,...(proposal&&command.interest.leadType==="test_service"?{proposal}:{})}),
    });
    const isTestLead = result.lead.leadType === 'test_service';
    // Queue onboarding instructions for promoter candidates. The notification worker
    // keeps this in awaiting_inbound until the candidate starts the WhatsApp chat.
    if (!isTestLead && 'phone' in result.lead && 'consentToContact' in result.lead && result.lead.phone && result.lead.consentToContact) {
      const candidateName = String(result.lead.name || 'Bapak/Ibu').trim().slice(0, 100) || 'Bapak/Ibu';
      const candidateService = String(result.lead.service || body.service || 'Paket Promotor').trim().slice(0, 120);
      try {
        await queueWhatsAppMessage({
          eventType: 'promoter_candidate_instructions',
          leadId: result.lead.id,
          phone: result.lead.phone,
          name: candidateName,
          message: `Assalamu’alaikum ${candidateName}. Kami sudah menerima pengajuan Anda untuk ${candidateService}. Nomor referensi Anda ${result.reference}. Balas pesan ini agar tim dapat membantu menjelaskan tahapan, persyaratan, biaya, dan jadwal. Tim akan mengonfirmasi status pendaftaran Anda setelah meninjau pengajuan.`,
          dedupeKey: stableNotificationKey('promoter-candidate-instructions', `${result.lead.id}:${result.lead.phone}`),
          createdBy: 'public-interest-form',
        });
      } catch (queueError) {
        // Do not turn a successfully saved lead into a failed form submission.
        console.error('Instruksi calon promotor gagal masuk antrean WhatsApp.', queueError instanceof Error ? queueError.message : 'Unknown error');
      }
    }
    let whatsappContact = '';
    try { whatsappContact = (await getPublicIntegrationSettings()).starsender.businessNumber || ''; } catch { /* A settings read must not turn a saved lead into a failed submission. */ }
    report(201);
    return NextResponse.json({
      ok: true,
      reference: result.reference,
      referralRecorded: 'sourcePartnerUserId' in result.lead && Boolean(result.lead.sourcePartnerUserId),
      referralAlias: 'sourceReferralAlias' in result.lead ? result.lead.sourceReferralAlias : '',
      status: result.status,
      match: isTestLead ? result.match : null,
      whatsappContact,
    }, { status: 201 });
  } catch (error) {
    const response=publicInterestErrorResponse(error);
    report(response.status);
    return response;
  }
}
