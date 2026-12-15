import { expect, it } from "vitest";
import { validateCopy } from "./site-copy";
import { workbook } from "./workbook";
it("normalizes public contact and removes empty fields", () => {
  expect(validateCopy("home", { phone: "0812-3456-7890", intro: " " })).toEqual(
    { phone: "6281234567890" },
  );
});
it("accepts only uploaded banners and requires alt text", () => {
  expect(() =>
    validateCopy("home", { banner: "https://example.test/x.png", alt: "X" }),
  ).toThrow();
  expect(() => validateCopy("home", { mobile: "/pg19/Ti.webp" })).toThrow();
  expect(
    validateCopy("home", { mobile: "/pg19/Ti.webp", alt: "Buku Ti" }).alt,
  ).toBe("Buku Ti");
});
it("prevents changes to prices, partial exercises, long headlines and unmatched FAQ", () => {
  for (const v of [{ price: "1" }, { goal: "Satu" }, { question: "Apa?" }])
    expect(() => validateCopy("course", v)).toThrow();
  expect(() => validateCopy("home", { headline: "x".repeat(66) })).toThrow();
});
it("offers eleven nonempty distinct lessons in the three audited classes", () => {
  const all = [
    "Akses Couple",
    "Akses Business & Career",
    "Persiapan WSL 1",
  ].flatMap((title) => workbook(title) ?? []);
  expect(new Set(all.map(([t]) => t)).size).toBe(11);
  expect(all.every(([, body]) => body.length > 100)).toBe(true);
  expect(workbook("constructor")).toBeNull();
});
