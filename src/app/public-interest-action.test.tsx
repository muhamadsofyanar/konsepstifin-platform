// @vitest-environment jsdom
import { configure, cleanup, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import PublicInterestAction from './public-interest-action';
configure({asyncUtilTimeout:3500});


function mockSubmissionResponse(payload: unknown, status = 201, metrics = false) {
  const fetcher = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => { void _init;
    if (String(input).includes('/api/account/me')) {
      return new Response(JSON.stringify({ message: 'Silakan masuk.' }), { status: 401, headers: metrics ? {'X-KS-Booking-Metrics':'1'} : {} });
    }
    return new Response(JSON.stringify(payload), { status });
  });
  vi.stubGlobal('fetch', fetcher);
  return fetcher;
}

async function fillRequiredFields({ share = true }: { share?: boolean } = {}) {
  fireEvent.change(screen.getByLabelText('Nama lengkap'), { target: { value: 'Budi Santoso' } });
  fireEvent.change(screen.getByLabelText('Nomor WhatsApp'), { target: { value: '081234567890' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'budi@example.com' } });
  fireEvent.change(screen.getByLabelText('Kota domisili'), { target: { value: 'Bandung' } });
  await userEvent.click(screen.getByLabelText(/dihubungi tim via WhatsApp/i));
  if (share) await userEvent.click(screen.getByLabelText(/dibagikan kepada promotor yang ditugaskan/i));
}

afterEach(()=>{cleanup();vi.unstubAllGlobals();});

