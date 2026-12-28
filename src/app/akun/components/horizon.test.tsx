import { expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Horizon from "./horizon";
import { resolveDock, type Option } from "./dock";
import { filterCampaigns } from "../mitra/campaign-results";
const options: Option[] = ["a", "b", "c", "d", "e"].map((x) => [
  x,
  "/" + x,
  "book",
]);
it("uses the saved order only for four allowed shortcuts", () => {
  expect(
    resolveDock('["/e","/b","/a","/c"]', options).map((x) => x[0]),
  ).toEqual(["e", "b", "a", "c"]);
});
it.each([
  null,
  "oops",
  '["/a"]',
  '["/a","/a","/b","/c"]',
  '["/a","/b","/c","https://example.com"]',
])("ignores obsolete or invalid shortcuts %s", (raw) => {
  expect(resolveDock(raw, options)).toEqual(options.slice(0, 4));
});
it("distinguishes no data from zero in the summary", () => {
  const html = renderToStaticMarkup(
    <Horizon
      label="BM"
      title="Cabang"
      metrics={[
        ["Baru", null, "#baru"],
        ["Aktif", 0, "#aktif"],
      ]}
    />,
  );
  expect(html).toContain(">—</b>Baru");
  expect(html).toContain(">0</b>Aktif");
});
const rows = [
  { campaign: "Tes", channel: "wa", requests: 10, contacted: 4, closed: 2 },
  {
    campaign: "Tes keluarga",
    channel: "wa",
    requests: 1,
    contacted: 1,
    closed: 1,
  },
  { campaign: "Buku", channel: "ig", requests: 0, contacted: 0, closed: 0 },
];
it("combines search and channel without changing the source", () => {
  expect(filterCampaigns(rows, "wa", "rate", " TES ")).toEqual([
    rows[1],
    rows[0],
  ]);
  expect(filterCampaigns(rows, "ig", "requests", "tes")).toEqual([]);
  expect(rows[0].campaign).toBe("Tes");
});
it("sorts by closing volume separately from conversion", () => {
  expect(filterCampaigns([...rows].reverse(), "", "closed", "")).toEqual(rows);
  expect(filterCampaigns(rows, "", "rate", "").at(-1)).toBe(rows[2]);
});
