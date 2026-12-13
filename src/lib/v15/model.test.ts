import { test, expect } from "vitest";
import { schema, paper, mark } from "./model";
import { certificate } from "./pdf";
import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
test("72 konfigurasi, privasi kunci dan nilai", () => {
  const all = Array.from(
    readFileSync("scripts/migrations/052-kurikulum.sql", "utf8").matchAll(
      /values\(p,'(\{.+\})'::jsonb/g,
    ),
  );
  expect(all.length).toBe(72);
  for (const [, raw] of all) {
    const c = schema.parse(JSON.parse(raw));
    expect(JSON.stringify(paper(c))).not.toContain('"key"');
    const ans = c.questions.map((q) => q.key);
    if (c.questions.some((q) => q.type === "esai")) {
      expect(mark(c, ans)).toBeNull();
      expect(mark(c, ans, [50])).toBe(75);
    } else {
      expect(mark(c, ans)).toBe(100);
      expect(
        mark(
          c,
          ans.map(() => ""),
        ),
      ).toBe(0);
    }
  }
});
test("PDF sertifikat dan QR dibuat secara lokal", async () => {
  process.env.KS_PUBLIC_URL = "https://example.test";
  const r = await certificate({
    participant_name: "QA",
    program_name: "Uji kelas",
    code: "KS-QA",
    issued_at: new Date(),
    ks_template: { issuer: "KonsepSTIFIn", signer: "" },
  });
  expect((await PDFDocument.load(await r.arrayBuffer())).getPageCount()).toBe(
    1,
  );
});
