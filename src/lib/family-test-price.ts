const centralFamilyPrices: Readonly<Record<string, number | undefined>> = {
  'family-3-1': 1_650_000,
  'family-4-1': 2_000_000,
  'family-7-2': 3_500_000,
};

export function familyTestPrice(scheme: { key: string; paidTests: number }, minimumPaidTestPrice: number) {
  return centralFamilyPrices[scheme.key] ?? scheme.paidTests * minimumPaidTestPrice;
}
