// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, it, expect } from "vitest";
import { validateCopy, publishedStories } from "@/lib/site-copy";
import Stories from "./stories";
import CompareTests from "./compare-tests";
import Editor from "../admin/website/editor";
import type { TestOffer } from "@/lib/conversion-plan";
afterEach(cleanup);
const sample = {
  storyQuote1: "Kutipan simulasi",
  storyBy1: "QA",
  storyOk1: "1",
};
it.each([
  { storyOk1: "" },
  { storyOk1: "0" },
  { storyBy1: "" },
  { storyQuote1: "" },
  { storyQuote1: "qa@example.org" },
  { storyBy1: "0812 1234 5678" },
  { storyQuote1: "a".repeat(361) },
])("rejects incomplete or private submissions %s", (patch) => {
  expect(() => validateCopy("home", { ...sample, ...patch })).toThrow();
});
it("allows approved home stories only", () => {
  expect(() => validateCopy("course", sample)).toThrow();
  expect(publishedStories(validateCopy("home", sample))).toHaveLength(1);
  const { container, rerender } = render(
    <Stories copy={{ ...sample, storyOk1: "" }} />,
  );
  expect(container.innerHTML).toBe("");
  rerender(<Stories copy={sample} />);
  expect(screen.getByText(/Kutipan simulasi/)).toBeTruthy();
});
it("requires confirmation again when text changes or an old revision loads", () => {
  render(
    <Editor
      items={[]}
      pageKey="home"
      initial={{ version: 2, body: sample, previous: sample }}
    />,
  );
  fireEvent.click(screen.getByText("Testimoni peserta"));
  const check = screen.getByLabelText(
    /Izin publikasi kutipan dan nama tampilan 1/,
  ) as HTMLInputElement;
  expect(check.checked).toBe(true);
  fireEvent.change(screen.getByLabelText("Kutipan peserta 1"), {
    target: { value: "Revisi" },
  });
  expect(check.checked).toBe(false);
  fireEvent.click(check);
  fireEvent.click(screen.getByText("Pulihkan versi sebelumnya"));
  expect(check.checked).toBe(false);
});
const offers: TestOffer[] = [
  { key: "tesPersonal", count: 1, price: 650000, title: "Personal" },
  { key: "tesPasangan", count: 2, price: 1200000, title: "Berdua" },
  {
    key: "paketKeluarga",
    count: 4,
    price: 1800000,
    title: "Keluarga",
    scheme: "contoh 1",
  },
];
it("shows capacity, price per participant and a link to the selected scheme", () => {
  render(<CompareTests offers={offers} />);
  fireEvent.click(screen.getByText("Bandingkan dua paket"));
  fireEvent.change(screen.getByLabelText("Paket B"), {
    target: { value: "2" },
  });
  expect(screen.getByRole("status").textContent).toContain("3 peserta");
  expect(screen.getByText("Rp450.000")).toBeTruthy();
  expect(
    screen.getByRole("link", { name: "Lihat Keluarga" }).getAttribute("href"),
  ).toBe("/produk/layanan/paketKeluarga?paket=contoh%201");
  fireEvent.change(screen.getByLabelText("Paket A"), {
    target: { value: "2" },
  });
  expect((screen.getByLabelText("Paket B") as HTMLSelectElement).value).toBe(
    "0",
  );
});
it("hides comparison without enough options", () => {
  expect(
    render(<CompareTests offers={offers.slice(0, 1)} />).container.innerHTML,
  ).toBe("");
});
