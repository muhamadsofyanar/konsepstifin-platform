import {chapters,studyCase,prepareService} from '@/lib/study-guide';
import {featuredFamily} from '@/lib/family-test-price';
import {publicCopy} from '@/lib/site-store';
import {practiceFor} from '@/lib/practice20';
import {getIdentityStore} from '@/lib/identity/server';
import {checkoutOptions} from '@/lib/doit';
import { digitalOffer, promoDate } from '@/lib/offer-summary';
import { splitLandingCopy } from '@/lib/landing-sections';
import './offers.css';
import LandingCopy from "../../components/landing-copy";
import { relatedDigitalProducts, catalogPrice } from '@/lib/public-catalog';
import CourseCover from '@/app/belajar/course-cover';
import { familyTestPrice } from '@/lib/family-test-price';
import type { Metadata } from 'next';
import { cache } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getLearningService } from '@/lib/learning-store';
import { getPublicManagedProducts, getPublicProductByKey } from '@/lib/product-store';
import { getAccountPrincipal } from '@/lib/identity/server';
import { catalogAmount, currentPublicCopy, formatRupiah, promoterInvestment } from '@/lib/catalog-presentation';
import { productPath } from '@/lib/product-links';
import PublicInterestAction from '../../public-interest-action';
import type { ProductKey } from '../../site-config';
import FreeAccess from '../free-access';
import ProductCheckout from '../product-checkout';
import { getActivePromotion, workshopOffer } from '@/lib/promotion-store';
import { PublicFooter, PublicHeader } from '../../public-site-shell';
import '../../belajar/learning.css';

export const dynamic = 'force-dynamic';
const loadProduct = cache(async (key: string, service: boolean) => {
  try {
    return await getLearningService().publicProduct(key, service);
  } catch (error) {
    if (!service) throw error;
    const legacy = await getPublicProductByKey(key);
    return legacy ? {
      id: 0, slug: 'layanan-' + key.toLowerCase(), source_product_key: key, kind: 'consultation',
      title: legacy.title, description: legacy.description, price: catalogAmount(legacy.price) ?? 0,
      price_note: legacy.priceNote, access_days: null,
    } : null;
  }
});

type ProductNarrative = {
  audience: string;
  purpose: string;
  process: string[];
  beforeOrder: string[];
  faqs: Array<[string, string]>;
};

