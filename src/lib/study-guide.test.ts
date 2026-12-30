import { it, expect } from "vitest";
import { existsSync } from "node:fs";
import { catalogArt } from "./catalog-art";
import { chapters, prepareService, studyCase } from "./study-guide";
import { featuredFamily, familyTestPrice } from "./family-test-price";
import { serviceKeys } from "./product-links";
import cases from "./study-cases.json";
import manifest from "./pg19.json";
import sharp from "sharp";
it("maps every workshop and service to a local cover and specific preparation", () => {
  expect(serviceKeys).toHaveLength(11);
  for (const key of serviceKeys) {
    expect(prepareService(key)).toHaveLength(2);
    expect(existsSync("public" + catalogArt(key, null)?.src)).toBe(true);
  }
});
it("has 43 course cases, 10 reading cases and all catalog artwork", async () => {
  const files = new Set();
  expect(Object.keys(cases)).toHaveLength(53);
  for (const [key, content] of Object.entries(cases)) {
    const book = manifest.books.find((b) => b.slug === key);
    const pic = catalogArt(key, book ? "/pg19/" + book.code + ".webp" : null);
    expect(pic?.code).toBe(book?.code);
    const meta = await sharp("public" + pic!.src).metadata();
    expect(meta.width).toBeGreaterThan(320);
    expect(Object.values(content).every((x) => x.length >= 10)).toBe(true);
    if (key.startsWith("edukasi-")) files.add(pic?.src);
  }
  expect(files.size).toBe(40);
  expect(new Set(Object.values(cases).map((x) => x.story)).size).toBe(53);
  for (const id of [1, 2, 3])
    expect(catalogArt("akses-v012-0" + id, null)).toBeDefined();
  expect(studyCase("unknown")).toBeUndefined();
});
it("retains lesson order across repeated chapter names", () => {
  expect(
    chapters(["A", "A", "B", "A"].map((module, title) => ({ module, title }))),
  ).toEqual([
    { name: "A", lessons: ["0", "1"] },
    { name: "B", lessons: ["2"] },
    { name: "A", lessons: ["3"] },
  ]);
});
it("uses next available larger family, respecting overrides and single scheme", () => {
  const a = { key: "family-3-1", paidTests: 3, freeTests: 1 },
    b = { key: "family-4-1", paidTests: 4, freeTests: 1 };
  const both = [b, a];
  expect(featuredFamily(both, 500000, false)).toEqual(a);
  expect(featuredFamily(both, 500000, true)).toEqual(b);
  expect(familyTestPrice(a, 500000)).toBe(1650000);
  expect(familyTestPrice(b, 500000)).toBe(2000000);
  expect(featuredFamily([a], 500000, true)).toEqual(a);
  expect(both).toEqual([b, a]);
});

it("uses the reviewed couple and family covers in the catalog", async () => {
  for (const [key, file] of [
    ["tesPasangan", "pasangan"],
    ["paketKeluargaPlus", "keluarga"],
  ]) {
    const src = catalogArt(key, null)?.src;
    expect(src).toBe("/images/kelas/" + file + ".webp");
    expect((await sharp("public" + src).metadata()).format).toBe("webp");
  }
});
