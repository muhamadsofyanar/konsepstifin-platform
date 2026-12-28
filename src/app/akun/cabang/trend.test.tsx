import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import Trend from "./trend";
const points = [
  { period: "2026-10", total: 30, target: null },
  { period: "2026-11", total: 0, target: 15 },
  { period: "2026-12", total: 20, target: 20 },
  { period: "2027-01", total: 3, target: 50 },
];
it("excludes the current month and months without a target, preserving recorded zero", () => {
  const html = renderToStaticMarkup(
    <Trend points={points} currentMonth="2027-01" />,
  );
  expect(html).toContain("1 dari 2 bulan mencapai target");
  expect(html).toContain("Des 2026 naik 20 tes dibanding Nov 2026");
  expect(html).toContain("0 / 15");
  expect(html).toContain("30 / —");
});
it("does not turn missing reports into a decline or compare nonadjacent months", () => {
  const html = renderToStaticMarkup(
    <Trend
      currentMonth="2027-01"
      points={points.map((p) => ({
        ...p,
        total: p.period === "2026-11" ? null : p.total,
      }))}
    />,
  );
  expect(html).toContain("1 dari 1 bulan mencapai target");
  expect(html).toContain("— / 15");
  expect(html).toContain("belum tersedia");
  expect(html).not.toContain("dibanding");
});
it("handles absent reports and future periods", () => {
  const html = renderToStaticMarkup(
    <Trend currentMonth="2026-10" points={points} />,
  );
  expect(html).toContain("Belum ada bulan yang bisa dinilai");
  expect(html).not.toContain("NaN");
});