function narrativeFor(key: string, service: boolean): ProductNarrative {
  const testProcess = [
    'Ajukan layanan dan isi data kontak serta domisili.',
    'Tim memeriksa cakupan promotor, jumlah peserta, dan kebutuhan Anda.',
    'Tim mengonfirmasi lokasi dan jadwal, lalu menyampaikan rincian tagihan dan cara bayar.',
    'Setelah detail disepakati, ikuti tes dan pembahasan sesuai jadwal yang dikonfirmasi.',
  ];
  const commonTestFaqs: Array<[string, string]> = [
    ['Apakah pengajuan ini langsung menjadi pesanan?', 'Belum. Pengajuan menghasilkan nomor referensi. Tim mengonfirmasi cakupan layanan, jadwal, harga, dan instruksi pembayaran sebelum pesanan disepakati.'],
    ['Apakah tes dilakukan secara online?', 'Layanan Tes STIFIn yang ditampilkan di halaman ini menggunakan pemindaian sidik jari secara tatap muka. Kota dan jadwal harus dikonfirmasi terlebih dahulu.'],
    ['Apakah hasil tes merupakan diagnosis?', 'Bukan. Tes dan pembahasan bersifat edukatif untuk refleksi dan pengembangan diri. Hasilnya tidak menggantikan diagnosis medis atau psikologis maupun penilaian profesional.'],
    ['Bagaimana data saya digunakan?', 'Data kontak dan domisili digunakan untuk menindaklanjuti permintaan serta mencocokkan cakupan layanan. Pembagian kontak kepada promotor dilakukan secara terbatas sesuai persetujuan. Baca kebijakan privasi untuk detailnya.'],
  ];

  if (!service) return {
    audience: 'Peserta yang ingin mengikuti materi digital atau kelas melalui akun KonsepSTIFIn.',
    purpose: 'Produk digital memiliki alur akses berbeda dari layanan tes. Periksa deskripsi, durasi akses, harga, dan persyaratan sebelum membuat pesanan.',
    process: ['Masuk atau buat akun peserta.', 'Periksa detail produk dan harga yang tercantum.', 'Buat pesanan dari akun.', 'Periksa status pembayaran dan akses pada menu Pembelian atau Akses saya.'],
    beforeOrder: ['Akun diperlukan untuk mengakses materi digital.', 'Anda dapat melihat total pembayaran dan diskon saat membuat pesanan.', 'Akses akan mengikuti status pesanan dan ketentuan produk.', 'Gunakan email aktif yang dapat Anda akses.'],
    faqs: [
      ['Apakah saya perlu akun?', 'Ya. Kelas dan ebook digital diakses melalui akun KonsepSTIFIn.'],
      ['Di mana saya melihat pesanan?', 'Masuk ke akun, lalu buka menu Pembelian untuk memeriksa status pesanan.'],
      ['Kapan akses tersedia?', 'Akses diberikan sesuai status pesanan dan ketentuan produk. Jika status belum berubah setelah pembayaran diverifikasi, hubungi bantuan.'],
    ],
  };

  if (key === 'tesPersonal') return {
    audience: 'Individu yang ingin memahami kecenderungan diri dan membahas cara menerapkannya dalam belajar, bekerja, serta berkomunikasi.',
    purpose: 'Mulai dari satu peserta. Tim akan membantu memastikan wilayah, jadwal, harga akhir, dan siapa yang mendampingi proses tes.',
    process: testProcess,
    beforeOrder: ['Layanan menggunakan pemindaian sidik jari secara tatap muka.', 'Pembahasan hasil disesuaikan dengan layanan yang disepakati.', 'Harga dan jadwal final dikonfirmasi sebelum pembayaran.', 'Tes bukan diagnosis dan tidak menentukan keputusan hidup secara tunggal.'],
    faqs: commonTestFaqs,
  };
  if (key === 'tesPasangan') return {
    audience: 'Dua orang pasangan yang ingin membahas perbedaan kecenderungan dan cara berkomunikasi secara lebih terarah.',
    purpose: 'Permintaan dicatat untuk dua peserta. Tim mengonfirmasi kebutuhan pembahasan, cakupan promotor, jadwal, dan harga sebelum pembayaran.',
    process: testProcess,
    beforeOrder: ['Pastikan kedua peserta bersedia mengikuti tes.', 'Jadwal untuk dua peserta perlu dikonfirmasi bersama tim.', 'Hasil membantu membuka percakapan, bukan menggantikan konseling pasangan.', 'Harga akhir mengikuti rincian layanan yang disepakati.'],
    faqs: commonTestFaqs,
  };
  if (key === 'paketKeluarga' || key === 'paketKeluargaPlus') return {
    audience: 'Keluarga yang ingin mengajukan tes untuk beberapa anggota dalam satu rangkaian layanan.',
    purpose: 'Paket membantu mengoordinasikan jumlah peserta dan jadwal keluarga. Jika promo Family Test aktif, pilih skema dan lihat harga paket sebelum mengirim permintaan.',
    process: ['Pilih skema keluarga dan hitung jumlah peserta.', 'Kirim nama kontak utama, WhatsApp, dan kota pelaksanaan.', 'Tim mengonfirmasi cakupan promotor, jumlah peserta, harga, serta jadwal.', 'Lanjutkan setelah rincian dan instruksi pembayaran disepakati.'],
    beforeOrder: ['Harga promo berlaku per paket dan sudah mencakup peserta bonus.', 'Promo berlaku hanya pada periode dan skema yang ditetapkan pusat.', 'Jadwal keluarga disepakati bersama tim.', 'Pastikan Anda memiliki persetujuan untuk mengirim data kontak anggota lain.'],
    faqs: [
      ['Bagaimana menghitung promo Family Test?', 'Lihat harga total pada skema yang dipilih. Peserta bonus sudah termasuk dalam total paket.'],
      ['Apakah promo wajib digunakan?', 'Tidak. Program bersifat opsional. Tim akan mengonfirmasi skema yang dipilih dan ketentuan yang berlaku.'],
      ...commonTestFaqs.slice(0, 2),
      commonTestFaqs[3],
    ],
  };
  if (key === 'sekolahKomunitas') return {
    audience: 'Sekolah, lembaga, komunitas, organisasi, atau perusahaan yang ingin mengajukan program untuk kelompok.',
    purpose: 'Tim memerlukan gambaran jumlah peserta, lokasi, dan kebutuhan program agar dapat menyiapkan penawaran yang sesuai.',
    process: ['Ajukan permintaan penawaran dan cantumkan kebutuhan utama.', 'Tim menindaklanjuti untuk memastikan jumlah peserta, wilayah, serta tujuan program.', 'Rincian layanan, harga, jadwal, dan kebutuhan teknis disepakati.', 'Pelaksanaan dimulai setelah konfirmasi dan persetujuan kedua pihak.'],
    beforeOrder: ['Harga bukan tarif final sebelum ruang lingkup program disepakati.', 'Jadwal dan kapasitas pelaksanaan bergantung pada koordinasi tim dan promotor.', 'Jangan mengirim data pribadi peserta secara massal sebelum mekanisme pengumpulan disepakati.', 'Tes tidak menggantikan penilaian akademik, klinis, atau kompetensi profesional.'],
    faqs: [
      ['Data apa yang perlu disiapkan?', 'Mulai dengan nama penanggung jawab, WhatsApp, kota, perkiraan jumlah peserta, dan kebutuhan umum. Daftar peserta rinci dapat dibahas setelah tim menindaklanjuti.'],
      ['Apakah harga langsung muncul?', 'Tidak selalu. Penawaran bergantung pada jumlah peserta, wilayah, jadwal, dan ruang lingkup program.'],
      ['Apakah program bisa untuk kantor?', 'Ajukan kebutuhan institusi. Tim akan memeriksa cakupan dan kesesuaian program sebelum memberikan konfirmasi.'],
    ],
  };
  if (['wsl1', 'wsl2', 'wst'].includes(key)) return {
    audience: 'Calon peserta workshop yang ingin memahami tahapan belajar, jadwal, biaya, dan persyaratan program sebelum mendaftar.',
    purpose: 'Halaman ini mencatat minat dan membantu tim mengonfirmasi paket workshop yang sesuai. Promo Year-End Workshop hanya berlaku sesuai periode dan ketentuan pusat yang aktif.',
    process: ['Pilih program workshop yang ingin ditanyakan.', 'Kirim kontak dan kota/domisili.', 'Tim mengonfirmasi jadwal, format pelaksanaan, persyaratan, dan harga yang berlaku.', 'Lanjutkan pendaftaran setelah seluruh rincian disepakati.'],
    beforeOrder: ['Jadwal, format online atau offline, dan persyaratan perlu dikonfirmasi oleh tim.', 'Harga promo pusat dapat berbeda dari harga katalog reguler selama periode promo aktif.', 'Jangan membayar berdasarkan pesan yang belum dikonfirmasi melalui kanal resmi.', 'Pendaftaran belum berarti kursi atau jadwal telah dikonfirmasi.'],
    faqs: [
      ['Apakah harga yang ditampilkan sudah final?', 'Harga mengikuti program dan periode yang berlaku. Tim mengonfirmasi nominal, cakupan, serta instruksi pembayaran sebelum transaksi.'],
      ['Apakah workshop online?', 'Program Year-End Workshop yang diumumkan pusat mencakup penyesuaian harga workshop online. Format dan jadwal setiap program tetap perlu dikonfirmasi oleh tim.'],
      ['Apakah saya langsung terdaftar setelah mengirim formulir?', 'Belum. Anda akan menerima nomor referensi. Tim akan menindaklanjuti dan mengonfirmasi proses pendaftaran.'],
    ],
  };
  if (key === 'previewPromotor' || key === 'paketPromotor' || key === 'idDanAlat') return {
    audience: 'Orang yang sedang mempelajari jalur menjadi promotor dan ingin memahami peran, tahapan, kebutuhan belajar, serta persyaratan sebelum memutuskan.',
    purpose: 'Tim akan menjelaskan tahap yang relevan berdasarkan kondisi Anda. Pengajuan informasi bukan persetujuan otomatis untuk menjadi promotor aktif.',
    process: ['Ajukan konsultasi awal.', 'Tim menjelaskan peran, tahapan, biaya, persyaratan, dan jadwal.', 'Tinjau ketentuan sebelum memilih workshop atau paket.', 'Lanjutkan setiap tahap setelah persyaratan terkait dikonfirmasi.'],
    beforeOrder: ['Status promotor aktif mengikuti persyaratan dan proses yang berlaku.', 'Biaya dan komponen paket dikonfirmasi sebelum pembayaran.', 'Jangan menganggap pengajuan informasi sebagai aktivasi.', 'Affiliate dan promotor memiliki peran serta ketentuan yang berbeda.'],
    faqs: [
      ['Apakah saya langsung menjadi promotor setelah mengajukan?', 'Tidak. Pengajuan hanya mencatat minat. Tim akan menjelaskan tahapan dan persyaratan yang berlaku.'],
      ['Apakah ada biaya?', 'Biaya bergantung pada tahap atau paket yang dipilih. Rincian final dikonfirmasi oleh tim sebelum pembayaran.'],
      ['Apa perbedaan promotor dan affiliate?', 'Affiliate merekomendasikan layanan sesuai ketentuan kerja sama. Promotor aktif menjalankan layanan tes setelah memenuhi tahap dan ketentuan yang berlaku.'],
    ],
  };

  return {
    audience: 'Pengunjung yang ingin memahami produk, persyaratan, biaya, dan langkah berikutnya sebelum mengirim permintaan.',
    purpose: 'Pilih kebutuhan yang paling sesuai. Tim akan mengonfirmasi detail yang belum tersedia pada halaman ini sebelum transaksi.',
    process: ['Pelajari ringkasan dan fasilitas.', 'Kirim permintaan dengan kontak aktif.', 'Tunggu konfirmasi detail dari tim.', 'Lanjutkan setelah rincian disepakati.'],
    beforeOrder: ['Harga dan persyaratan dapat bergantung pada program aktif.', 'Pengajuan tidak berarti layanan atau jadwal telah dikonfirmasi.', 'Baca kebijakan privasi sebelum mengirim data kontak.'],
    faqs: [
      ['Apa yang terjadi setelah formulir dikirim?', 'Anda menerima nomor referensi untuk tindak lanjut.'],
      ['Apakah harga sudah final?', 'Tim mengonfirmasi harga dan ketentuan sebelum pembayaran.'],
      ['Bagaimana data digunakan?', 'Data digunakan untuk menindaklanjuti permintaan sesuai kebijakan privasi.'],
    ],
  };
}

