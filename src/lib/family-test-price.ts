const centralFamilyPrices: Readonly<Record<string, number | undefined>> = {
  "family-3-1": 1_650_000,
  "family-4-1": 2_000_000,
  "family-7-2": 3_500_000,
};

export function familyTestPrice(
  scheme: { key: string; paidTests: number },
  minimumPaidTestPrice: number,
) {
  return (
    centralFamilyPrices[scheme.key] ?? scheme.paidTests * minimumPaidTestPrice
  );
}

// Pick a highlighted example only. Both routes keep every selectable scheme.
export function featuredFamily<
  T extends { key: string; paidTests: number; freeTests: number },
>(schemes: readonly T[], minimum: number, plus: boolean) {
  const ordered = [...schemes].sort(
    (a, b) => familyTestPrice(a, minimum) - familyTestPrice(b, minimum),
  );
  const first = ordered[0];
  if (!first || !plus) return first;
  return (
    ordered.find(
      (s) => s.paidTests + s.freeTests > first.paidTests + first.freeTests,
    ) ?? first
  );
}
