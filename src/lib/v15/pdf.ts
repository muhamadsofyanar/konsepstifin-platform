import { PDFDocument, rgb } from "pdf-lib";
import qr from "qrcode";
import { readFile } from "node:fs/promises";
import fontkit from "@pdf-lib/fontkit";
export async function certificate(c: Record<string, unknown>) {
  const origin = new URL(
    process.env.KS_PUBLIC_URL || process.env.PLATFORM_ORIGIN!,
  );
  const template = c.ks_template as { issuer: string; signer: string };
  const pdf = await PDFDocument.create();
  pdf.registerFontkit(fontkit);
  const font = await pdf.embedFont(
    await readFile(process.cwd() + "/private/v15/regular.ttf"),
    { subset: true },
  );
  const page = pdf.addPage([842, 595]),
    green = rgb(0.03, 0.25, 0.22);
  page.drawRectangle({
    x: 18,
    y: 18,
    width: 806,
    height: 559,
    borderColor: green,
    borderWidth: 3,
  });
  page.drawRectangle({
    x: 26,
    y: 26,
    width: 790,
    height: 543,
    borderColor: rgb(0.78, 0.59, 0.25),
    borderWidth: 1,
  });
  function line(value: unknown, y: number, size: number, x = 421, w = 710) {
    const text = String(value).replace(/[\r\n\t]/g, " ");
    size = Math.min(size, w / font.widthOfTextAtSize(text, 1));
    page.drawText(text, {
      x: x - font.widthOfTextAtSize(text, size) / 2,
      y,
      font,
      size,
      color: green,
    });
  }
  const logo = await pdf.embedPng(
    await readFile(process.cwd() + "/public/stifin-konsep-wordmark.png"),
  );
  const d = logo.scaleToFit(180, 60);
  page.drawImage(logo, { x: 421 - d.width / 2, y: 488, ...d });
  line("SERTIFIKAT KELULUSAN", 429, 34);
  line("Diberikan kepada", 380, 15);
  line(c.participant_name, 324, 32);
  line("atas penyelesaian kelas dan evaluasi", 283, 15);
  line(c.program_name, 235, 25);
  line(
    new Date(String(c.issued_at)).toLocaleDateString("id-ID", {
      dateStyle: "long",
      timeZone: "Asia/Jakarta",
    }),
    191,
    14,
  );
  const code = await pdf.embedPng(
    await qr.toBuffer(new URL("/sertifikat/" + c.code, origin).href),
  );
  page.drawImage(code, { x: 76, y: 70, width: 108, height: 108 });
  line(c.code, 51, 10, 210, 335);
  if (template.signer && process.env.KS_SIGNATURE_ENABLED === "yes") {
    const image = await pdf.embedPng(
      await readFile(process.cwd() + "/private/v15/signature.png"),
    );
    const dims = image.scaleToFit(180, 65);
    page.drawImage(image, { x: 630 - dims.width / 2, y: 106, ...dims });
  }
  line(template.signer, 87, 15, 630, 320);
  line(template.issuer, 60, 13, 630, 320);
  return new Response(new Uint8Array(await pdf.save()), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="KonsepSTIFIn.pdf"',
      "Cache-Control": "private,no-store",
    },
  });
}