export async function generateMetadata({ params,searchParams }: { params: Promise<{ identifier: string[] }>; searchParams?:Promise<{checkout?:string}> }): Promise<Metadata> {
  const { identifier } = await params;
  const service = identifier.length === 2 && identifier[0] === 'layanan';
  const key = service ? identifier[1] : identifier[0];
  if ((!service && identifier.length !== 1) || !key || !/^[a-zA-Z0-9-]{1,100}$/.test(key)) return { title: 'Produk tidak ditemukan', robots: { index: false, follow: false } };
  const product = await loadProduct(key, service);
  if (!product) return { title: 'Produk tidak tersedia', robots: { index: false, follow: false } };
  const extra=await publicCopy(String(product.id));
  const title = extra.seoTitle||String(product.title) + ' | KonsepSTIFIn';
  const description = extra.seoDescription||currentPublicCopy(String(product.description ?? '')).slice(0, 160);
  const url = productPath(product);
  const checkout=(await searchParams)?.checkout==='1';
  return { title, description, ...(checkout?{robots:{index:false,follow:true}}:{}),alternates:{canonical:url}, openGraph:{title,description,url,type:'website',...(typeof product.cover_url==='string'&&product.cover_url.startsWith('/')&&!product.cover_url.startsWith('//')?{images:[product.cover_url]}:{})} };
}