describe('PublicInterestAction dua funnel', () => {
  beforeEach(() => {
    vi.stubGlobal('crypto', { randomUUID: () => '123e4567-e89b-42d3-a456-426614174000' });
    window.history.replaceState({}, '', '/tes-stifin?utm_source=meta&utm_campaign=launch&utm_content=hero');
    Object.defineProperty(document, 'referrer', { configurable: true, value: 'https://example.com/article' });
  });
  afterEach(() => cleanup());

  it('menampilkan consent berbagi dan layanan tes saja untuk funnel tes', async () => {
    render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" label="Tes" service="Tes STIFIn Personal" />);
    await userEvent.click(screen.getByRole('button', { name: 'Tes' }));

    expect(screen.getByText(/dibagikan kepada promotor yang ditugaskan/i)).toBeInTheDocument();
    expect(screen.getByText('Tes STIFIn Personal')).toBeInTheDocument();
    expect(screen.queryByRole('option', { name: 'WSL 1' })).not.toBeInTheDocument();
  });

  it('mengisi catatan kalkulator yang dapat disunting tanpa mengirim otomatis', async () => {
    const mock=mockSubmissionResponse({reference:'KSF-1'});
    render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" label="Konsultasi" service="Bantuan memilih layanan STIFIn" initialNotes="Perkiraan 3 peserta."/>);
    await userEvent.click(screen.getByRole('button',{name:'Konsultasi'}));
    const notes=screen.getByLabelText('Jadwal atau kebutuhan tambahan (opsional)');
    expect(notes).toHaveValue('Perkiraan 3 peserta.');
    fireEvent.change(notes,{target:{value:'Perkiraan 4 peserta.'}});
    expect(notes).toHaveValue('Perkiraan 4 peserta.');
    expect(mock.mock.calls.filter(c=>String(c[0]).includes('/api/interests')).length).toBe(0);
  });

  it('menawarkan consent berbagi opsional tanpa checkout pada calon promotor', async () => {
    mockSubmissionResponse({ ok: true, reference: 'KSF-41', status: 'baru', match: null });
    render(<PublicInterestAction leadType="promoter_candidate" linkKey="wsl1" checkoutUrl="https://app.konsepstifin.com/product/wsl-1/" label="WSL" service="WSL 1" />);
    await userEvent.click(screen.getByRole('button', { name: 'WSL' }));

    expect(screen.getByLabelText(/Opsional · Saya setuju data kontak/i)).not.toBeRequired();
    expect(screen.queryByRole('option', { name: 'Tes STIFIn Personal' })).not.toBeInTheDocument();
    await fillRequiredFields({ share: false });
    await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan →' }));

    expect(await screen.findByText(/KSF-41/)).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /pembayaran/i })).not.toBeInTheDocument();
  });

  it('menyimpan attribution dan referensi tanpa mengarahkan checkout lama', async () => {
    const navigateToCheckout = vi.fn();
    mockSubmissionResponse({ ok: true, reference: 'KSF-42', status: 'ditawarkan', match: { method: 'area', promoter: { code: 'P-1', name: 'Promotor Aman', branchCode: 'BDG-CAB-1', area: 'Bandung', province: 'Jawa Barat' } }, checkoutUrl: 'https://app.konsepstifin.com/product/tes-stifin-personal/' });
    render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" checkoutUrl="https://app.konsepstifin.com/product/tes-stifin-personal/" label="Pesan" service="Tes STIFIn Personal" requirePrecheckout navigateToCheckout={navigateToCheckout} />);
    await userEvent.click(screen.getByRole('button', { name: 'Pesan' }));
    await fillRequiredFields();
    await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan →' }));

    expect(await screen.findByText(/KSF-42/)).toBeInTheDocument();
    expect(navigateToCheckout).not.toHaveBeenCalled();
    expect(screen.queryByRole('link', { name: /pembayaran/i })).not.toBeInTheDocument();
    const request = vi.mocked(fetch).mock.calls.find(call => call[1]?.method === 'POST')!;
    const body = JSON.parse(String((request[1] as RequestInit).body));
    expect(body).toMatchObject({
      leadType: 'test_service',
      productKey: 'tesPersonal',
      utmSource: 'meta',
      utmCampaign: 'launch',
      utmContent: 'hero',
      referrer: 'https://example.com/article',
      idempotencyKey: '123e4567-e89b-42d3-a456-426614174000',
    });
  });

  it('tidak mengarahkan calon promotor walau respons menyertakan checkout', async () => {
    const navigateToCheckout = vi.fn();
    mockSubmissionResponse({ ok: true, reference: 'KSF-44', status: 'baru', match: null, checkoutUrl: 'https://app.konsepstifin.com/product/wsl-1/' });
    render(<PublicInterestAction leadType="promoter_candidate" linkKey="wsl1" label="Konsultasi" service="WSL 1" navigateToCheckout={navigateToCheckout} />);
    await userEvent.click(screen.getByRole('button', { name: 'Konsultasi' }));
    await fillRequiredFields({ share: false });
    await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan →' }));

    expect(await screen.findByText(/KSF-44/)).toBeInTheDocument();
    expect(navigateToCheckout).not.toHaveBeenCalled();
  });

  it('tidak menampilkan checkout ketika penyimpanan gagal', async () => {
    mockSubmissionResponse({ error: 'Database tidak tersedia.' }, 500);
    render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" label="Pesan" service="Tes STIFIn Personal" />);
    await userEvent.click(screen.getByRole('button', { name: 'Pesan' }));
    await fillRequiredFields();
    await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan →' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Database tidak tersedia.');
    expect(screen.queryByRole('link', { name: /lanjut ke pembayaran/i })).not.toBeInTheDocument();
  });
  it('menampilkan kegagalan jaringan tanpa mengklaim permintaan tersimpan', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network failed')));
    render(<PublicInterestAction linkKey="tesPersonal" label="Pesan" service="Tes STIFIn Personal" />);
    await userEvent.click(screen.getByRole('button', { name: 'Pesan' }));
    await fillRequiredFields();
    await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan →' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Permintaan belum terkirim');
    expect(screen.queryByText('Permintaan sudah tersimpan.')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kirim permintaan →' })).toBeEnabled();
  });

});

it('sends only explicit optional referral-sharing consent for promoter registrations',async()=>{
 const fetcher=mockSubmissionResponse({reference:'KSF-90'});
 render(<PublicInterestAction leadType="promoter_candidate" linkKey="wsl1" label="Daftar" service="WSL 1"/>);
 await userEvent.click(screen.getByRole('button',{name:'Daftar'}));await fillRequiredFields({share:false});
 const sharing=screen.getByLabelText(/Opsional · Saya setuju data kontak/i);expect(sharing).not.toBeChecked();await userEvent.click(sharing);
 await userEvent.click(screen.getByRole('button',{name:'Kirim permintaan →'}));await screen.findByText(/KSF-90/);
 const request=fetcher.mock.calls.find(call=>call[1]?.method==='POST')!;const body=JSON.parse(String(request[1]?.body));expect(body.consentToShare).toBe(true);expect(body).not.toHaveProperty('sourcePartnerCode');expect(body).not.toHaveProperty('referralToken');
});

