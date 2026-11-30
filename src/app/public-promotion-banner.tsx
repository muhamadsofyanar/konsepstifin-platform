import { familyTestPrice } from '@/lib/family-test-price';
import Link from 'next/link';
import { getActivePromotion, workshopKeys, workshopLabels, workshopOffer } from '@/lib/promotion-store';
const rupiah = (n: number) => `Rp${n.toLocaleString('id-ID')}`;
function dateLabel(value: string) { const [y,m,d] = value.split('-').map(Number); return new Intl.DateTimeFormat('id-ID',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(Date.UTC(y,m-1,d))); }
export default async function PublicPromotionBanner({ family = true, workshop = true, compact = false }: { family?: boolean; workshop?: boolean; compact?: boolean }) {
  const promo = await getActivePromotion();
  const { settings, active, familyActive, workshopActive } = promo;
  if (!active || (!familyActive || !family) && (!workshopActive || !workshop)) return null;
  return <section className={`public-promo-banner${compact ? ' compact' : ''}`} aria-label="Program promo pusat">
    <div className="public-promo-heading"><span>PROGRAM RESMI PUSAT</span><h2>{family && familyActive && workshop && workshopActive ? 'Promo Family Test & Year-End Workshop' : family && familyActive ? 'Promo Family Test' : 'Year-End Workshop'}</h2><p>Berlaku {dateLabel(settings.startDate)} sampai {dateLabel(settings.endDate)}. Lihat ketentuan pada masing-masing promo.</p></div>
    <div className="public-promo-cards">
      {family && familyActive && <article><small>UNTUK PROMOTOR & PESERTA KELUARGA</small><h3>Family Test</h3><p>Setiap harga paket sudah mencakup peserta yang mendapat tes bonus.</p><ul>{settings.familySchemes.map(s=><li key={s.key}><b>{s.label}</b><span>{rupiah(familyTestPrice(s, settings.minimumPaidTestPrice))}</span></li>)}</ul><Link href="/tes-stifin#promo-family">Lihat skema & ajukan Family Test →</Link></article>}
      {workshop && workshopActive && <article><small>UNTUK CABANG</small><h3>Year-End Workshop</h3><ul>{workshopKeys.map(key => {
        const offer = workshopOffer(promo, key);
            if (!offer) return null;
        return <li key={key}><b>{workshopLabels[key]}</b><span>{offer.compareAt !== null && <><s>{rupiah(offer.compareAt)}</s>{' '}</>}{rupiah(offer.price)}</span></li>;
      })}</ul><p className="promo-minimum">Harga khusus selama periode promo. Jadwal dan detail program dikonfirmasi kepada tim.</p><Link href="/jadi-promotor#year-end-workshop">Lihat harga workshop →</Link></article>}
    </div>
  </section>;
}
