import { crc32, deflateRawSync } from "node:zlib";

// Minimal OpenXML workbook. Inline strings prevent spreadsheet formula evaluation.
function archive(files: Record<string, string>) {
  const parts: Buffer[] = [],
    directory: Buffer[] = [];
  let offset = 0;
  for (const [path, xml] of Object.entries(files)) {
    const name = Buffer.from(path),
      raw = Buffer.from(xml),
      data = deflateRawSync(raw);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50);
    h.writeUInt16LE(20, 4);
    h.writeUInt16LE(8, 8);
    h.writeUInt16LE(33, 12);
    h.writeUInt32LE(crc32(raw), 14);
    h.writeUInt32LE(data.length, 18);
    h.writeUInt32LE(raw.length, 22);
    h.writeUInt16LE(name.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50);
    c.writeUInt16LE(20, 4);
    h.copy(c, 6, 4);
    c.writeUInt32LE(offset, 42);
    directory.push(c, name);
    parts.push(h, name, data);
    offset += h.length + name.length + data.length;
  }
  const index = Buffer.concat(directory),
    end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length / 2, 8);
  end.writeUInt16LE(directory.length / 2, 10);
  end.writeUInt32LE(index.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...parts, index, end]);
}
const xml = (v: unknown) =>
  String(v ?? "")
    .replace(/[^\t\n\r\u0020-\ud7ff\ue000-\ufffd\u{10000}-\u{10ffff}]/gu, "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
export function memberWorkbook(rows: readonly Record<string, unknown>[]) {
  const rel =
    "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  const main = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
  const link = (kind: string, target: string) =>
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${kind}" Target="${target}"/></Relationships>`;
  const values = [
    [
      "Nama",
      "Email",
      "Terdaftar (WIB)",
      "Izin email",
      "Akses",
      "Status tes",
      "Verifikasi",
    ],
    ...rows.map((r) => [
      r.display_name,
      r.email,
      new Date(String(r.created_at)).toLocaleString("id-ID", {
        timeZone: "Asia/Jakarta",
      }),
      r.marketing,
      r.access_kind,
      r.test_state,
      r.verified_at ? "Ya" : "Belum",
    ]),
  ];
  const data = values
    .map(
      (row, i) =>
        '<row r="' +
        (i + 1) +
        '">' +
        row
          .map(
            (v, j) =>
              '<c r="' +
              String.fromCharCode(65 + j) +
              (i + 1) +
              '" t="inlineStr"><is><t xml:space="preserve">' +
              xml(v) +
              "</t></is></c>",
          )
          .join("") +
        "</row>",
    )
    .join("");
  return archive({
    "[Content_Types].xml":
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    "_rels/.rels": link("officeDocument", "xl/workbook.xml"),
    "xl/workbook.xml": `<workbook xmlns="${main}" xmlns:r="${rel}"><sheets><sheet name="Member" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    "xl/_rels/workbook.xml.rels": link("worksheet", "worksheets/sheet1.xml"),
    "xl/worksheets/sheet1.xml": `<worksheet xmlns="${main}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="28" customWidth="1"/><col min="2" max="2" width="38" customWidth="1"/><col min="3" max="3" width="26" customWidth="1"/><col min="4" max="7" width="18" customWidth="1"/></cols><sheetData>${data}</sheetData><autoFilter ref="A1:G${values.length}"/></worksheet>`,
  });
}