it('shows the stored referral on an ID Alat request while keeping sharing optional',async()=>{
 mockSubmissionResponse({reference:'KSF-104',referralRecorded:true,referralAlias:'khu-abu-10'});
 render(<PublicInterestAction linkKey="idDanAlat" service="ID Aplikasi & Scanner Promotor" label="Ajukan layanan ini →"/>);
 await userEvent.click(screen.getByRole('button',{name:'Ajukan layanan ini →'}));
 expect(screen.getByRole('heading',{name:'Informasi ID & Alat'})).toBeVisible();
 fireEvent.change(screen.getByLabelText('Nama lengkap'),{target:{value:'Klien ID Alat'}});fireEvent.change(screen.getByLabelText('Nomor WhatsApp'),{target:{value:'081234567890'}});fireEvent.change(screen.getByLabelText('Kota domisili'),{target:{value:'Bandung'}});await userEvent.click(screen.getByLabelText(/dihubungi tim via WhatsApp/));
 const share=screen.getByLabelText(/Opsional ·/);expect(share).not.toBeRequired();expect(share).not.toBeChecked();
 await userEvent.click(screen.getByRole('button',{name:'Kirim permintaan →'}));expect(await screen.findByText(/Tautan undangan tercatat/)).toBeVisible();
});
it('does not announce a successful save when the response has no stored reference',async()=>{
 mockSubmissionResponse({ok:true},200);
 render(<PublicInterestAction linkKey="idDanAlat" service="ID & Alat" label="Ajukan"/>);await userEvent.click(screen.getByRole('button',{name:'Ajukan'}));
 fireEvent.change(screen.getByLabelText('Nama lengkap'),{target:{value:'Klien Baru'}});fireEvent.change(screen.getByLabelText('Nomor WhatsApp'),{target:{value:'081234567890'}});fireEvent.change(screen.getByLabelText('Kota domisili'),{target:{value:'Bandung'}});await userEvent.click(screen.getByLabelText(/dihubungi tim via WhatsApp/));
 await userEvent.click(screen.getByRole('button',{name:'Kirim permintaan →'}));expect(await screen.findByText(/belum mendapat nomor referensi/)).toBeVisible();expect(screen.queryByText('Permintaan sudah tersimpan.')).not.toBeInTheDocument();
});

it('membedakan akun promotor dan menyediakan mode pengajuan atas nama calon klien', async () => {
  const fetcher = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => { void _init;
    if (String(input).includes('/api/account/me')) return new Response(JSON.stringify({
      registered: true, userId:'mock', contact:{phone:'628123456789',city:'Bandung'}, email: 'promotor@example.test', displayName: 'Promotor Uji', roles: ['promoter'],
      promoterCode: 'P-01', accountType: 'promoter', accountLabel: 'Promotor', isBranchManager: false,
    }), { status: 200 });
    return new Response(JSON.stringify({ reference: 'KSF-121' }), { status: 201 });
  });
  vi.stubGlobal('fetch', fetcher);
  render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" label="Ajukan tes" service="Tes STIFIn Personal" />);
  await userEvent.click(screen.getByRole('button', { name: 'Ajukan tes' }));
  expect(await screen.findByText('Promotor')).toBeInTheDocument();
  expect(screen.getByLabelText('Nomor WhatsApp')).toHaveValue('628123456789');
  expect(screen.getByLabelText('Kota domisili')).toHaveValue('Bandung');
  await userEvent.click(screen.getByLabelText('Atas nama calon peserta'));
  expect(screen.getByLabelText('WhatsApp calon peserta')).toHaveValue('');
  expect(screen.getByLabelText('Kota calon peserta')).toHaveValue('');
  expect(screen.queryByText(/Simpan nama, WhatsApp/)).toBeNull();
  expect(screen.getByLabelText('Nama calon peserta')).toBeInTheDocument();
  expect(screen.getByLabelText('WhatsApp calon peserta')).toBeInTheDocument();
  expect(screen.getByLabelText(/Calon peserta mengizinkan tim menghubunginya via WhatsApp/i)).toBeInTheDocument();
});

it('menampilkan skema Family Test setelah layanan dipilih pada formulir bantuan', async () => {
  render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" label="Bantu memilih" service="Bantuan memilih layanan STIFIn" familyPromo={{
    minimumPaidTestPrice: 500000,
    schemes: [{ key: 'family-3-1', paidTests: 3, freeTests: 1, label: '3 tes + 1 gratis' }],
  }} />);
  await userEvent.click(screen.getByRole('button', { name: 'Bantu memilih' }));
  await userEvent.selectOptions(screen.getByLabelText('Pilih kebutuhan'), 'paketKeluarga');
  expect(screen.getByLabelText('Skema Promo Family Test')).toBeInTheDocument();
  expect(screen.getByText(/Rp1\.650\.000/i)).toBeInTheDocument();
});