export default async function Page({ params, searchParams }: { params: Promise<{ identifier: string[] }>; searchParams: Promise<{ checkout?: string; paket?: string }> }) {
  const { identifier } = await params;
  const service = identifier.length === 2 && identifier[0] === 'layanan';
  const key = service ? identifier[1] : identifier[0];
  if ((!service && identifier.length !== 1) || !/^[a-zA-Z0-9-]{1,100}$/.test(key)) notFound();

  const product = await loadProduct(key, service);
  if (!product) notFound();
  const extra=await publicCopy(String(product.id));
  const [legacy, promo, account] = await Promise.all([
    service ? getPublicProductByKey(key) : Promise.resolve(null),
    getActivePromotion(),
    getAccountPrincipal().catch(() => null),
  ]);
  if (service && key === 'wst' && !promo.workshopActive) notFound();
  const signedIn = Boolean(account?.active && account.sessionValid);
  const [contact,gateways,owned]=signedIn&&!service?await Promise.all([
    getIdentityStore().checkoutContact(account!.userId),
    checkoutOptions().catch(()=>({moota:false,doit:null,primary:'moota' as const})),
    getLearningService().hasProductAccess(account!.userId,Number(product.id))
  ]):[undefined,undefined,false];
  const promoterHelp=service&&key==='idDanAlat'&&signedIn&&account?.roles?.includes('promoter');
  const offer = service ? workshopOffer(promo, key) : null;
  const workshopPromoPrice = offer?.price ?? null;
  const familyPromo = service && promo.familyActive && promo.settings.familySchemes.length > 0 && ['paketKeluarga', 'paketKeluargaPlus'].includes(key)
    ? { minimumPaidTestPrice: promo.settings.minimumPaidTestPrice, schemes: promo.settings.familySchemes } : undefined;
  const selectedKey = (await searchParams)?.paket;
  const selectedScheme = familyPromo?.schemes.find(item=>item.key===selectedKey) ??
    (familyPromo ? featuredFamily(familyPromo.schemes,familyPromo.minimumPaidTestPrice,key==='paketKeluargaPlus') : undefined);
  const packageInvestment = service && key === 'paketPromotor'
    ? promoterInvestment(await getPublicManagedProducts('promoter')) : null;
  const regularTotal = offer ? offer.compareAt : packageInvestment?.individual;
  const packageSaving = regularTotal != null ? regularTotal - (workshopPromoPrice ?? Number(product.price)) : 0;
  const price = formatRupiah(workshopPromoPrice ?? Number(product.price));
  const priceNote = familyPromo
    ? 'Pilih skema Family Test. Harga total mengikuti skema yang dipilih.'
    : workshopPromoPrice !== null
      ? `Harga promo pusat berlaku sampai ${promoDate(promo.settings.endDate)}. Format, jadwal, persyaratan, dan rincian program dikonfirmasi tim.`
      : currentPublicCopy(String(product.price_note ?? ''));
  const narrative = narrativeFor(key, service);
  const isPromoterProduct = ['previewPromotor', 'wsl1', 'wsl2', 'wst', 'idDanAlat', 'paketPromotor'].includes(key);
  const activePage: 'promoter' | 'test' | 'catalog' = isPromoterProduct ? 'promoter' : service ? 'test' : 'catalog';
  const curriculum = !service && product.kind === 'course' ? await getLearningService().publicCurriculum(Number(product.id)).catch(() => []) : [];
  const related = service ? [] : relatedDigitalProducts(product, await getLearningService().catalog().catch(() => []));
  const digital = digitalOffer(product.kind, product.access_days, curriculum.length);
  const sections = splitLandingCopy(currentPublicCopy(String(product.description ?? '')));
  const intro = sections[0]?.heading === '' && sections[0].body.length <= 260 ? sections[0].body : '';
  const summary = intro || (service ? narrative.purpose : digital[1]);
  const prep=service?prepareService(key):undefined;
  const topic=service?undefined:studyCase(product.slug);
  const remainingCopy = currentPublicCopy(String(product.description ?? '')).replace(/\r\n/g, '\n').trim().slice(intro.length).trim();
  const amount = catalogPrice(product);
  const displayPrice = workshopPromoPrice !== null ? price : amount === null || (service && amount === 0)
    ? service ? 'Minta penawaran' : 'Konfirmasi harga'
    : amount === 0 ? 'Gratis' : price;
  const actionText = owned ? 'Buka akses saya' : amount === null ? 'Tanyakan harga'
    : amount === 0 ? 'Dapatkan akses gratis' : 'Lanjut ke pemesanan';
  const orderLink = owned ? (product.kind==='course'||product.kind==='ebook'?'/belajar/kelas/'+product.id:'/belajar?tab=classes') : amount === null ? '/kontak' : productPath(product)+'?checkout=1';
  const period = (familyPromo || offer) ? promoDate(promo.settings.startDate)+' – '+promoDate(promo.settings.endDate) : '';
  const headerAnnouncement = service
    ? 'Ajukan permintaan untuk mengonfirmasi jadwal dan rincian layanan'
    : 'Kelas dan ebook digital · Akses dikelola melalui akun KonsepSTIFIn';

  if (!service && (await searchParams).checkout === '1') return <div className="public-site journey-site product-landing-site"><PublicHeader active="catalog" announcement="Pemesanan produk digital" ctaHref="/belajar?tab=catalog" ctaLabel="Lihat katalog"/><main id="main-content" className="learning-app lr-checkout-page"><Link href={productPath(product)}>← Kembali ke detail produk</Link><h1>{owned?"Akses Anda":amount===0?"Aktifkan akses gratis":"Periksa pesanan"}</h1>
      {(!signedIn||owned)&&<section className="v3-order"><div><small>{digital[0]}</small><h2>{String(product.title)}</h2></div><strong>{owned?'Akses aktif':displayPrice}</strong></section>}<article className="lr-card"><ProductCheckout contact={contact} {...gateways} product={product} signedIn={signedIn} owned={owned} path={productPath(product)+'?checkout=1'}/></article></main><PublicFooter/></div>;

  return <div className="public-site journey-site product-landing-site">
    <PublicHeader active={activePage} announcement={headerAnnouncement} ctaHref={service ? (isPromoterProduct ? '/jadi-promotor#tahapan' : '/tes-stifin#layanan') : '/belajar?tab=catalog'} ctaLabel={service ? (isPromoterProduct ? 'Lihat tahapan' : 'Bandingkan layanan') : 'Lihat katalog'} />
    <main id="main-content" className="learning-app lr-product-detail">
      <nav className="lr-breadcrumb" aria-label="Breadcrumb"><Link href="/">Beranda</Link><span>/</span><Link href={service ? (isPromoterProduct ? '/jadi-promotor' : '/tes-stifin') : '/belajar?tab=catalog'}>{service ? (isPromoterProduct ? 'Promotor & workshop' : 'Tes STIFIn') : 'Kelas & ebook'}</Link><span>/</span><span>{String(product.title)}</span></nav>
      <section className="ks-offer" aria-labelledby="offer-title">
        <div>
          <span className="ks-kind">{service ? legacy?.eyebrow || 'Layanan STIFIn' : digital[0]}</span>
          <h1 id="offer-title">{String(product.title)}</h1>
          <p>{summary}</p>
          {!service&&<div className="ks25-facts">
          {extra.audience&&<p><b>Cocok untuk</b> · {extra.audience}</p>}
          {product.kind==='course'&&curriculum.length>0&&<a href="#silabus25">{curriculum.length} materi · Lihat silabus ↓</a>}
          {Number(product.access_days)>0&&<span>Akses {Number(product.access_days)} hari sejak aktivasi</span>}
          {owned?<span>Akses aktif di akun ini</span>:<span>{amount===0?'Gratis untuk member':amount!=null?'Akses setelah pembayaran terkonfirmasi':'Hubungi tim untuk rincian'}</span>}</div>}
          {(!signedIn||service)&&<p className="ks-step14">{service?'Ajukan kebutuhan → Konfirmasi dengan tim → Ikuti layanan':product.kind==='ebook'?'Periksa detail → Dapatkan akses → Buka e-book di Akses Saya':product.kind==='course'?'Pelajari silabus → Daftar → Lanjutkan di Akses Saya':product.kind==='bundle'?'Tinjau isi paket → Daftar → Buka kelas dari Akses Saya':''}</p>}
          {period && <b className="ks-period">Promo · {period}</b>}
          {familyPromo ? <div className="ks-options">
            {familyPromo.schemes.map(item => <div key={item.key} data-selected={selectedScheme?.key===item.key}>
              <b>{item.label} · {item.paidTests + item.freeTests} peserta</b>
              <strong>{formatRupiah(familyTestPrice(item, familyPromo.minimumPaidTestPrice))}</strong>
              <span>{item.paidTests} tes berbayar + {item.freeTests} gratis</span>
              <PublicInterestAction trackLead linkKey={key as ProductKey} service={String(product.title)} label={'Pilih '+(item.paidTests+item.freeTests)+' peserta'} className="v3-pick" familyPromo={familyPromo} initialScheme={item.key}/>
            </div>)}
          </div> : <>
            <strong className="ks-amount">{owned ? 'Akses aktif' : displayPrice}</strong>
            {regularTotal != null && packageSaving > 0 && <div><s>{formatRupiah(regularTotal)}</s> · Hemat {formatRupiah(packageSaving)}</div>}
            <div className="ks-terms">{service ? workshopPromoPrice !== null ? 'Jadwal dan format dikonfirmasi tim' : priceNote : digital.slice(intro ? 1 : 2).join(' · ')}</div>
          </>}
          <div className="ks-actions">
            {promoterHelp?<Link className="lr-button" href="/akun/aktivitas?bantuan=alat#bantuan">Bantuan ID dan alat →</Link>:service ? <PublicInterestAction priceLabel={displayPrice} trackLead={Boolean(familyPromo)} linkKey={key as ProductKey} service={String(product.title)} label={selectedScheme ? "Ajukan "+selectedScheme.label : familyPromo ? 'Pilih paket dan ajukan jadwal' : legacy?.action || 'Tanyakan jadwal dan biaya'} className="lr-button" familyPromo={familyPromo} initialScheme={selectedScheme?.key} />
              : signedIn&&!owned&&amount===0&&['course','ebook'].includes(String(product.kind))?<FreeAccess id={Number(product.id)} contact={contact} path={productPath(product)}/>: <Link className="lr-button" href={!signedIn&&amount===0?"/akun/daftar?next="+encodeURIComponent(orderLink):orderLink}>{actionText} →</Link>}
            <a target="_blank" rel="noopener noreferrer" href={'https://wa.me/?text='+encodeURIComponent(String(product.title)+' · '+new URL(productPath(product),'https://konsepstifin.com').href)}>Bagikan via WhatsApp</a>
            {(!signedIn||!curriculum.length||product.kind!=='course')&&<a href="#rincian">{curriculum.length ? 'Lihat materi' : 'Lihat rincian'} ↓</a>}
          </div>
        </div>
        <div className="ks-art">
          <CourseCover artKey={service?key:product.slug} coverUrl={product.cover_url} title={product.title} kind={product.kind} service={Boolean(service)} showTitle={false}/>
        </div>
      </section>
      <div id="rincian" className="lr-product-layout">
        <article className="lr-card lr-product-main-card">
          {prep&&<section><h2>Siapkan sebelum mendaftar</h2><p>{prep[0]}</p><p>{prep[1]}</p></section>}
          {topic&&<section><h2>{product.kind==='ebook'?'Teman baca':'Studi kasus di ruang belajar'}</h2><strong>{topic.title}</strong><p>Pelajari situasinya, coba latihan mandiri, lalu buka pembahasan untuk meninjau jawaban Anda.</p></section>}
          {remainingCopy && <LandingCopy copy={remainingCopy}/>}
          {!service && <section aria-label="Informasi produk"><h2>Informasi akses</h2><dl><dt>Jenis produk</dt><dd>{product.kind === 'ebook' ? 'Ebook' : product.kind === 'course' ? 'E-course' : product.kind === 'webinar' ? 'Webinar' : product.kind === 'bundle' ? 'Paket kelas' : 'Konsultasi'}</dd><dt>Cara mengakses</dt><dd>{product.kind === 'ebook' ? 'Unduh file privat melalui akun setelah akses aktif.' : product.kind === 'webinar' || product.kind === 'consultation' ? 'Koordinasikan jadwal dengan pengelola setelah pemesanan.' : 'Melalui akun setelah akses diaktifkan.'}</dd><dt>Durasi akses</dt><dd>{Number(product.access_days) > 0 ? `${product.access_days} hari` : 'Sesuai ketentuan produk'}</dd></dl></section>}{!service && <p className="lr-inline-notice">Gunakan akun yang sudah Anda miliki. Setelah akses aktif, buka <Link href="/belajar?tab=classes">Akses saya</Link> untuk belajar.</p>}
          {service&&extra.audience&&<section><h2>Untuk siapa?</h2><p>{extra.audience}</p></section>}
          {extra.benefits&&<section><h2>Manfaat yang Anda dapatkan</h2><ul>{extra.benefits.split('\n').filter(x=>x.trim()).map((x,i)=><li key={i}>{x}</li>)}</ul></section>}
          {extra.bonus&&<section><h2>Fasilitas tambahan</h2><p>{extra.bonus}</p></section>}
          {extra.question&&<details><summary>{extra.question}</summary><p>{extra.answer}</p></details>}
          {!service&&product.kind==='course'&&(extra.goal||practiceFor(product.title))&&<section><h2>Yang akan Anda praktikkan</h2><p>{extra.goal||practiceFor(product.title)?.goal}.</p></section>}
          {curriculum.length > 0 && <section id="silabus25" aria-label="Kurikulum kelas"><h2>Materi yang akan dipelajari</h2><p>{curriculum.length} materi tersedia.</p>{chapters(curriculum).map(({name,lessons},i)=><details className="catalog-chapter" key={i} open={i===0}>
              <summary>{name} · {lessons.length} materi</summary>
              <ol>{lessons.map((title,j)=><li key={j}>{title}</li>)}</ol>
            </details>)}{signedIn&&!service?<div className="ks-course-choice"><strong>{owned?'Sudah tersedia di akun Anda':displayPrice}</strong><a href={owned?orderLink:'#akses-produk'}>{owned?'Buka materi →':'Lihat pilihan akses →'}</a></div>:<p className="lr-muted">Isi materi tersedia setelah akses aktif.</p>}</section>}
          {!extra.audience&&<div className="lr-product-audience"><small>COCOK UNTUK</small><p>{narrative.audience}</p></div>}
          {workshopPromoPrice !== null && <section className="lr-inline-notice"><h3>Harga promo pusat</h3><p>Harga ini berlaku selama periode promo yang ditampilkan. Tim akan mengonfirmasi format pelaksanaan, jadwal, persyaratan, dan instruksi pembayaran.</p></section>}
          {!!legacy?.features.length && <><h2>Yang Anda dapatkan</h2><ul className="lr-benefits">{legacy.features.map(item => <li key={item}>✓ {item}</li>)}</ul></>}
          {!!legacy?.bonuses.length && <section className="lr-inline-notice"><h3>Bonus atau materi pendukung</h3><ul className="lr-benefits">{legacy.bonuses.map(item => <li key={item}>{item}</li>)}</ul></section>}
          <p className="lr-muted">{service ? 'Tim akan mengonfirmasi rincian layanan sebelum pembayaran.' : product.access_days ? `${product.access_days} hari akses` : 'Akses mengikuti ketentuan produk dan status pesanan Anda.'}</p>
        </article>
        <aside id="akses-produk" className="lr-card lr-product-purchase">
          <span className="lr-eyebrow">{service ? 'LANGKAH BERIKUTNYA' : 'AKSES PRODUK'}</span>
          {regularTotal != null && packageSaving > 0 && <p>Total jika dibeli satuan <s>{formatRupiah(regularTotal)}</s> · Hemat {formatRupiah(packageSaving)}</p>}
          <div className="lr-price">{familyPromo ? 'Pilih paket keluarga' : owned ? 'Akses aktif' : displayPrice}</div>
          {workshopPromoPrice !== null && <span className="promo-product-badge">PROMO PUSAT</span>}
          <p>{service ? priceNote : product.access_days ? `${product.access_days} hari akses` : 'Akses sesuai ketentuan produk'}</p>
          {promoterHelp?<Link className="lr-button" href="/akun/aktivitas?bantuan=alat#bantuan">Bantuan ID dan alat →</Link>:service ? <><PublicInterestAction priceLabel={displayPrice} trackLead={Boolean(familyPromo)} linkKey={key as ProductKey} service={String(product.title)} label={familyPromo ? 'Ajukan Family Test' : legacy?.action || 'Ajukan layanan ini →'} className="lr-button" familyPromo={familyPromo} initialScheme={selectedScheme?.key} /><p className="lr-muted">Tidak wajib membuat akun untuk mengajukan layanan. Setelah formulir dikirim, simpan nomor referensi. Pengajuan belum berarti pesanan lunas atau jadwal terkonfirmasi.</p><div className="lr-product-support-links"><Link href="/kontak">Ada pertanyaan? Hubungi tim</Link><Link href="/privasi">Cara data Anda digunakan</Link></div></> : <ProductCheckout contact={contact} {...gateways} product={product} signedIn={signedIn} owned={owned} path={productPath(product)+"?checkout=1"} />}
          {!signedIn && !service ? <p className="lr-muted">Untuk produk digital, masuk atau daftar agar akses dan pesanan tercatat pada akun Anda.</p> : null}
        </aside>
      </div>

      <section className="lr-product-detail-section">
        <div className="lr-product-section-heading"><span className="lr-eyebrow">BAGAIMANA PROSESNYA</span><h2>{service ? 'Langkah dari pengajuan sampai layanan dikonfirmasi.' : 'Cara mendapatkan akses produk.'}</h2><p>{narrative.purpose}</p></div>
        <ol className="lr-product-steps">{narrative.process.map((step, index) => <li key={step}><b>{String(index + 1).padStart(2, '0')}</b><span>{step}</span></li>)}</ol>
      </section>

      <section className="lr-product-detail-section lr-product-before-order">
        <div className="lr-product-section-heading"><span className="lr-eyebrow">INFORMASI PENTING</span><h2>Sebelum Anda melanjutkan.</h2><p>Kami ingin Anda memahami apa yang sudah pasti dan apa yang masih perlu dikonfirmasi.</p></div>
        <ul>{narrative.beforeOrder.map(item => <li key={item}>{item}</li>)}</ul>
        <div className="lr-product-contact-strip"><div><b>Masih ragu memilih?</b><span>Tim dapat membantu menjelaskan layanan dan langkah berikutnya.</span></div><Link className="lr-button lr-secondary" href="/kontak">Hubungi tim →</Link></div>
      </section>

      <section className="lr-product-detail-section lr-product-faq">
        <div className="lr-product-section-heading"><span className="lr-eyebrow">PERTANYAAN UMUM</span><h2>Yang sering ditanyakan.</h2></div>
        {narrative.faqs.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}
      </section>
      {related.length > 0 && <section className="lr-product-detail-section"><div className="lr-product-section-heading"><h2>Program terkait</h2><p>Pilihan berdasarkan tema dan jenis produk, bukan hasil tes pribadi.</p></div><div className="lr-grid lr-catalog-grid">{related.map(p => <article className="lr-card" key={String(p.id)}><CourseCover artKey={p.slug} coverUrl={p.cover_url} title={p.title} kind={p.kind}/><h3>{String(p.title)}</h3><p className="lr-catalog-description">{currentPublicCopy(String(p.description ?? ''))}</p><div className="lr-price">{catalogPrice(p) === null ? 'Konfirmasi harga' : catalogPrice(p) === 0 ? 'Gratis' : formatRupiah(catalogPrice(p)!)}</div><Link className="lr-button" href={productPath(p)}>Lihat detail produk →</Link></article>)}</div></section>}
      <section className="lr-card"><h2>Jelajahi pilihan lainnya</h2><p>Bandingkan program sesuai kebutuhan Anda sebelum memilih.</p><div className="lr-actions"><Link className="lr-button lr-secondary" href="/belajar?tab=catalog">Katalog kelas dan produk</Link><Link href="/sudah-tes">Pengembangan setelah tes</Link></div></section>
      <div className="lr-product-bottom-cta"><div><span className="lr-eyebrow">LANGKAH SELANJUTNYA</span><h2>{service ? 'Mulai dengan permintaan sederhana.' : 'Buka produk melalui akun Anda'}</h2><p>{service ? 'Isi data inti saja. Tim mengonfirmasi detail sebelum Anda memutuskan.' : 'Periksa detail produk, buat pesanan, lalu pantau akses melalui akun.'}</p></div>{promoterHelp?<Link className="lr-button" href="/akun/aktivitas?bantuan=alat#bantuan">Bantuan ID dan alat →</Link>:service ? <PublicInterestAction linkKey={key as ProductKey} service={String(product.title)} label="Ajukan sekarang →" className="lr-button" familyPromo={familyPromo} initialScheme={selectedScheme?.key} /> : <Link className="lr-button" href={orderLink}>{actionText} →</Link>}</div>
    </main>
    <PublicFooter />
  </div>;
}
