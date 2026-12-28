// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { findPages } from "./explore";
import VisitorPathFinder from "./visitor-path-finder";
afterEach(cleanup);

it.each([
  [" BIAYA   TES ", "/cek-biaya-tes"],
  ["lokasi terdekat", "/wilayah"],
  ["hasil tes", "/sudah-tes"],
  ["penelitian", "/edukasi/riset/pustaka"],
  ["ebook", "/belajar?tab=catalog"],
  ["WSL", "/jadi-promotor"],
  ["afiliasi", "/affiliate"],
  ["data pribadi", "/privasi"],
])("maps %s to a public destination", (term, href) => {
  expect(findPages(term).map((page) => page[1])).toContain(href);
});
it("only returns known links", () => {
  expect(findPages("https://example.com")).toEqual([]);
  const links = findPages("").map((page) => page[1]);
  expect(new Set(links).size).toBe(links.length);
  expect(links.every((url) => /^\/(?!\/)/.test(url))).toBe(true);
});
it.each([
  ["Sudah tes", "/sudah-tes"],
  ["Rekomendasi produk", "/affiliate"],
])("guides %s visitors", (choice, url) => {
  render(<VisitorPathFinder />);
  fireEvent.click(screen.getByRole("button", { name: new RegExp(choice) }));
  expect(screen.getByRole("link").getAttribute("href")).toBe(url);
});