it.each([['','6281333362649'],['0812 3456 7890','6281234567890'],['invalid','6281333362649']])('offers a WhatsApp confirmation with service and reference for configuration %s', async (whatsappContact,expected) => {
  mockSubmissionResponse({ ok: true, reference: 'KSF-207', whatsappContact, status: 'baru', match: null });
  render(<PublicInterestAction leadType="promoter_candidate" linkKey="paketPromotor" label="Daftar paket promotor" service="Paket Promotor" />);
  await userEvent.click(screen.getByRole('button', { name: 'Daftar paket promotor' }));
  fireEvent.change(screen.getByLabelText('Nama lengkap'), { target: { value: 'Sofyan Ar' } });
  fireEvent.change(screen.getByLabelText('Nomor WhatsApp'), { target: { value: '081333362649' } });
  fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sofyan@example.com' } });
  fireEvent.change(screen.getByLabelText('Kota domisili'), { target: { value: 'Bandung' } });
  await userEvent.click(screen.getByLabelText(/dihubungi tim via WhatsApp/i));
  await userEvent.click(screen.getByRole('button', { name: 'Kirim permintaan →' }));

  const whatsapp = await screen.findByRole('link', { name: /buka whatsapp/i });
  const href = new URL(whatsapp.getAttribute('href')!);
  expect(href.origin + href.pathname).toBe('https://wa.me/'+expected);
  expect(href.searchParams.get('text')).toContain('Paket Promotor');
  expect(href.searchParams.get('text')).toContain('Sofyan Ar');
  expect(href.searchParams.get('text')).toContain('081333362649');
  expect(href.searchParams.get('text')).toContain('Bandung');
  expect(href.searchParams.get('text')).toContain('KSF-207');
  expect(href.searchParams.get('text')).toContain('panduan tahapan pendaftaran promotor');
});

it.each(['KSF-42', ''])('Family Test mengirim Lead hanya dengan referensi valid [%s]', async reference => {
  const pixel = vi.fn();
  vi.stubGlobal('fbq', pixel);
  try {
    const fetcher = mockSubmissionResponse({ ok: true, reference });
    render(<PublicInterestAction linkKey="paketKeluarga" service="Tes STIFIn Keluarga" label="Pilih paket" trackLead
      familyPromo={{ minimumPaidTestPrice: 500000, schemes: [{ key:'family-3-1', paidTests:3, freeTests:1, label:'3 tes + 1 gratis' }] }} />);
    await userEvent.click(screen.getByRole('button', {name:'Pilih paket'}));
    await fillRequiredFields();
    expect(screen.getByText(/1\.650\.000/)).toBeInTheDocument();
    expect(pixel).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', {name:'Kirim permintaan →'}));
    await screen.findByText(reference ? /KSF-42/ : /belum mendapat nomor referensi/);
    const request = fetcher.mock.calls.find(call => call[1]?.method === 'POST')!;
    expect(JSON.parse(String(request[1]?.body))).toMatchObject({familyPromoKey:'family-3-1',utmSource:'meta'});
    expect(pixel).toHaveBeenCalledTimes(reference ? 1 : 0);
    if (reference) expect(pixel).toHaveBeenCalledWith('track','Lead',expect.objectContaining({content_category:'test_service'}));
  } finally {
    cleanup();
    vi.unstubAllGlobals();
  }
});

it.each([true,false])('menyimpan usulan waktu dengan izin analitik %s',async (optIn)=>{
  const mock=mockSubmissionResponse({ok:true, reference:'KSF-42',status:'baru',match:null},201,true);
  render(<PublicInterestAction leadType="test_service" linkKey="tesPersonal" label="Tes" service="Tes STIFIn Personal" />);
  await userEvent.click(screen.getByRole('button',{name:'Tes'}));
  const consent=await screen.findByLabelText(/Izinkan PostHog/);
  expect(consent).not.toBeChecked();
  if(optIn) fireEvent.click(consent);
  fireEvent.click(screen.getByRole('button',{name:'Besok'}));
  fireEvent.change(screen.getByLabelText('Waktu setempat'),{target:{value:'Pagi'}});
  await fillRequiredFields();
  fireEvent.click(screen.getByRole('button',{name:/Kirim permintaan/}));
  expect(await screen.findByText('KSF-42')).toBeInTheDocument();
  const data=JSON.parse(String(mock.mock.calls.at(-1)?.[1]?.body));
  expect(data.preferredDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  expect(data.preferredTime).toBe('Pagi');
  expect(data.allowMetrics).toBe(optIn||undefined);
});
