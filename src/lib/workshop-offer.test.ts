import { describe, expect, it } from 'vitest';
import { defaultPromotionSettings, promotionIsActive, workshopOffer } from './promotion-store';

describe('Year-End Workshop pricing', () => {
  const settings = defaultPromotionSettings();
  const campaign = { settings, active: true, familyActive: true, workshopActive: true };

  it('shows the agreed individual prices and compares the package to their sum', () => {
    expect(workshopOffer(campaign, 'wsl1')).toEqual({ price: 750000, compareAt: null });
    expect(workshopOffer(campaign, 'wsl2')).toEqual({ price: 4500000, compareAt: null });
    expect(workshopOffer(campaign, 'idDanAlat')).toEqual({ price: 4500000, compareAt: null });
    expect(workshopOffer(campaign, 'paketPromotor')).toEqual({ price: 8500000, compareAt: 9750000 });
  });

  it('keeps WST separate and omits discounts outside the campaign', () => {
    expect(workshopOffer(campaign, 'wst')?.price).toBe(1000000);
    expect(workshopOffer(campaign, 'tesPersonal')).toBeNull();
    expect(workshopOffer({ ...campaign, workshopActive: false }, 'paketPromotor')).toBeNull();
    expect(promotionIsActive(settings, new Date('2026-12-31T16:59:59Z'))).toBe(true);
    expect(promotionIsActive(settings, new Date('2026-12-31T17:00:00Z'))).toBe(false);
  });
});
