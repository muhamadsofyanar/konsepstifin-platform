'use client';

import {BookingSchedule,BookingReceipt,proposedSlot} from './components/booking-summary';
import { familyTestPrice } from '@/lib/family-test-price';
import { FormEvent, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { createPortal } from 'react-dom';
import type { LeadType } from '@/lib/interest-store';
import { type ProductKey } from './site-config';

const testServices = [
  { key: 'tesPersonal', label: 'Tes STIFIn Personal' },
  { key: 'tesPasangan', label: 'Tes STIFIn Pasangan' },
  { key: 'paketKeluarga', label: 'Paket Tes Keluarga' },
  { key: 'paketKeluargaPlus', label: 'Paket Tes Keluarga Plus' },
  { key: 'sekolahKomunitas', label: 'Sekolah & Komunitas' },
  { key: 'bantuanTes', label: 'Bantuan memilih layanan STIFIn' },
] as const;

const OFFICIAL_WHATSAPP_NUMBER = '6281333362649';

const promoterServices = [
  { key: 'previewPromotor', label: 'Preview Calon Promotor' },
  { key: 'wsl1', label: 'WSL 1' },
  { key: 'wsl2', label: 'WSL 2' },
  { key: 'wst', label: 'WST' },
  { key: 'idDanAlat', label: 'Informasi ID & Alat' },
  { key: 'paketPromotor', label: 'Paket Promotor' },
  { key: 'bantuanPromotor', label: 'Bantuan memahami tahapan promotor' },
] as const;

type AccountInfo = {
  userId?:string;
  contact?:{phone:string;city:string};
  email: string;
  displayName: string | null;
  roles: string[];
  promoterCode: string | null;
  accountType: 'admin' | 'branch_manager' | 'promoter' | 'affiliate' | 'instructor' | 'member';
  accountLabel: string;
  isBranchManager: boolean;
  registered: true;
};

type SubmissionResult = {
  error?: string;
  reference?: string;
  referralRecorded?: boolean;
  referralAlias?: string;
  status?: string;
  whatsappContact?: string;
  match?: {
    method?: string;
    promoter?: { code: string; name: string; branchCode: string; area: string; province: string } | null;
  } | null;
};

function inferredLeadType(linkKey: ProductKey): LeadType {
  return ['previewPromotor', 'wsl1', 'wsl2', 'wst', 'idDanAlat', 'paketPromotor'].includes(linkKey)
    ? 'promoter_candidate'
    : 'test_service';
}

function defaultProductKey(leadType: LeadType, linkKey: ProductKey, service: string) {
  const options = leadType === 'test_service' ? testServices : promoterServices;
  const matchingLabel = options.find((item) => item.label === service);
  const matchingKey = options.find((item) => item.key === linkKey);
  return matchingLabel?.key ?? matchingKey?.key ?? options[options.length - 1].key;
}

function campaignAttribution() {
  const params = new URLSearchParams(window.location.search);
  const value = (key: string) => (params.get(key) || '').trim().slice(0, 120);
  return {
    utmSource: value('utm_source'),
    utmMedium: value('utm_medium'),
    utmCampaign: value('utm_campaign'),
    utmContent: value('utm_content'),
    utmTerm: value('utm_term'),
    referrer: document.referrer.slice(0, 240),
  };
}

export default function PublicInterestAction({
  linkKey,
  label,
  service,
  leadType,
  className = '',
  trackLead = false,
  provinceCode = '',
  provinceName = '',
  regencyCode = '',
  regencyName = '',
  familyPromo,
  initialScheme,
  initialNotes,
  priceLabel,
}: {
  initialScheme?: string;
  initialNotes?: string;
  priceLabel?: string;
  linkKey: ProductKey;
  label: string;
  service: string;
  leadType?: LeadType;
  className?: string;
  checkoutUrl?: string;
  trackLead?: boolean;
  preserveCampaignParams?: boolean;
  requirePrecheckout?: boolean;
  captureLead?: boolean;
  navigateToCheckout?: (url: string) => void;
  provinceCode?: string;
  provinceName?: string;
  regencyCode?: string;
  regencyName?: string;
  familyPromo?: { minimumPaidTestPrice: number; schemes: Array<{ key: string; paidTests: number; freeTests: number; label: string }> };
}) {
  const [today]=useState(Date.now);const [open, setOpen] = useState(false);
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const sendingRef = useRef(false);
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !sendingRef.current) setOpen(false);
      if (event.key !== 'Tab') return;
      const dialog = dialogRef.current;
      const controls = Array.from(dialog?.querySelectorAll<HTMLElement>('button:not([disabled]), a[href], input:not([type=hidden]):not([tabindex="-1"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), summary') || []).filter(el => !el.closest('details:not([open])') || el.tagName === 'SUMMARY');
      const first = controls[0], last = controls[controls.length - 1];
      if (!first || !last) { event.preventDefault(); return; }
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    const opener=triggerRef.current;document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, [open]);
  const [date,selectDate]=useState(''),[time,selectTime]=useState('');
  const [analytics,enable]=useState(false);
  const [familyDraft,setFamilyDraft]=useState<string[]>([]);
  const [familyOpen,setFamilyOpen]=useState(false);
  const [saveMessage,setSaveMessage]=useState('');
  const [checkingAccount, setCheckingAccount] = useState(false);
  const [accountInfo, setAccountInfo] = useState<AccountInfo | null>(null);
  const [accountCheckUnavailable, setAccountCheckUnavailable] = useState(false);
  const [requestMode, setRequestMode] = useState<'self' | 'client'>('self');
  const [startedAt, setStartedAt] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [error, setError] = useState('');
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [whatsappMessage, setWhatsappMessage] = useState('');
  const effectiveLeadType = leadType ?? inferredLeadType(linkKey);
  const selectedDefault = defaultProductKey(effectiveLeadType, linkKey, service);
  const [selectedProductKey, setSelectedProductKey] = useState<string>(selectedDefault);
  const initialPromo = familyPromo?.schemes.find(item=>item.key===initialScheme)?.key ?? familyPromo?.schemes[0]?.key ?? "";
  const [selectedPromoKey, setSelectedPromoKey] = useState(initialPromo);
  const canSubmitForClient = accountInfo?.accountType === 'promoter' || accountInfo?.accountType === 'branch_manager' || accountInfo?.accountType === 'affiliate';

  async function start() {
    if (checkingAccount) return;
    const began=Date.now();
    setCheckingAccount(true);
    enable(false);
    selectDate('');selectTime('');
    let detectedAccount: AccountInfo | null = null;
    let checkUnavailable = false;
    try {
      const response = await fetch('/api/account/me?contact=1', { cache: 'no-store',signal:AbortSignal.timeout(5000) });
      enable(response.headers?.get?.('X-KS-Booking-Metrics')==='1'&&navigator.doNotTrack!=='1'&&!(navigator as Navigator & {globalPrivacyControl?:boolean}).globalPrivacyControl);
      if (response.ok) detectedAccount = await response.json() as AccountInfo;
      else if (response.status !== 401) checkUnavailable = true;
    } catch {
      checkUnavailable = true;
    }
    setFamilyDraft([]);setFamilyOpen(false);
    setSaveMessage('');
    setAccountInfo(detectedAccount);
    setAccountCheckUnavailable(checkUnavailable);
    setRequestMode('self');
    setStartedAt(began);
    setIdempotencyKey(crypto.randomUUID());
    setState('idle');
    setError('');
    setResult(null);
    setWhatsappMessage('');
    setSelectedProductKey(selectedDefault);
    setSelectedPromoKey(initialPromo);
    setOpen(true);
    setCheckingAccount(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sendingRef.current) return;
    sendingRef.current = true;
    setState('sending');
    setError('');
    const form = new FormData(event.currentTarget);
    const familyNames=selectedIsFamily&&familyOpen?familyDraft.map(n=>n.trim()).filter(Boolean):[];
    if(familyNames.length>capacity){setError('Jumlah nama melebihi paket. Hapus nama berlebih atau pilih paket lebih besar.');setState('idle');sendingRef.current=false;return;}
    const productKey = String(form.get('productKey') || selectedProductKey || selectedDefault);
    const options = effectiveLeadType === 'test_service' ? testServices : promoterServices;
    const selectedService = options.find((item) => item.key === productKey)?.label || service;
    const extraNotes = String(form.get('notes') || '').trim();
    const notes = [
      requestMode === 'client' ? 'PENGAJUAN OLEH PROMOTOR/AFILIATE ATAS NAMA CALON KLIEN.' : '',
      extraNotes,
    ].filter(Boolean).join(' ').slice(0, 600);
    try {
      const remaining=1550-(Date.now()-startedAt);
      if(remaining>0&&remaining<=1550)await new Promise(resolve=>setTimeout(resolve,remaining));
      const response = await fetch('/api/interests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(analytics&&form.get('allowMetrics')==='on'?{allowMetrics:true}:{}),
          leadType: effectiveLeadType,
          productKey,
          name: form.get('name'),
          phone: form.get('phone'),
          email: form.get('email'),
          city: form.get('city'),
          service: selectedService,
          preferredDate:form.get('preferredDate'),preferredTime:form.get('preferredTime'),
          notes,
          ...(familyNames.length?{familyNames,familyConsent:form.get('familyConsent')==='on'}:{}),
          familyPromoKey: form.get('familyPromoKey'),
          website: form.get('website'),
          provinceCode,
          provinceName,
          regencyCode,
          regencyName,
          consentToContact: form.get('consentToContact') === 'on',
          consentToShare: form.get('consentToShare') === 'on',
          sourcePath: window.location.pathname,
          startedAt,
          idempotencyKey,
          ...campaignAttribution(),
        }),
      });
      const responseResult = await response.json() as SubmissionResult;
      if (!response.ok) {
        setError(responseResult.error || 'Formulir belum dapat disimpan.');
        setState('idle');
        return;
      }
      if (!responseResult.reference || !/^KSF-[0-9]+$/.test(responseResult.reference)) {
        setError('Permintaan belum mendapat nomor referensi. Muat ulang halaman dan coba kembali.');
        setState('idle');
        return;
      }
      if (trackLead) window.fbq?.('track', 'Lead', { content_name: selectedService, content_category: effectiveLeadType });
      const submittedName = String(form.get('name') || '').trim();
      const submittedPhone = String(form.get('phone') || '').trim();
      const submittedCity = String(form.get('city') || '').trim();
      const whatsappLines = [
        'Assalamu’alaikum Admin KonsepSTIFIn.',
        `Saya telah mengisi formulir ${selectedService} melalui KonsepSTIFIn.com.`,
        `Nama: ${submittedName}`,
        `Nomor WhatsApp: ${submittedPhone}`,
        `Kota domisili: ${submittedCity}`,
        ...(proposedSlot(date,time)?['Usulan waktu setempat: '+proposedSlot(date,time)]:[]),
        `Nomor referensi: ${responseResult.reference}`,
        effectiveLeadType === 'promoter_candidate'
          ? 'Mohon kirimkan panduan tahapan pendaftaran promotor, persyaratan, biaya, dan langkah selanjutnya.'
          : 'Mohon bantu konfirmasi lokasi, jadwal, dan rincian pembayaran.',
        'Terima kasih.'
      ];
      setWhatsappMessage(whatsappLines.join('\n'));
      if(accountInfo?.userId&&requestMode==='self'&&form.get('saveContact')==='on'){
        try{
          const saved=await fetch('/api/account/contact',{method:'POST',signal:AbortSignal.timeout(4500),
            headers:{'Content-Type':'application/json'},body:JSON.stringify({forUser:accountInfo.userId,displayName:submittedName,whatsappPhone:submittedPhone,city:submittedCity})});
          if(!saved.ok)throw Error();
          const {profile}=await saved.json();
          setSaveMessage(profile?.city?'Kontak dan kota tersimpan di profil Anda.':'Nama dan WhatsApp tersimpan. Penyimpanan kota belum aktif.');
        }catch{setSaveMessage('Permintaan sudah masuk. Kontak belum terkonfirmasi tersimpan di profil.');}
      }
      if(dialogRef.current)dialogRef.current.scrollTop=0;
      setResult(responseResult);
      setState('sent');
    } catch {
      setError('Permintaan belum terkirim. Periksa koneksi, lalu coba lagi.');
      setState('idle');
    } finally {
      sendingRef.current = false;
    }
  }

  const configured = (result?.whatsappContact || '').replace(/[\s()+-]/g,'').replace(/^00/,'').replace(/^0/,'62').replace(/^8/,'628');
  const destination = /^62\d{8,13}$/.test(configured) ? configured : OFFICIAL_WHATSAPP_NUMBER;
  const serviceOptions = effectiveLeadType === 'test_service' ? testServices : promoterServices;
  const showServicePicker = selectedDefault === 'bantuanTes' || selectedDefault === 'bantuanPromotor';
  const title=serviceOptions.find(item=>item.key===selectedProductKey)?.label||service;
  const own=requestMode==='self';
  const city=regencyName||(own?accountInfo?.contact?.city:'')||'';
  const complete=own&&!!accountInfo?.displayName&&accountInfo.displayName.length>=3&&!!accountInfo.contact?.phone&&!!city;
  const selectedPromo = familyPromo?.schemes.find(item => item.key === selectedPromoKey);
  const supportOnly=selectedProductKey==='idDanAlat'&&accountInfo?.roles?.includes('promoter');
  const capacity=selectedPromo?selectedPromo.paidTests+selectedPromo.freeTests:20;
  const selectedIsFamily = selectedProductKey === 'paketKeluarga' || selectedProductKey === 'paketKeluargaPlus';


  return <>
    <button ref={triggerRef} className={className} type="button" onClick={start} disabled={checkingAccount}>
      {checkingAccount ? 'Memeriksa akun…' : label}
    </button>
    {open ? createPortal(<div className="public-site interest-overlay modal-backdrop" onMouseDown={() => { if (!sendingRef.current) setOpen(false); }}>
      <div ref={dialogRef} tabIndex={-1} className="modal interest-modal ks-request" role="dialog" aria-modal="true" aria-labelledby={titleId} onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" type="button" aria-label="Tutup formulir" disabled={state === 'sending'} onClick={() => setOpen(false)}>×</button>
        {supportOnly?<section className="interest-success">
          <h2 id={titleId}>Bantuan ID dan alat promotor</h2>
          <p>Anda sudah terdaftar sebagai promotor. Kirim pertanyaan tentang ID, scanner, atau aktivasi langsung ke admin.</p>
          <Link className="public-cta big" href="/akun/aktivitas?bantuan=alat#bantuan">Buka bantuan promotor →</Link>
        </section>:state === 'sent' ? <div className="interest-success">
          <span>✓</span>
          <h2 id={titleId}>Permintaan berhasil dikirim</h2>
          {effectiveLeadType==='test_service'&&<p>Jadwal tes masih berupa usulan. Tunggu konfirmasi waktu, lokasi dan biaya dari tim sebelum datang. Gunakan nomor referensi yang sama bila ingin mengubah jadwal.</p>}
          {accountInfo&&<Link href="/akun/aktivitas#permintaan">Lihat status permintaan →</Link>}
          {saveMessage&&<p role="status">{saveMessage}</p>}
          {result?.reference&&<BookingReceipt reference={result.reference} service={title} slot={proposedSlot(date,time)}/>}
          <div className="interest-whatsapp-next"><b>Konfirmasi melalui WhatsApp</b><p>Permintaan sudah masuk ke sistem. Untuk memulai percakapan dengan tim, buka WhatsApp, periksa pesan yang telah disiapkan, lalu tekan <b>Kirim</b>.</p><a className="public-cta" href={`https://wa.me/${destination}?text=${encodeURIComponent(whatsappMessage)}`} target="_blank" rel="noopener noreferrer">Buka WhatsApp ↗</a><small>Nomor resmi KonsepSTIFIn: +{destination}</small></div>
          {result?.referralRecorded && <p className="interest-referral-status">Tautan undangan tercatat. Mitra dapat melihat pengajuan di menu Aktivitas Referral.</p>}
          {effectiveLeadType === 'test_service' && result?.match?.promoter ? <article className="interest-match-card">
            <small>CALON PROMOTOR PELAKSANA</small><b>{result.match.promoter.name}</b><span>{result.match.promoter.area}, {result.match.promoter.province}</span>
          </article> : null}
          <button className="interest-secondary-action" type="button" onClick={() => setOpen(false)}>Selesai</button>
        </div> : <>
          <div className="ks-scroll">
          <div className="modal-head">
            <span>{effectiveLeadType === 'test_service' ? 'PERMINTAAN LAYANAN STIFIN' : 'JALUR CALON PROMOTOR'}</span>
            <h2 id={titleId}>{showServicePicker?'Pilih layanan':title}</h2>
            <p>{effectiveLeadType === 'test_service' ? 'Jadwal dan lokasi dikonfirmasi via WhatsApp.' : 'Tim akan menjelaskan tahapan, syarat, dan biaya via WhatsApp.'}</p>
          </div>

          {accountInfo ? <div className="interest-account-context">
            <b>{accountInfo.accountLabel}</b>
            <span>{accountInfo.email}</span>
            {canSubmitForClient && effectiveLeadType === 'test_service' ? <fieldset className="interest-request-mode"><legend>Permintaan ini untuk siapa?</legend>
              <label><input type="radio" name="requestMode" checked={requestMode === 'self'} onChange={() => {selectDate('');selectTime('');setRequestMode('self');setFamilyDraft([]);setFamilyOpen(false)}} /> Untuk saya sendiri</label>
              <label><input type="radio" name="requestMode" checked={requestMode === 'client'} onChange={() => {selectDate('');selectTime('');setRequestMode('client');setFamilyDraft([]);setFamilyOpen(false)}} /> Atas nama calon peserta</label>
            </fieldset> : null}
          </div> : accountCheckUnavailable ? <div className="interest-account-context guest">
            <b>Status akun belum dapat diperiksa.</b>
            <p>Anda boleh melanjutkan permintaan tanpa akun. Jika sudah terdaftar, coba masuk kembali setelah layanan akun tersedia.</p>
            <div><Link href={'/akun/login?next=' + encodeURIComponent(window.location.pathname)}>Masuk</Link><Link href={'/akun/daftar?next=' + encodeURIComponent(window.location.pathname)}>Daftar akun</Link></div>
          </div> : <div className="interest-account-context guest">
            <b>Anda belum masuk ke akun.</b>
            <p>Anda tetap bisa mengajukan layanan tanpa membuat akun. Jika sudah memiliki akun, masuk untuk memakai informasi kontak yang tersedia.</p>
            <div><Link href={'/akun/login?next=' + encodeURIComponent(window.location.pathname)}>Masuk</Link><Link href={'/akun/daftar?next=' + encodeURIComponent(window.location.pathname)}>Daftar akun</Link></div>
          </div>}

          <form onInvalidCapture={e=>{if(e.target instanceof HTMLInputElement){const box=e.target.closest('details');if(box)box.open=true;}}} id={titleId+"-form"} key={`${accountInfo?.email || 'guest-form'}-${requestMode}`} onSubmit={submit}>
            <details className="ks-contact" open={!complete}>
              <summary>{complete?'Kontak saya · Lihat atau ubah':own?'Data pemohon':'Data calon peserta'}</summary>
            <div className="interest-core-fields">
              <label>{requestMode === 'client' ? 'Nama calon peserta' : 'Nama lengkap'}<input key={requestMode} name="name" required minLength={3} maxLength={120} defaultValue={requestMode === 'self' ? accountInfo?.displayName || '' : ''} placeholder={requestMode === 'client' ? 'Nama calon peserta' : 'Nama Anda'} autoComplete={own?'name':'off'} /></label>
              <label>{requestMode === 'client' ? 'WhatsApp calon peserta' : 'Nomor WhatsApp'}<input name="phone" type="tel" required inputMode="tel" defaultValue={own?accountInfo?.contact?.phone||'':''} maxLength={32} placeholder="08xx xxxx xxxx" autoComplete={own?'tel':'off'} /></label>
              <label>{requestMode === 'client' ? 'Kota calon peserta' : 'Kota domisili'}<input name="city" required minLength={2} maxLength={100} defaultValue={city} placeholder="Contoh: Bandung" autoComplete={own?'address-level2':'off'} /></label>
            </div>
            {own&&accountInfo?.userId&&<label className="interest-consent"><input type="checkbox" name="saveContact"/> Simpan nama, WhatsApp, dan kota ke profil saya</label>}
            </details>
            {showServicePicker ? <label>Pilih kebutuhan<select name="productKey" value={selectedProductKey} onChange={(event) => { setFamilyDraft([]);setFamilyOpen(false);setSelectedProductKey(event.target.value); if (familyPromo?.schemes[0]) setSelectedPromoKey(familyPromo.schemes[0].key); }} required>{serviceOptions.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label> : <><input type="hidden" name="productKey" value={selectedProductKey} /></>}
            {familyPromo && familyPromo.schemes.length > 0 && effectiveLeadType === 'test_service' && selectedIsFamily ? <div className="interest-promo-choice"><label>Skema Promo Family Test<select name="familyPromoKey" value={selectedPromoKey} onChange={event => {setSelectedPromoKey(event.target.value)}}>{familyPromo.schemes.map(item => <option key={item.key} value={item.key}>{item.label}</option>)}</select></label></div> : null}
            {selectedIsFamily&&<div className="family17">
              <button type="button" aria-expanded={familyOpen} onClick={()=>{setFamilyOpen(!familyOpen);if(!familyOpen&&!familyDraft.length)setFamilyDraft([''])}}>{familyOpen?'Lewati data keluarga':'+ Tambah nama peserta keluarga (opsional)'}</button>
              {familyOpen&&<>
                <p>Gunakan nama panggilan saja. Jangan isi nomor identitas atau data sidik jari.</p>
                <p role="status">{familyDraft.filter(n=>n.trim()).length} dari {capacity} nama terisi</p>
                {familyDraft.map((n,i)=><div className="person17" key={i}><input aria-label={'Peserta '+(i+1)} placeholder={'Nama peserta '+(i+1)} value={n} maxLength={30} onChange={e=>setFamilyDraft(old=>old.map((v,j)=>i===j?e.target.value:v))}/><button type="button" aria-label={'Hapus peserta '+(i+1)} onClick={()=>setFamilyDraft(old=>old.filter((_,j)=>j!==i))}>Hapus</button></div>)}
                {familyDraft.length<capacity&&<button type="button" onClick={()=>setFamilyDraft([...familyDraft,''])}>+ Peserta berikutnya</button>}
                {familyDraft.some(n=>n.trim())&&<label className="interest-consent"><input name="familyConsent" type="checkbox" required/>Saya mendapat izin peserta atau walinya untuk memberikan nama kepada tim layanan.</label>}
              </>}
            </div>}
            {effectiveLeadType==='test_service'&&<BookingSchedule now={today} date={date} time={time} selectDate={selectDate} selectTime={selectTime}/>}
            <details className="interest-optional-fields" open={initialNotes?true:undefined}><summary>Email dan catatan tambahan (opsional)</summary>
            <label>Email<input key={accountInfo?.email || 'email-blank'} name="email" type="email" maxLength={160} defaultValue={requestMode === 'self' ? accountInfo?.email || '' : ''} placeholder="nama@email.com" autoComplete={own?'email':'off'} /></label><label>Jadwal atau kebutuhan tambahan (opsional)<textarea name="notes" rows={2} maxLength={500} defaultValue={initialNotes?.slice(0,500)} placeholder="Contoh: Sabtu pagi atau tes untuk 4 anggota keluarga" /></label></details>
            <label className="interest-consent"><input type="checkbox" name="consentToContact" required /> {requestMode === 'client' ? 'Calon peserta mengizinkan tim menghubunginya via WhatsApp untuk permintaan ini.' : 'Saya setuju dihubungi tim via WhatsApp untuk permintaan ini.'}</label>
            <label className="interest-consent"><input type="checkbox" name="consentToShare" required={effectiveLeadType === 'test_service'} /> {requestMode === 'client' ? 'Calon peserta mengizinkan kontaknya dibagikan kepada promotor yang ditugaskan.' : effectiveLeadType === 'test_service' ? 'Saya setuju nomor saya dibagikan kepada promotor yang ditugaskan.' : 'Opsional · Saya setuju data kontak dibagikan kepada mitra pengundang untuk pendampingan.'}</label>
            {analytics&&<label className="interest-consent" key={requestMode}><input type="checkbox" name="allowMetrics"/> Opsional · Izinkan PostHog menghitung hasil pengiriman formulir ini tanpa data kontak.</label>}
            <label className="interest-honeypot" aria-hidden="true">Website<input name="website" tabIndex={-1} autoComplete="off" /></label>
            <details className="ks-privacy"><summary>Penggunaan data dan privasi</summary><div className="privacy-note">Data digunakan hanya untuk menindaklanjuti permintaan sesuai persetujuan. Harga, jadwal, cakupan layanan, dan instruksi pembayaran dikonfirmasi sebelum transaksi. Jangan kirim data sidik jari, kata sandi, atau dokumen identitas. <Link href="/privasi">Baca kebijakan privasi</Link>.</div></details>
          </form></div>
          <div className="ks-submit">
            {effectiveLeadType==='test_service'&&<small aria-live="polite">{selectedIsFamily&&selectedPromo&&familyPromo?'Total '+capacity+' peserta · Rp'+familyTestPrice(selectedPromo,familyPromo.minimumPaidTestPrice).toLocaleString('id-ID'):priceLabel||title} · {proposedSlot(date,time)||'Jadwal fleksibel'}</small>}
            {error ? <p className="interest-error" role="alert">{error}</p> : null}
            <button className="public-cta big" form={titleId+"-form"} type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Mengirim permintaan…' : 'Kirim permintaan →'}</button>
          </div>
        </>}
      </div>
    </div>, document.body) : null}
  </>;
}
