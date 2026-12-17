"use client";
import LandingCopy from "../../components/landing-copy";
import InlineMaterials from "./inline-materials";
import Link from "next/link";
import CourseCover from "../../belajar/course-cover";
import { productPath } from "@/lib/product-links";
import { useState,useEffect,useRef } from "react";
import { countReadyCourseLessons } from "@/lib/product-readiness";
import { productSlug } from "@/lib/slug";
import { Form, Input, Notice, rupiah, type DataRow } from "../../belajar/ui";

export default function ProductEditor({
  owner,product: p,
  lessons,
  products,
  bundleItems,
  onDone,
  onCancel,
  onLessons,
  onRefresh,
}: {
  owner?:string;product: DataRow | null;
  lessons: DataRow[];
  products: DataRow[];
  bundleItems: DataRow[];
  onDone: () => void;
  onCancel: () => void;
  onLessons?: () => void;
  onRefresh: () => void;
}) {
  const [accessHeading, setAccessHeading] = useState(
    String(p?.access_heading ?? ""),
  );
  const [accessInstructions, setAccessInstructions] = useState(
    String(p?.access_instructions ?? ""),
  );
  const [panel, setPanel] = useState("basic");
  const [bundleIds, setBundleIds] = useState<number[]>(
    bundleItems
      .filter((i) => String(i.bundle_id) === String(p?.id))
      .map((i) => Number(i.course_id)),
  );
  const [coverUrl, setCoverUrl] = useState(String(p?.cover_url ?? ""));
  const [description, setDescription] = useState(String(p?.description ?? ""));
  const [title, setTitle] = useState(String(p?.title ?? ""));
  const [slug, setSlug] = useState(String(p?.slug ?? ""));
  const [manual, setManual] = useState(Boolean(p?.id));
  const [kind, setKind] = useState(String(p?.kind ?? "course"));
  const [state, setState] = useState(String(p?.state ?? "draft"));
  const [file, setFile] = useState(
    String(
      lessons.find((l) => l.kind === "file" && l.state === "published")
        ?.file_path ??
        lessons.find((l) => l.kind === "file" && l.state === "draft")
          ?.file_path ??
        "",
    ),
  );
  const [uploading, setUploading] = useState(false),
    [error, setError] = useState("");
  const [coverUploading, setCoverUploading] = useState(false),
    [coverError, setCoverError] = useState("");
  const service = Boolean(p?.source_product_key);
  const details = (p?.serviceDetails ?? {}) as DataRow;
  async function upload(selected?: File) {
    if (!selected) return;
    if (selected.size > 20 * 1024 * 1024) {
      setError("Ukuran file maksimal 20 MB.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const body = new FormData();
      body.set("file", selected);
      const r = await fetch("/api/learning/upload", { method: "POST", body });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Unggah gagal.");
      setFile(d.filePath);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unggah gagal.");
    } finally {
      setUploading(false);
    }
  }
  async function uploadCover(selected?: File) {
    if (!selected) return;
    setCoverUploading(true);
    setCoverError("");
    try {
      const body = new FormData();
      body.set("file", selected);
      const r = await fetch("/api/learning/covers", { method: "POST", body });
      const d = await r.json();
      if (!r.ok) throw new Error(d.message || "Unggah cover gagal.");
      setCoverUrl(d.coverUrl);
    } catch (e) {
      setCoverError(e instanceof Error ? e.message : "Unggah cover gagal.");
    } finally {
      setCoverUploading(false);
    }
  }
  const [previewMobile, setPreviewMobile] = useState(false);
  const [pricePreview, setPricePreview] = useState(Number(p?.price ?? 0));
  const [copyStatus, setCopyStatus] = useState("");
  const key18=owner?'product18:'+owner+':'+(p?.id??(p?.copyOf?'copy'+p.copyOf:'new')):'';
  const [saved,setSaved]=useState(''),[restore,offer]=useState(()=>{try{return Boolean(key18&&sessionStorage.getItem(key18))}catch{return false}});
  const skip=useRef(true);
  useEffect(()=>{
   if(skip.current){skip.current=false;return}
   if(!key18||restore)return;
   try{sessionStorage.setItem(key18,JSON.stringify({title,slug,description,pricePreview,coverUrl,accessHeading,accessInstructions,kind}));queueMicrotask(()=>setSaved('Draf teks dan harga tersimpan di tab ini.'))}catch{queueMicrotask(()=>setSaved('Penyimpanan lokal tidak tersedia.'))}
  },[title,slug,description,pricePreview,coverUrl,accessHeading,accessInstructions,kind,key18,restore]);
  function forget(){try{sessionStorage.removeItem(key18)}catch{}}
  function recover(){
   try{
    const d=JSON.parse(sessionStorage.getItem(key18)||'{}');
    if(typeof d.title!=='string')throw Error();
    setTitle(d.title);setSlug(d.slug);setManual(!!d.slug);setDescription(d.description);setPricePreview(d.pricePreview);setCoverUrl(d.coverUrl);setAccessHeading(d.accessHeading);setAccessInstructions(d.accessInstructions);
    if(!service)setKind(d.kind);
    offer(false)
   }catch{setSaved('Draf tidak dapat dipulihkan.')}
  }
  const publicPath = p?.state === "published" ? productPath(p) : "";
  const marketingText = [
    title,
    description,
    pricePreview > 0 ? rupiah(pricePreview) : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  async function copyMarketing() {
    try {
      await navigator.clipboard.writeText(
        marketingText +
          (publicPath
            ? "\n\n" + new URL(publicPath, window.location.origin).href
            : ""),
      );
      setCopyStatus("Disalin.");
    } catch {
      setCopyStatus("Salin teks secara manual.");
    }
  }

  const steps = [
    ["basic", kind==="ebook"?"PDF, judul & harga":"Produk & harga"],
    ["landing", "Deskripsi & sampul"],
    ["content", "Panduan akses"],
    ...(kind === "course" ? [["materials", "Modul & materi"]] : []),
    ["advanced", "Pemeriksaan"],
  ];
  const index = steps.findIndex(([id]) => id === panel);
  return (
    <div className="lr-product-builder">
      {!!p?.copyOf&&<p>Salinan dari #{String(p.copyOf)}. Simpan sebagai draf lalu tambahkan materi atau berkas sendiri. Data peserta tidak disalin.</p>}
      {restore?<aside><strong>Ada draf lokal. Pulihkan sebelum mengedit?</strong> <button type="button" onClick={recover}>Pulihkan teks dan harga</button> <button type="button" onClick={()=>{forget();offer(false)}}>Abaikan</button></aside>:<small>{saved}</small>}
      <Form
        title={p?.id ? "Edit produk #" + p.id : "Tambah produk"}
        actionName="product.save"
        disabled={uploading || coverUploading || (kind==="ebook"&&state==="published"&&!file)}
        onDone={()=>{forget();onDone()}}
        transform={(d) => ({
          ...d,
          ...(p?.id ? { id: p.id } : {}), ...(p?.copyOf?{state:"draft"}:{}),
          coverUrl,
          ...(kind === "bundle" ? { bundleCourseIds: bundleIds } : {}),
          slug: manual ? slug : "",
          price: Number(d.price),
          accessDays: d.accessDays ? Number(d.accessDays) : null,
          commissionBps: Math.round(Number(d.commissionPercent) * 100),
          attributionEnabled: d.attributionEnabled === "true",
          ...(kind === "ebook" && file ? { ebookFilePath: file } : {}),
        })}
      >
        <div className="lr-section-title">
          <p className="lr-muted">
            {service
              ? "Layanan ini terhubung dengan halaman publik, CRM, pesanan, dan komisi."
              : "Sesuaikan jenis produk. Setiap jenis mempunyai cara akses tersendiri."}
          </p>
          {!!p?.id && kind === "course" && onLessons && (
            <button type="button" className="lr-secondary" onClick={onLessons}>
              Buka materi tersimpan ({lessons.length})
            </button>
          )}
          {p && (
            <button type="button" className="lr-secondary" onClick={onCancel}>
              Batal edit
            </button>
          )}
        </div>
        <nav className="lr-builder-tabs" aria-label="Bagian editor produk">
          {steps.map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={panel === id ? "" : "lr-secondary"}
              aria-pressed={panel === id}
              onClick={() => setPanel(id)}
            >
              {label}
            </button>
          ))}
        </nav>
        <div className="lr-actions">
          {index >= 0 && (
            <strong>
              Langkah {index + 1} dari {steps.length}
            </strong>
          )}
          {index > 0 && (
            <button
              type="button"
              className="lr-secondary"
              onClick={() => setPanel(steps[index - 1][0])}
            >
              Sebelumnya
            </button>
          )}
          {index >= 0 && index < steps.length - 1 && (
            <button type="button" onClick={() => setPanel(steps[index + 1][0])}>
              Lanjut ke {steps[index + 1][1]}
            </button>
          )}
          {index < 0 && (
            <button type="button" onClick={() => setPanel("basic")}>
              Kembali ke dasar
            </button>
          )}
        </div>
        <details><summary>Opsi promosi dan komisi</summary><div className="lr-actions">
          <button
            type="button"
            className="lr-secondary"
            aria-pressed={panel === "affiliate"}
            onClick={() => setPanel("affiliate")}
          >
            Afiliasi
          </button>
          <button
            type="button"
            className="lr-secondary"
            aria-pressed={panel === "marketing"}
            onClick={() => setPanel("marketing")}
          >
            Marketing kit
          </button>
        </div></details>
        {panel === "basic" && (
          <p className="lr-muted">
            Pilih Draf untuk menyimpan tanpa menampilkan produk di katalog.
            Tombol Lanjut hanya berpindah langkah. Klik Simpan untuk menyimpan
            perubahan.
          </p>
        )}
        <section
          hidden={panel !== "basic"}
          onInvalidCapture={() => setPanel("basic")}
        >
                    {kind === "ebook" && (
            <section className="lr-upload">
              <span className="lr-eyebrow">FILE EBOOK PRIVAT</span>
              <h3>Pilih file ebook</h3>
              <p>
                PDF atau EPUB, maksimal 20 MB. Pembeli mendapat tombol unduh
                setelah akses aktif.
              </p>
              <label>
                File ebook
                <input
                  type="file"
                  accept=".pdf,.epub"
                  disabled={uploading}
                  onChange={(e) => void upload(e.target.files?.[0])}
                />
              </label>
              {uploading && <p role="status">Mengunggah ebook…</p>}
              {file && (
                <p role="status">✓ File siap: {file.split("/").pop()}</p>
              )}
              <Notice message={error} error />
              <p className="lr-muted">
                Unggah sebelum terbit. Untuk seri 9 PG gunakan Impor 10 ebook di atas. Simpan perubahan
                untuk menghubungkan file ke produk.
              </p>
            </section>)}
          <div className="lr-fields">
            <label>
              Nama produk
              <input
                name="title"
                required
                maxLength={200}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!manual) setSlug(productSlug(e.target.value));
                }}
              />
            </label>
            <label>
              Slug otomatis
              <input
                name="slug"
                maxLength={100}
                placeholder="Dibuat dari nama produk"
                value={slug}
                onChange={(e) => {
                  setManual(Boolean(e.target.value));
                  setSlug(e.target.value);
                }}
              />
              <small className="lr-muted">
                {manual
                  ? "Slug khusus. Kosongkan untuk kembali otomatis."
                  : "Server membuat slug unik saat disimpan, termasuk jika nama sama."}
              </small>
            </label>
            <label>
              Jenis
              <select
                name="kind"
                value={kind}
                disabled={service}
                onChange={(e) => {
                  const next = e.target.value;
                  setKind(next);
                }}
              >
                <option value="course">E-course</option>
                <option value="ebook">Ebook</option>
                <option value="webinar">Webinar</option>
                <option value="consultation">
                  {service ? "Layanan tes / promotor" : "Konsultasi"}
                </option>
                <option value="bundle">Membership / bundel</option>
              </select>
              {service && (
                <input type="hidden" name="kind" value="consultation" />
              )}
            </label>
            <label>
              Status
              <select
                name="state" disabled={!!p?.copyOf}
                value={state}
                onChange={(e) => setState(e.target.value)}
              >
                <option value="draft">Draf</option>
                <option value="published">Terbit</option>
                <option value="archived">Arsip</option>
              </select>
            </label>
          </div>
        </section>
        <section
          hidden={panel !== "basic"}
          onInvalidCapture={() => setPanel("basic")}
        >
          <div className="lr-fields">
            <label>
              Harga Rupiah
              <input
                name="price"
                type="number"
                min="0"
                required
                value={pricePreview}
                onChange={(e) => setPricePreview(Number(e.target.value))}
              />
            </label>
            {!service && (
              <label>
                Alur checkout berbayar
                <select
                  name="checkoutMode"
                  defaultValue={String(p?.checkout_mode ?? "choice")}
                >
                  <option value="choice">Pilihan bayar sekarang / nanti</option>
                  <option value="direct">Langsung ke pembayaran</option>
                  <option value="later">Buat pesanan dahulu</option>
                </select>
                <small className="lr-muted">
                  Produk gratis tetap langsung aktif. Layanan lama tetap melalui
                  formulir.
                </small>
              </label>
            )}
            <Input
              name="accessDays"
              label="Masa akses hari (kosong = tanpa batas)"
              type="number"
              required={false}
              defaultValue={String(p?.access_days ?? "")}
            />
          </div>
        </section>
        <section
          hidden={panel !== "content"}
          onInvalidCapture={() => setPanel("content")}
        >
          {!service && (
            <div className="lr-card">
              <h3>Konten halaman akses</h3>
              <label>
                Judul sambutan
                <input
                  name="accessHeading"
                  maxLength={200}
                  value={accessHeading}
                  onChange={(e) => setAccessHeading(e.target.value)}
                />
              </label>
              <label>
                Petunjuk peserta
                <textarea
                  name="accessInstructions"
                  maxLength={5000}
                  value={accessInstructions}
                  onChange={(e) => setAccessInstructions(e.target.value)}
                />
              </label>
              <p className="lr-muted">
                Hanya ditampilkan dalam ruang materi dengan akses aktif. Jangan
                masukkan kata sandi atau data pribadi.
              </p>
              <section className="lr-access-copy">
                <h3>{accessHeading || "Selamat datang"}</h3>
                <p>{accessInstructions || "Petunjuk belum diisi."}</p>
              </section>
            </div>
          )}
          <div className="lr-card">
            <h3>Alur akses pembeli</h3>
            <p>
              {service
                ? "Pendaftaran → koordinasi layanan"
                : kind === "ebook"
                  ? "Checkout → akses aktif → unduh ebook"
                  : kind === "course"
                    ? "Checkout → akses aktif → ruang belajar"
                    : kind === "bundle"
                      ? "Checkout → akses aktif → daftar kelas"
                      : "Checkout → koordinasi jadwal"}
            </p>
            <p className="lr-muted">
              Pratinjau alur, bukan pemberian akses. Hak akses tetap diperiksa
              server.
            </p>
            <Link href="/belajar?tab=classes">
              Buka area akses akun sendiri →
            </Link>
          </div>
          {kind === "bundle" && (
            <fieldset className="lr-card">
              <legend>Isi paket membership ({bundleIds.length} kelas)</legend>
              <p className="lr-muted">
                Pilih kelas untuk paket. Draf tetap tidak dijual.
              </p>
              {products
                .filter(
                  (c) =>
                    c.kind === "course" &&
                    !c.source_product_key &&
                    c.state !== "archived",
                )
                .map((c) => (
                  <label key={String(c.id)}>
                    <input
                      type="checkbox"
                      checked={bundleIds.includes(Number(c.id))}
                      onChange={(e) =>
                        setBundleIds((old) =>
                          e.target.checked
                            ? [...old, Number(c.id)]
                            : old.filter((id) => id !== Number(c.id)),
                        )
                      }
                    />
                    {String(c.title)} · {String(c.state)}
                  </label>
                ))}
            </fieldset>
          )}
        </section>
        <section
          hidden={panel !== "landing"}
          onInvalidCapture={() => setPanel("landing")}
        >
          <label>
            URL cover produk (HTTPS atau hasil unggah)
            <input
              type="text"
              value={coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://…"
              maxLength={2000}
            />
            <small className="lr-muted">
              Gunakan gambar publik yang Anda miliki. Kosongkan untuk cover
              otomatis.
            </small>
          </label>
          <label>
            Unggah cover (JPG, PNG, WebP; maksimal 5 MB)
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.webp"
              disabled={coverUploading}
              onChange={(e) => void uploadCover(e.target.files?.[0])}
            />
          </label>
          {coverUploading && <p role="status">Mengunggah cover...</p>}
          <Notice message={coverError} error />
          <div className="lr-actions">
            <button
              type="button"
              className="lr-secondary"
              onClick={() => setCoverUrl("")}
            >
              Hapus cover
            </button>
            <button
              type="button"
              className="lr-secondary"
              onClick={() =>
                setDescription((old) =>
                  old ? old + "\n\nManfaat:\n- " : "Manfaat:\n- ",
                )
              }
            >
              Tambah bagian manfaat
            </button>
            <button
              type="button"
              className="lr-secondary"
              onClick={() =>
                setDescription((old) => old + "\n\nUntuk siapa:\n- ")
              }
            >
              Tambah sasaran peserta
            </button>
          </div>
        </section>
        <section
          hidden={panel !== "landing"}
          onInvalidCapture={() => setPanel("landing")}
        >
          <label>
            Deskripsi salespage
            <textarea
              name="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              maxLength={20000}
            />
          </label>
          <div className="lr-actions">
            {[
              "Manfaat",
              "Untuk siapa",
              "Cara mengikuti",
              "Pertanyaan umum",
            ].map((label) => (
              <button
                key={label}
                type="button"
                className="lr-secondary"
                onClick={() =>
                  setDescription((old) => old + "\n\n" + label + ":\n")
                }
              >
                + {label}
              </button>
            ))}
          </div>
          <div className="lr-actions">
            <button
              type="button"
              className="lr-secondary"
              onClick={() => setPreviewMobile(false)}
            >
              Desktop
            </button>
            <button
              type="button"
              className="lr-secondary"
              onClick={() => setPreviewMobile(true)}
            >
              Mobile
            </button>
          </div>
          <details
            className="lr-card lr-offer-preview"
            style={{
              maxWidth: previewMobile ? 375 : undefined,
              marginInline: "auto",
            }}
            open
          >
            <summary>Pratinjau kartu produk dan penawaran</summary>
 {!service&&<div><strong>Periksa sebelum membagikan</strong>
 <ul><li>{coverUrl?'Sampul khusus dipilih':'Masih memakai sampul bawaan'}</li>
 <li>{description.trim()?description.trim().length+' karakter deskripsi':'Tambahkan deskripsi produk'}</li>
 <li>{pricePreview>0?'Berbayar':'Periksa apakah akses memang gratis'}</li></ul>
 {owner&&p?.id!=null&&<Link href={'/admin/website?produk='+p.id} target="_blank">Atur manfaat, FAQ dan SEO di tab baru →</Link>}</div>}
            <CourseCover
              key={coverUrl}
              coverUrl={coverUrl}
              title={title || "Nama produk"}
              kind={kind}
              service={service}
            />
            <h3>{title || "Nama produk"}</h3>
            <strong>
              {pricePreview > 0
                ? rupiah(pricePreview)
                : service
                  ? "Hubungi pengelola"
                  : "Gratis"}
            </strong>
            <LandingCopy copy={description || "Deskripsi belum diisi."} />
            {p?.state === "published" && (
              <Link
                href={productPath(p)}
                target="_blank"
                rel="noopener noreferrer"
              >
                Buka halaman publik ↗
              </Link>
            )}
          </details>
          {service && (
            <>
              <div className="lr-fields">
                <Input
                  name="eyebrow"
                  label="Label layanan"
                  defaultValue={String(details.eyebrow ?? "")}
                />
                <Input
                  name="priceNote"
                  label="Catatan harga / jumlah peserta"
                  defaultValue={String(
                    details.priceNote ?? p?.price_note ?? "",
                  )}
                  required={false}
                  maxLength={500}
                />
              </div>
              <label>
                Manfaat layanan (satu per baris)
                <textarea
                  name="featuresText"
                  maxLength={20000}
                  defaultValue={
                    Array.isArray(details.features)
                      ? details.features.join("\n")
                      : ""
                  }
                />
              </label>
              <label>
                Bonus (satu per baris)
                <textarea
                  name="bonusesText"
                  maxLength={20000}
                  defaultValue={
                    Array.isArray(details.bonuses)
                      ? details.bonuses.join("\n")
                      : ""
                  }
                />
              </label>
            </>
          )}
        </section>
        <section
          hidden={panel !== "content"}
          onInvalidCapture={() => setPanel("content")}
        >
          {kind === "ebook" ? (null
          ) : (
            <p className="lr-inline-notice">
              {kind === "course"
                ? "Setelah disimpan, susun modul, video, teks, dan latihan di menu Modul & materi."
                : kind === "bundle"
                  ? "Terbitkan semua kelas dan materi paket sebelum menjual membership."
                  : "Koordinasi jadwal dan pelaksanaan dilakukan pengelola. Produk ini tidak otomatis memberikan sertifikat kelas."}
            </p>
          )}
        </section>
        <section hidden={panel !== "materials"}>
          <p className="lr-muted">
            {!!p?.id && kind === "course"
              ? "Materi disimpan secara terpisah dari informasi produk melalui API yang sama. Editor materi tersedia di bawah."
              : "Simpan produk e-course terlebih dahulu untuk mengelola materi."}
          </p>
        </section>
        <section
          hidden={panel !== "affiliate"}
          onInvalidCapture={() => setPanel("affiliate")}
        >
          <div className="lr-fields">
            <label>
              Kebijakan atribusi
              <select
                name="attributionEnabled"
                defaultValue={p?.attribution_enabled ? "true" : "false"}
              >
                <option value="false">Nonaktif</option>
                <option value="true">
                  Aktifkan referral dan komisi produk
                </option>
              </select>
            </label>
            <label>
              Komisi penjualan (%)
              <input
                name="commissionPercent"
                type="number"
                min="0"
                max="100"
                step="0.01"
                defaultValue={Number(p?.commission_bps ?? 0) / 100}
                required
              />
            </label>
          </div>
          <p className="lr-muted">
            Komisi mengikuti pembayaran lunas, bukan sekadar klik. Aturan
            disimpan saat pesanan dibuat. Refund dicatat sebagai koreksi komisi.
          </p>
        </section>
        <section hidden={panel !== "marketing"}>
          <h3>Materi promosi</h3>
          <p className="lr-muted">
            Salinan berdasarkan perubahan editor saat ini. Tautan publik hanya
            tersedia untuk produk yang sudah terbit.
          </p>
          <textarea readOnly value={marketingText} />
          <button type="button" onClick={() => void copyMarketing()}>
            Salin materi promosi
          </button>
          <Notice message={copyStatus} />
          <p>
            <Link href="/akun/mitra?tab=products">
              Buka Marketing Kit mitra untuk tautan referral pribadi →
            </Link>
          </p>
        </section>
        <section hidden={panel !== "advanced"}>
          <h3>Pemeriksaan sebelum simpan</h3>
          <ul>
            <li>Nama: {title.trim() ? "Terisi" : "Belum diisi"}</li>
            <li>Deskripsi: {description.trim() ? "Terisi" : "Belum diisi"}</li>
            <li>Cover: {coverUrl ? "Khusus" : "Otomatis"}</li>
            <li>Status pilihan: {state}</li>
            {kind === "course" && (
              <li>
                Judul materi terbit berisi: {countReadyCourseLessons(lessons)} /
                target editorial 7
              </li>
            )}
            {kind === "ebook" && (
              <li>File: {file ? "Tercatat" : "Belum dipilih"}</li>
            )}
          </ul>
          <p className="lr-muted">
            Pemeriksaan editorial tidak mengubah status publikasi.
          </p>
        </section>
      </Form>
      {!!p?.id && kind === "course" && (
        <div hidden={panel !== "materials"}>
          <InlineMaterials
            product={p}
            lessons={lessons}
            onRefresh={onRefresh}
          />
        </div>
      )}
    </div>
  );
}
