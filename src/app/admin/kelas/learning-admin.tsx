"use client";
import CourseCover from '../../belajar/course-cover';
import LessonPlan from './lesson-plan';
import Workbook from './workbook';
import {practiceFor} from '@/lib/practice20';
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  query,
  action,
  Form,
  Input,
  Table,
  Notice,
  type DataRow,
  RowSelect,
  AccountSelect,
  EmptyState,
  StatusBadge,
  rupiah,
} from "../../belajar/ui";
import { productPath } from "@/lib/product-links";
import PgImport from "./pg-import";
import ProductEditor from "./product-editor";
import { editorialMarker, productReadiness } from "@/lib/product-readiness";
import { isWorkshop } from "@/lib/workshop";
import { courseDraftBody } from "@/lib/course-draft";
import { statusLabel } from "@/lib/portal-ui";
const num = (d: DataRow, fields: string[]) =>
  Object.fromEntries(
    Object.entries(d).map(([k, v]) => [k, fields.includes(k) ? Number(v) : v]),
  );
export default function LearningAdmin({
  canImport,owner,initialSection = "overview",
}: {
  canImport?:boolean;owner?:string; initialSection?: string;
}) {
  const sections = [
    ["overview", "Ringkasan"],
    ["products", "Semua produk"],
    ["courses", "E-course"],
    ["lessons", "Modul & materi"],
    ["students", "Peserta & akses"],
    ["promotions", "Kupon"],
    ["finance", "Komisi & pencairan"],
    ["certificates", "Sertifikat"],
    ["support", "Bantuan peserta"],
    ["system", "Status sistem"],
  ];
  const [now]=useState(Date.now); const [tab, setTab] = useState(
      sections.some(([id]) => id === initialSection)
        ? initialSection
        : "overview",
    ),
    [loading, setLoading] = useState(true),
    [setup, setSetup] = useState<{
      ready: boolean;
      missing: string[];
    } | null>(null);
  // Keep unsaved forms mounted after the first visit.
  const [visited,remember]=useState<string[]>([]);
  function navigate(id: string) {
    if(tab)remember(old=>old.includes(tab)?old:[...old,tab]);
    setTab(id);
    if (typeof window !== "undefined") {
      const u = new URL(window.location.href);
      u.hash="";
      u.searchParams.set("section", id);
      window.history.replaceState(null, "", u);
    }
  }
  const [data, setData] = useState<Record<string, DataRow[]>>({}),
    [error, setError] = useState(""),
    [editing, setEditing] = useState<DataRow | null>(null),
    [lessonEditing, setLessonEditing] = useState<DataRow | null>(null),
    [busy, setBusy] = useState(false);
  async function load() {
    try {
      setData(await query("view=admin"));
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat.");
      void query("view=setup")
        .then(setSetup)
        .catch(() => {});
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    let active = true;
    query("view=admin")
      .then((d) => {
        if (active) setData(d);
      })
      .catch((e) => {
        if (active) {
          setError(e instanceof Error ? e.message : "Gagal memuat.");
          void query("view=setup")
            .then((d) => {
              if (active) setSetup(d);
            })
            .catch(() => {});
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);
  const [catalog28,setCatalog28]=useState<DataRow[] | "error" | null>(null);
  useEffect(()=>{
    if(tab!=="products"||!data.products)return;
    let active=true;
    queueMicrotask(()=>{if(active)setCatalog28(null)});
    query("view=catalog").then(result=>{
      if(active)setCatalog28(Array.isArray(result.products)?result.products:"error");
    }).catch(()=>{if(active)setCatalog28("error")});
    return ()=>{active=false};
  },[data.products,tab]);
  function publicPrice(p:DataRow){
    if(!p.source_product_key)return null;
    if(!catalog28)return "Memeriksa katalog…";
    if(catalog28==="error")return "Harga publik belum terverifikasi";
    const item=catalog28.find(x=>x.source_product_key===p.source_product_key);
    if(!item)return "Tidak ditemukan di katalog publik";
    return "Katalog " + rupiah(Number(item.price)) + (item.price_note?" · "+String(item.price_note):"");
  }
  const products = data.products ?? [];
  const supportsLessons = (p: DataRow) =>
    !p.source_product_key || isWorkshop(p.source_product_key);
  const selectProduct = (includeWorkshops = false) => (
    <label>
      Produk
      <select name="productId" required>
        {products
          .filter(
            (p) =>
              !p.source_product_key ||
              (includeWorkshops && isWorkshop(p.source_product_key)),
          )
          .map((p) => (
            <option key={String(p.id)} value={String(p.id)}>
              {String(p.title)} (#{String(p.id)})
            </option>
          ))}
      </select>
    </label>
  );
  const person = <AccountSelect name="userId" rows={data.users ?? []} />;
  const [notice, setNotice] = useState(""),
    [productSearch, setProductSearch] = useState(""),
    [productFilter, setProductFilter] = useState("all");
  async function remove(entity: "product" | "lesson", row: DataRow) {
    if (
      (entity==="lesson" && lessonEditing?.id===row.id && !canReplaceLesson()) ||
      !window.confirm(
        `Arsipkan “${row.title}”? Data dan riwayat tetap tersimpan.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const r = await action({ action: entity + ".delete", id: row.id });
      setNotice(r.message);
      if (entity === "product") setEditing(null);
      else if (lessonEditing?.id === row.id) {
        setLessonChanged(false);
        setLessonEditing(null);
        setLessonFile("");
        setLessonUploadError("");
      }
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengarsipkan.");
    } finally {
      setBusy(false);
    }
  }
  const [publication, setPublication] = useState("all");
  const [priceFilter, setPriceFilter] = useState("all");
  const [productSort, setProductSort] = useState("default");
  const [reviewOnly, setReviewOnly] = useState(false);
  const [lessonProduct, setLessonProduct] = useState("all");
  const [lessonOrigin,setLessonOrigin] = useState("courses");
  const lessonTrigger = useRef<HTMLElement | null>(null);
  const [lessonChanged, setLessonChanged] = useState(false);
  const [lessonSaving, setLessonSaving] = useState(false);
  useEffect(()=>{
    if(!lessonChanged) return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue=true;};
    window.addEventListener("beforeunload", warn);
    return ()=>window.removeEventListener("beforeunload",warn);
  },[lessonChanged]);
  function canReplaceLesson() {
    return !lessonSaving && !lessonUploading && (!lessonChanged ||
      window.confirm("Perubahan materi belum disimpan. Buang perubahan dan lanjutkan?"));
  }
  function returnToProducts() {
    const trigger=lessonTrigger.current;
    navigate(lessonOrigin);
    requestAnimationFrame(()=>{
      if(trigger?.isConnected && !trigger.closest("[hidden]")){
        trigger.focus({preventScroll:true});
        trigger.scrollIntoView?.({block:"center"});
      } else document.querySelector(".lr-workspace")?.scrollIntoView?.();
    });
  }
  const [flaggedOnly,setFlaggedOnly]=useState(false);
  const [lessonSearch, setLessonSearch] = useState("");
  const [gallery,showGallery]=useState(false);
  const [broken,markBroken]=useState<Record<string,string>>({});
  const [quality,setQuality]=useState("all");
  const qualityFlags=(p:DataRow)=>p.source_product_key||p.state==="archived"?[]:[
    broken[String(p.id)]&&broken[String(p.id)]===p.cover_url?'Gagal memuat sampul':'',
    !String(p.cover_url??"").trim()?"Sampul otomatis":"",
    !String(p.description??"").trim()?"Tanpa deskripsi":"",
    p.kind==="course"&&productLessons(p.id).some(x=>x.state==="draft")?"Ada draf":""
  ].filter(Boolean);
  const [missingOnly, setMissingOnly] = useState(false);
  const [selectedLessons, setSelectedLessons] = useState<string[]>([]);
  const [bulkUrl, setBulkUrl] = useState("");
  const countLessons = (id: unknown) =>
    (data.lessons ?? []).filter(
      (l) =>
        String(l.product_id) === String(id) &&
        (l.state === "published" ||
          (products.find((p) => String(p.id) === String(id))?.state ===
            "draft" &&
            l.state === "draft")),
    ).length;
  const productKind = (p: DataRow) =>
    p.source_product_key ? "service" : String(p.kind);
  const kinds = [
    ["service", "Layanan"],
    ["ebook", "Ebook"],
    ["course", "E-course"],
    ["bundle", "Membership / bundel"],
    ["webinar", "Webinar"],
    ["consultation", "Konsultasi"],
  ];
  const productLessons = (id: unknown) =>
    (data.lessons ?? []).filter((l) => String(l.product_id) === String(id));
  const bundleCourses = (id: unknown) =>
    (data.bundleItems ?? []).filter((i) => String(i.bundle_id) === String(id));
  function contentSummary(p: DataRow) {
    const rows = productLessons(p.id);
    switch (productKind(p)) {
      case "course":
        return `${rows.filter((l) => l.state === "published").length} terbit / ${rows.filter((l) => l.state === "draft").length} draf · target 7`;
      case "ebook":
        return rows.some(
          (l) => l.kind === "file" && l.file_path && l.state === "published",
        )
          ? "File tercatat (belum cek fisik)"
          : "File belum tercatat";
      case "bundle":
        return `${bundleCourses(p.id).length} kelas penyusun`;
      case "service":
        return "Informasi layanan";
      case "webinar":
        return "Periksa jadwal dan rekaman";
      case "consultation":
        return "Periksa jadwal dan durasi";
      default:
        return "Periksa jenis produk";
    }
  }
  const readiness = (p: DataRow) =>
    productReadiness(p, data.lessons ?? [], data.bundleItems ?? []);
  function exportInventory(selectedOnly=false) {
    const cell = (v: unknown) =>
      '"' +
      String(v ?? "")
        .replace(/^[=+@\-\t\r]/, "'$&")
        .replace(/"/g, '""') +
      '"';
    const rows = [
      ["ID", "Produk", "Jenis", "Status", "Harga", "Isi", "Catatan editorial","Pemeriksaan visual","Halaman publik"],
      ...(selectedOnly?filteredProducts:products).map((p) => [
        p.id,
        p.title,
        productKind(p),
        p.state,
        p.price,
        contentSummary(p),
        readiness(p).join("; "),
        qualityFlags(p).filter(Boolean).join("; "),
        p.state==="published"?new URL(productPath(p),window.location.origin).href:"",
      ]),
    ];
    const url = URL.createObjectURL(
      new Blob(
        ["\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n")],
        { type: "text/csv;charset=utf-8" },
      ),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "inventaris-produk.csv";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function bulkVideo() {
    const rows = visibleLessons.filter(
      (l) =>
        selectedLessons.includes(String(l.id)) &&
        l.kind === "video" &&
        l.state !== "archived",
    );
    if (
      !rows.length ||
      !bulkUrl.startsWith("https://") ||
      !window.confirm(`Ganti video ${rows.length} materi terpilih?`)
    )
      return;
    setBusy(true);
    setError("");
    let completed = 0;
    try {
      for (const l of rows) {
        await action({
          action: "lesson.save",
          id: l.id,
          productId: l.product_id,
          module: l.module,
          title: l.title,
          kind: l.kind,
          body: l.body,
          url: bulkUrl,
          filePath: l.file_path,
          position: l.position,
          unlockDays: l.unlock_days,
          required: l.required,
          preview: l.preview,
          state: l.state,
        });
        completed++;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengganti video.");
    } finally {
      await load();
      setNotice(`${completed}/${rows.length} video diperbarui.`);
      setSelectedLessons([]);
      setBusy(false);
    }
  }
  async function publishSelectedDrafts() {
    const rows = visibleLessons.filter(
      (l) => selectedLessons.includes(String(l.id)) && l.state === "draft",
    );
    if (
      busy ||
      lessonProduct === "all" ||
      !rows.length ||
      !window.confirm(
        `Terbitkan ${rows.length} materi draf yang sudah Anda tinjau?`,
      )
    )
      return;
    setBusy(true);
    setError("");
    let completed = 0;
    let failure = "";
    if(rows.some(l=>editorialMarker(l.body)||(l.kind==="text"&&!String(l.body??"").trim()))){
      setError("Pilihan memuat draf editorial atau teks kosong. Tinjau sebelum terbit.");
      setBusy(false);
      return;
    }
    try {
      for (const l of rows) {
        await action({
          action: "lesson.save",
          id: l.id,
          productId: l.product_id,
          module: l.module,
          title: l.title,
          kind: l.kind,
          body: l.body,
          url: l.url,
          filePath: l.file_path,
          position: l.position,
          unlockDays: l.unlock_days,
          required: l.required,
          preview: l.preview,
          state: "published",
        });
        completed++;
      }
    } catch (e) {
      failure = e instanceof Error ? e.message : "Publikasi gagal.";
    } finally {
      await load();
      if (failure) setError(failure);
      setNotice(
        `${completed}/${rows.length} materi diterbitkan. Status produk tidak berubah.`,
      );
      setSelectedLessons([]);
      setBusy(false);
    }
  }
  async function duplicateLesson(l: DataRow) {
    if (busy || !window.confirm(`Salin materi “${l.title}” sebagai draf?`))
      return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const position =
        Math.max(
          0,
          ...(data.lessons ?? [])
            .filter((x) => String(x.product_id) === String(l.product_id))
            .map((x) => Number(x.position) || 0),
        ) + 1;
      await action({
        action: "lesson.save",
        productId: l.product_id,
        module: l.module,
        title: String(l.title).slice(0, 180) + " (salinan)",
        kind: l.kind,
        body: l.body,
        url: l.url,
        filePath: l.file_path,
        position,
        unlockDays: l.unlock_days,
        required: l.required,
        preview: false,
        state: "draft",
      });
      await load();
      setNotice("Salinan draf dibuat.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyalin materi.");
    } finally {
      setBusy(false);
    }
  }
  const selectedCourse = products.find(
    (p) =>
      String(p.id) === lessonProduct &&
      p.kind === "course" &&
      !p.source_product_key &&
      p.state !== "archived",
  );
  const activeCourseLessons = productLessons(lessonProduct).filter(
    (l) => l.state === "draft" || l.state === "published",
  );
  const missingDrafts = Math.max(0, 7 - activeCourseLessons.length);
  const curriculum: Record<string, string[]> = {
    "mengenal konsep stifin": [
      "Pengertian STIFIn",
      "Tujuan penggunaan",
      "Istilah utama",
      "Lima mesin kecerdasan",
      "Sembilan personaliti",
      "Batas interpretasi",
      "Refleksi penggunaan",
    ],
    "mengenal 5 mesin kecerdasan": [
      "Peta lima mesin",
      "Sensing",
      "Thinking",
      "Intuiting",
      "Feeling",
      "Insting",
      "Perbandingan tanpa pelabelan",
    ],
    "mengenal 9 personal genetic": [
      "Pengantar personaliti",
      "Si dan Se",
      "Ti dan Te",
      "Ii dan Ie",
      "Fi dan Fe",
      "In",
      "Refleksi perbedaan",
    ],
    "memahami hasil tes stifin": [
      "Membaca laporan",
      "Istilah hasil",
      "Pertanyaan untuk promotor",
      "Observasi kebiasaan",
      "Batas kesimpulan",
      "Rencana pengembangan",
      "Evaluasi",
    ],
    "mengenal sensing": [
      "Istilah Sensing dalam STIFIn",
      "Posisi Sensing dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Sensing",
      "Observasi belajar terkait Sensing",
      "Komunikasi dan refleksi Sensing",
      "Eksplorasi aktivitas dan pekerjaan Sensing",
      "Rencana pengembangan dan batas interpretasi Sensing",
    ],
    "mengenal thinking": [
      "Istilah Thinking dalam STIFIn",
      "Posisi Thinking dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Thinking",
      "Observasi belajar terkait Thinking",
      "Komunikasi dan refleksi Thinking",
      "Eksplorasi aktivitas dan pekerjaan Thinking",
      "Rencana pengembangan dan batas interpretasi Thinking",
    ],
    "mengenal intuiting": [
      "Istilah Intuiting dalam STIFIn",
      "Posisi Intuiting dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Intuiting",
      "Observasi belajar terkait Intuiting",
      "Komunikasi dan refleksi Intuiting",
      "Eksplorasi aktivitas dan pekerjaan Intuiting",
      "Rencana pengembangan dan batas interpretasi Intuiting",
    ],
    "mengenal feeling": [
      "Istilah Feeling dalam STIFIn",
      "Posisi Feeling dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Feeling",
      "Observasi belajar terkait Feeling",
      "Komunikasi dan refleksi Feeling",
      "Eksplorasi aktivitas dan pekerjaan Feeling",
      "Rencana pengembangan dan batas interpretasi Feeling",
    ],
    "mengenal insting": [
      "Istilah Insting dalam STIFIn",
      "Posisi Insting dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Insting",
      "Observasi belajar terkait Insting",
      "Komunikasi dan refleksi Insting",
      "Eksplorasi aktivitas dan pekerjaan Insting",
      "Rencana pengembangan dan batas interpretasi Insting",
    ],
    "mengenal si": [
      "Istilah Si dalam STIFIn",
      "Posisi Si dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Si",
      "Observasi belajar terkait Si",
      "Komunikasi dan refleksi Si",
      "Eksplorasi aktivitas dan pekerjaan Si",
      "Rencana pengembangan dan batas interpretasi Si",
    ],
    "mengenal se": [
      "Istilah Se dalam STIFIn",
      "Posisi Se dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Se",
      "Observasi belajar terkait Se",
      "Komunikasi dan refleksi Se",
      "Eksplorasi aktivitas dan pekerjaan Se",
      "Rencana pengembangan dan batas interpretasi Se",
    ],
    "mengenal ti": [
      "Istilah Ti dalam STIFIn",
      "Posisi Ti dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Ti",
      "Observasi belajar terkait Ti",
      "Komunikasi dan refleksi Ti",
      "Eksplorasi aktivitas dan pekerjaan Ti",
      "Rencana pengembangan dan batas interpretasi Ti",
    ],
    "mengenal te": [
      "Istilah Te dalam STIFIn",
      "Posisi Te dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Te",
      "Observasi belajar terkait Te",
      "Komunikasi dan refleksi Te",
      "Eksplorasi aktivitas dan pekerjaan Te",
      "Rencana pengembangan dan batas interpretasi Te",
    ],
    "mengenal ii": [
      "Istilah Ii dalam STIFIn",
      "Posisi Ii dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Ii",
      "Observasi belajar terkait Ii",
      "Komunikasi dan refleksi Ii",
      "Eksplorasi aktivitas dan pekerjaan Ii",
      "Rencana pengembangan dan batas interpretasi Ii",
    ],
    "mengenal ie": [
      "Istilah Ie dalam STIFIn",
      "Posisi Ie dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Ie",
      "Observasi belajar terkait Ie",
      "Komunikasi dan refleksi Ie",
      "Eksplorasi aktivitas dan pekerjaan Ie",
      "Rencana pengembangan dan batas interpretasi Ie",
    ],
    "mengenal fi": [
      "Istilah Fi dalam STIFIn",
      "Posisi Fi dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Fi",
      "Observasi belajar terkait Fi",
      "Komunikasi dan refleksi Fi",
      "Eksplorasi aktivitas dan pekerjaan Fi",
      "Rencana pengembangan dan batas interpretasi Fi",
    ],
    "mengenal fe": [
      "Istilah Fe dalam STIFIn",
      "Posisi Fe dalam kerangka STIFIn",
      "Pertanyaan tentang hasil Fe",
      "Observasi belajar terkait Fe",
      "Komunikasi dan refleksi Fe",
      "Eksplorasi aktivitas dan pekerjaan Fe",
      "Rencana pengembangan dan batas interpretasi Fe",
    ],
    "mengenal in": [
      "Istilah In dalam STIFIn",
      "Posisi In dalam kerangka STIFIn",
      "Pertanyaan tentang hasil In",
      "Observasi belajar terkait In",
      "Komunikasi dan refleksi In",
      "Eksplorasi aktivitas dan pekerjaan In",
      "Rencana pengembangan dan batas interpretasi In",
    ],
    "mengenal potensi anak": [
      "Observasi anak",
      "Minat sehari-hari",
      "Kekuatan dan kebutuhan",
      "Lingkungan belajar",
      "Percakapan dengan anak",
      "Eksperimen aktivitas",
      "Evaluasi bersama",
    ],
    "strategi belajar anak": [
      "Pemetaan hambatan",
      "Tujuan belajar",
      "Latihan mengingat",
      "Latihan memahami",
      "Jadwal dan jeda",
      "Umpan balik",
      "Evaluasi strategi",
    ],
    "komunikasi orang tua dan anak": [
      "Mendengar anak",
      "Pertanyaan terbuka",
      "Validasi perasaan",
      "Instruksi jelas",
      "Batas yang konsisten",
      "Percakapan sulit",
      "Evaluasi komunikasi",
    ],
    "membangun kebiasaan anak": [
      "Memilih kebiasaan",
      "Pemicu kegiatan",
      "Target kecil",
      "Lingkungan pendukung",
      "Teladan orang tua",
      "Pemantauan",
      "Evaluasi pekanan",
    ],
    "mendampingi anak menghafal al-qur’an": [
      "Target hafalan",
      "Tahsin sebelum hafalan",
      "Pembagian ayat",
      "Pengulangan",
      "Murajaah",
      "Pendampingan tanpa tekanan",
      "Evaluasi hafalan",
    ],
    "eksplorasi minat dan bakat": [
      "Peta minat",
      "Observasi keterampilan",
      "Eksplorasi kegiatan",
      "Catatan pengalaman",
      "Umpan balik",
      "Pilihan eksperimen",
      "Evaluasi minat",
    ],
    "mengenal karakter pasangan": [
      "Mengenal kebiasaan pasangan",
      "Harapan masing-masing",
      "Perbedaan kebutuhan",
      "Pembagian peran",
      "Percakapan terbuka",
      "Kesepakatan",
      "Refleksi",
    ],
    "komunikasi suami istri": [
      "Mendengar aktif",
      "Menyampaikan kebutuhan",
      "Memilih waktu",
      "Menghindari tuduhan",
      "Menyusun kesepakatan",
      "Latihan dialog",
      "Evaluasi",
    ],
    "mengelola konflik rumah tangga": [
      "Mengenali pemicu",
      "Menjaga keamanan",
      "Jeda konflik",
      "Memisahkan fakta dan tafsir",
      "Mencari solusi",
      "Bantuan profesional",
      "Evaluasi kesepakatan",
    ],
    "membangun keluarga produktif": [
      "Tujuan keluarga",
      "Pembagian tanggung jawab",
      "Anggaran",
      "Jadwal bersama",
      "Dukungan belajar",
      "Rapat keluarga",
      "Evaluasi",
    ],
    "eksplorasi pilihan karier": [
      "Peta keterampilan",
      "Nilai kerja",
      "Riset profesi",
      "Kesenjangan kompetensi",
      "Eksperimen karier",
      "Portofolio",
      "Rencana tindakan",
    ],
    "produktivitas personal": [
      "Audit waktu",
      "Prioritas",
      "Target harian",
      "Fokus kerja",
      "Istirahat",
      "Delegasi",
      "Evaluasi pekanan",
    ],
    "personal branding": [
      "Identitas profesional",
      "Audiens",
      "Bukti kompetensi",
      "Pesan utama",
      "Kanal publikasi",
      "Portofolio",
      "Evaluasi reputasi",
    ],
    "mengenal potensi dalam bisnis": [
      "Peta keterampilan",
      "Masalah pelanggan",
      "Validasi kebutuhan",
      "Penawaran",
      "Perhitungan biaya",
      "Uji pasar",
      "Evaluasi",
    ],
    "membangun tim": [
      "Tujuan tim",
      "Peta kompetensi",
      "Pembagian peran",
      "Komunikasi",
      "Koordinasi",
      "Umpan balik",
      "Evaluasi tim",
    ],
    leadership: [
      "Tanggung jawab pemimpin",
      "Tujuan bersama",
      "Pengambilan keputusan",
      "Delegasi",
      "Coaching",
      "Etika",
      "Evaluasi kepemimpinan",
    ],
    "strategi komunikasi penjualan": [
      "Kebutuhan pelanggan",
      "Pertanyaan penjualan",
      "Penawaran",
      "Keberatan",
      "Komunikasi etis",
      "Tindak lanjut",
      "Evaluasi",
    ],
    "persiapan menjadi promotor": [
      "Peran promotor",
      "Persyaratan resmi",
      "Etika layanan",
      "Alur tes",
      "Pelatihan",
      "Peralatan",
      "Rencana aktivasi",
    ],
    "mendapatkan klien pertama": [
      "Memahami layanan tes",
      "Target calon klien",
      "Database prospek",
      "Penawaran",
      "Komunikasi awal",
      "Follow-up dan closing",
      "Evaluasi penjualan",
    ],
    "digital marketing promotor": [
      "Audiens",
      "Pesan promosi",
      "Konten edukasi",
      "Kanal digital",
      "Referral",
      "Pengukuran kampanye",
      "Evaluasi",
    ],
    "teknik follow-up calon klien": [
      "Pencatatan prospek",
      "Izin komunikasi",
      "Jadwal follow-up",
      "Pertanyaan kebutuhan",
      "Menjawab keberatan",
      "Penutupan etis",
      "Evaluasi",
    ],
    "membangun bisnis stifin": [
      "Model bisnis",
      "Target layanan",
      "Biaya operasional",
      "Akuisisi klien",
      "Kemitraan",
      "Pencatatan pendapatan",
      "Evaluasi usaha",
    ],
    "persiapan wsl 1": [
      "Tujuan mengikuti WSL 1",
      "Istilah dasar STIFIn",
      "Lima mesin kecerdasan",
      "Sembilan personaliti",
      "Pertanyaan tentang hasil tes",
      "Persiapan diskusi workshop",
      "Rencana tindak lanjut",
    ],
  };
  const draftCount = (id: unknown) =>
    productLessons(id).filter(
      (l) => l.state === "draft" || l.state === "published",
    ).length;
  const incompleteCourses = products.filter(
    (p) =>
      p.kind === "course" &&
      !p.source_product_key &&
      p.state !== "archived" &&
      draftCount(p.id) < 7,
  );
  async function fillCourses(rows: DataRow[]) {
    if (
      busy ||
      !rows.length ||
      !window.confirm(
        `Lengkapi ${rows.length} kelas dengan materi draf? Status produk tidak berubah.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    setNotice("");
    let total = 0;
    const failures: string[] = [];
    try {
      for (const course of rows) {
        if (course.state === "archived") continue;
        const courseTitle = String(course.title);
        const existingRows = productLessons(course.id);
        const missing = Math.max(0, 7 - draftCount(course.id));
        const topics = curriculum[courseTitle.trim().toLowerCase()] ?? [
          `Tujuan ${courseTitle}`,
          `Istilah dasar ${courseTitle}`,
          `Pertanyaan tentang ${courseTitle}`,
          `Studi kasus ${courseTitle}`,
          `Latihan ${courseTitle}`,
          `Rencana penerapan ${courseTitle}`,
          `Evaluasi ${courseTitle}`,
        ];
        const existing = new Set(
          existingRows.map((l) => String(l.title).trim().toLowerCase()),
        );
        const candidates = [
          ...topics,
          ...topics.map((t) => `Studi penerapan: ${t}`),
        ]
          .filter(
            (t) =>
              !existing.has(t.toLowerCase()) &&
              !existing.has(`latihan sementara: ${t}`.toLowerCase()),
          )
          .slice(0, missing);
        const base = Math.max(
          0,
          ...existingRows.map((l) => Number(l.position) || 0),
        );
        let completed = 0;
        try {
          for (const title of candidates) {
            await action({
              action: "lesson.save",
              productId: course.id,
              module: "Kurikulum draf",
              title,
              kind: "text",
              body: courseDraftBody(courseTitle, title),
              position: base + completed + 1,
              unlockDays: 0,
              required: false,
              preview: false,
              state: "draft",
            });
            completed++;
          }
          total += completed;
          if (completed < missing)
            failures.push(`${courseTitle}: perlu tinjauan manual`);
        } catch (e) {
          total += completed;
          failures.push(
            `${courseTitle}: ${e instanceof Error ? e.message : "Gagal"}`,
          );
        }
      }
    } finally {
      await load();
      setNotice(`${total} draf ditambahkan. ${failures.join(" | ")}`);
      setBusy(false);
    }
  }
  async function fillCourseDrafts() {
    if (selectedCourse && missingDrafts) await fillCourses([selectedCourse]);
  }
  async function duplicateModule(l: DataRow) {
    const rows = productLessons(l.product_id)
      .filter((x) => x.module === l.module && x.state !== "archived")
      .sort((a, b) => Number(a.position) - Number(b.position));
    if (
      busy ||
      !rows.length ||
      !window.confirm(`Salin ${rows.length} materi dalam modul sebagai draf?`)
    )
      return;
    setBusy(true);
    setError("");
    let completed = 0;
    const base = Math.max(
      0,
      ...productLessons(l.product_id).map((x) => Number(x.position) || 0),
    );
    const moduleName =
      String(l.module ?? "Modul").slice(0, 100) +
      " (salinan " +
      now +
      ")";
    try {
      for (const x of rows) {
        await action({
          action: "lesson.save",
          productId: x.product_id,
          module: moduleName,
          title: x.title,
          kind: x.kind,
          body: x.body,
          url: x.url,
          filePath: x.file_path,
          position: base + completed + 1,
          unlockDays: x.unlock_days,
          required: x.required,
          preview: false,
          state: "draft",
        });
        completed++;
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyalin modul.");
    } finally {
      await load();
      setNotice(`${completed}/${rows.length} materi modul disalin.`);
      setBusy(false);
    }
  }
  const visibleLessons = [...(data.lessons ?? [])]
    .sort(
      (a, b) =>
        Number(a.position) - Number(b.position) || Number(a.id) - Number(b.id),
    )
    .filter(
      (l) =>
        (!flaggedOnly || editorialMarker(l.body)) &&
        (lessonProduct === "all" || String(l.product_id) === lessonProduct) &&
        `${l.title} ${l.module}`
          .toLowerCase()
          .includes(lessonSearch.toLowerCase()),
    );
  function selectLessonProduct(id: string) {
    if(!canReplaceLesson()) return false;
    setLessonChanged(false);
    setFlaggedOnly(false);
    setLessonProduct(id);
    setSelectedLessons([]);
    setLessonEditing(null);
    setLessonFile("");
    setLessonUploadError("");
    setLessonSearch("");
    return true;
  }

  const [lessonFile, setLessonFile] = useState(""),
    [lessonUploading, setLessonUploading] = useState(false),
    [lessonUploadError, setLessonUploadError] = useState("");
  async function uploadLessonFile(form: HTMLFormElement | null, file?: File) {
    if (!file || lessonUploading) return;
    setLessonUploadError("");
    if (file.size > 20 * 1024 * 1024) {
      setLessonUploadError("Ukuran maksimal 20 MB.");
      return;
    }
    setLessonUploading(true);
    try {
      const body = new FormData();
      body.set("file", file);
      if(/\.mp4$/i.test(file.name))body.set("media","course-video");
      const response = await fetch("/api/learning/upload", {
        method: "POST",
        body,
      });
      const result = await response.json();
      if (!response.ok || typeof result.filePath !== "string")
        throw new Error(result.message || "Unggah gagal.");
      if (!form?.isConnected) return;
      const kind = form.elements.namedItem("kind");
      const preview = form.elements.namedItem("preview");
      if (kind instanceof HTMLSelectElement) kind.value = "file";
      if (preview instanceof HTMLSelectElement) preview.value = "false";
      setLessonFile(result.filePath);
    } catch (e) {
      setLessonUploadError(e instanceof Error ? e.message : "Unggah gagal.");
    } finally {
      setLessonUploading(false);
    }
  }
  const filteredProducts = products
    .filter(
      (p) =>
        (quality==="all"||qualityFlags(p).includes(quality)) && (!missingOnly ||
          (!p.source_product_key &&
            p.kind === "course" &&
            draftCount(p.id) < 7)) &&
        (publication === "all" || p.state === publication) &&
        (String(p.title) + " " + String(p.slug))
          .toLowerCase()
          .includes(productSearch.toLowerCase()) &&
        (productFilter === "all" || productKind(p) === productFilter) &&
        (!reviewOnly || readiness(p).length > 0) &&
        (priceFilter === "all" ||
          (priceFilter === "free"
            ? Number(p.price) === 0
            : Number(p.price) > 0)),
    )
    .sort((a, b) =>
      productSort === "price-asc"
        ? Number(a.price) - Number(b.price)
        : productSort === "price-desc"
          ? Number(b.price) - Number(a.price)
          : productSort === "title"
            ? String(a.title).localeCompare(String(b.title), "id")
            : 0,
    );
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const publishCandidates = filteredProducts.filter(
    (p) =>
      p.state === "draft" &&
      !p.source_product_key &&
      ["course", "bundle"].includes(String(p.kind)),
  );
  async function publishProducts() {
    const rows = publishCandidates
      .filter((p) => selectedProducts.includes(String(p.id)))
      .sort(
        (a, b) => Number(a.kind === "bundle") - Number(b.kind === "bundle"),
      );
    if (
      busy ||
      !rows.length ||
      !window.confirm(
        `Terbitkan ${rows.length} produk yang materi dan harganya sudah ditinjau? Produk belum siap akan dilewati.`,
      )
    )
      return;
    setBusy(true);
    let completed = 0;
    const failures: string[] = [];
    try {
      for (const p of rows) {
        try {
          await action({ action: "product.publish", id: p.id });
          completed++;
        } catch (e) {
          failures.push(
            `${p.title}: ${e instanceof Error ? e.message : "Gagal"}`,
          );
        }
      }
    } finally {
      await load();
      setNotice(
        `${completed}/${rows.length} produk diterbitkan. ${failures.join(" | ")}`,
      );
      setSelectedProducts([]);
      setBusy(false);
    }
  }
  const [courseQuery, setCourseQuery] = useState("");
  const courses = products.filter(
    (p) =>
      productKind(p) === "course" &&
      String(p.title).toLowerCase().includes(courseQuery.trim().toLowerCase()),
  );
  const [draftKey, setDraftKey] = useState(0);
  const [productChanged, setProductChanged] = useState(false);
  function openProduct(row: DataRow | null) {
    if (
      productChanged &&
      (!row || editing !== row) &&
      !window.confirm(
        "Tinggalkan editor? Perubahan yang belum disimpan akan hilang.",
      )
    )
      return;
    if (!row?.id) setDraftKey((n) => n + 1);
    if (!row || editing !== row) setProductChanged(false);
    setEditing(row);
    navigate("products");
    requestAnimationFrame(() => {
      const editor = document.querySelector<HTMLDetailsElement>(
        "#product-start details",
      );
      if (editor) {
        editor.open = true;
        editor.scrollIntoView?.({ block: "start" });
        editor
          .querySelector<HTMLInputElement>('input[name="title"]')
          ?.focus({ preventScroll: true });
      }
    });
  }
  function openLessons(row: DataRow) {
    if(String(row.id)!==lessonProduct && !selectLessonProduct(String(row.id))) return;
    setFlaggedOnly(false);
    setLessonSearch("");
    setLessonOrigin(tab ?? "courses");
    lessonTrigger.current=document.activeElement instanceof HTMLElement?document.activeElement:null;
    navigate("lessons");
    requestAnimationFrame(() =>
      document.getElementById("lesson-start")?.scrollIntoView?.(),
    );
  }
  function productForm(p: DataRow | null) {
    return (
      <ProductEditor owner={owner}
        key={String(p?.id ?? "new" + draftKey)}
        product={p}
        products={products}
        bundleItems={data.bundleItems ?? []}
        lessons={(data.lessons ?? []).filter(
          (l) => String(l.product_id) === String(p?.id),
        )}
        onDone={() => {
          setDraftKey((n) => n + 1);
          setProductChanged(false);
          setEditing(null);
          setNotice(
            "Produk berhasil disimpan. Buka E-course untuk mengatur materi kelas.",
          );
          void load();
        }}
        onCancel={() => {
          setProductChanged(false);
          setEditing(null);
        }}
        onRefresh={() => void load()}
        onLessons={
          p
            ? () => {
                openLessons(p);
              }
            : undefined
        }
      />
    );
  }
  return (
    <main className="learning-app lr-admin">
      <header className="lr-heading study-admin-head">
        <h1>Produk dan pembelajaran</h1>
        <div>
          <Link href="/belajar?tab=catalog">Lihat katalog</Link>
          <a href="/evaluasi?admin=1">Ujian, video dan nilai</a>
          <button type="button" disabled={loading} onClick={() => {
            setLoading(true);
            void load();
          }}>Muat ulang</button>
        </div>
      </header>
      <Notice message={error} error />
      <Notice message={notice} />
      {error && (
        <section className="lr-card lr-setup">
          <h2>
            {setup && !setup.ready
              ? "Database pembelajaran belum lengkap"
              : "Layanan perlu diperiksa"}
          </h2>
          <p>
            {setup && !setup.ready
              ? "Jalankan migrasi melalui terminal container Coolify, kemudian klik Muat ulang."
              : "Periksa koneksi database dan log aplikasi. Data belum dimuat; jumlah kosong di halaman ini tidak menunjukkan kondisi transaksi."}
          </p>
          {setup && !setup.ready && (
            <>
              <pre>
                IDENTITY_ADMIN_CONFIRM=yes node scripts/identity-admin.mjs
                migrate
              </pre>
              <p className="lr-muted">
                Jalankan migrasi setelah upgrade ke 0.10. Container sehat hanya
                menandakan server web berjalan.
              </p>
            </>
          )}
        </section>
      )}
      <label className="study-admin-section">
        Bagian yang dikelola
        <select value={tab} onChange={event=>navigate(event.target.value)}>
          {sections.map(([id,label])=><option key={id} value={id}>{label}</option>)}
        </select>
      </label>
      <div className="lr-workspace">
        <aside
          className="lr-workspace-nav"
          aria-label="Bagian pengelolaan kelas"
        >
          <span className="lr-eyebrow">RUANG KERJA</span>
          {sections.map(([id, label]) => (
            <button
              key={id}
              onClick={() => navigate(id)}
              aria-current={tab === id ? "page" : undefined}
            >
              {label}
            </button>
          ))}
          <Link href="/admin/pesanan">Verifikasi pembayaran ↗</Link>
        </aside>
        <div className="lr-content" aria-busy={loading}>
          {loading && (
            <div className="lr-skeleton" role="status">
              Memuat data pengelolaan…
            </div>
          )}
          {(tab === "overview" || visited.includes("overview")) && <section hidden={tab !== "overview"}>
            <div className="lr-section-title">
              <div>
                <h2>Ringkasan pembelajaran</h2>
                <div className="ks-studio14">
                  {(
                    [
                      ["course", "E-course"],
                      ["ebook", "E-book"],
                      ["bundle", "Paket"],
                      ["service", "Layanan"],
                    ] as const
                  ).map(([kind, label]) => {
                    const group = products.filter(
                      (p) =>
                        p.state !== "archived" &&
                        (kind === "service"
                          ? !!p.source_product_key
                          : !p.source_product_key && p.kind === kind),
                    );
                    return (
                      <article key={kind}>
                        <strong>{label}</strong>
                        <p>
                          {group.filter((p) => p.state === "published").length}{" "}
                          terbit ·{" "}
                          {group.filter((p) => p.state === "draft").length} draf
                        </p>
                      </article>
                    );
                  })}
                </div>
                <details className="ks-review14">
                  <summary>Tinjau kelengkapan kelas dan e-book</summary>
                  <p>
                    Video bersifat opsional. Periksa bacaan, urutan bab, dan
                    soal sebelum publikasi.
                  </p>
                  {products
                    .filter(
                      (p) =>
                        p.state !== "archived" &&
                        supportsLessons(p) &&
                        ["course", "ebook", "bundle", "consultation"].includes(
                          String(p.kind),
                        ),
                    )
                    .map((p) => {
                      const items = productLessons(p.id).filter(
                        (l) => l.state !== "archived",
                      );
                      const labels = items.map((l) =>
                        String(l.title).toLowerCase().trim(),
                      );
                      return (
                        <div key={String(p.id)}>
                          <strong>{String(p.title)}</strong>
                          <span>
                            {p.kind === "ebook"
                              ? items.filter((l) => l.file_path).length +
                                " file"
                              : new Set(items.map((l) => l.module)).size +
                                " bagian · " +
                                items.filter((l) => l.academy_exam).length +
                                " ujian"}
                            {new Set(labels).size < labels.length
                              ? " · Periksa judul berulang"
                              : ""}
                          </span>
                          <button
                            className="lr-secondary"
                            onClick={() => {
                              openLessons(p);
                            }}
                          >
                            Tinjau materi
                          </button>
                        </div>
                      );
                    })}
                </details>
                <div className="academy-metrics">
                  {[
                    [
                      "Materi terbit",
                      (data.lessons ?? []).filter(
                        (l) => l.state === "published",
                      ).length,
                    ],
                    [
                      "Ujian terbit",
                      (data.lessons ?? []).filter(
                        (l) => l.state === "published" && l.academy_exam,
                      ).length,
                    ],
                    [
                      "Materi draf",
                      (data.lessons ?? []).filter((l) => l.state === "draft")
                        .length,
                    ],
                  ].map(([name, value]) => (
                    <span key={name}>
                      {name} <b>{loading || error ? "—" : value}</b>
                    </span>
                  ))}
                </div>
                <p className="lr-muted">
                  Akses cepat untuk pekerjaan yang paling sering dilakukan.
                </p>
              </div>
            </div>
            <div className="lr-stats">
              {[
                [
                  "Produk terbit",
                  products.filter((p) => p.state === "published").length,
                  "products",
                ],
                [
                  "Peserta aktif · 200 akses terakhir",
                  new Set(
                    (data.grants ?? [])
                      .filter(
                        (g) =>
                          g.status === "active" &&
                          (!g.expires_at ||
                            Date.parse(String(g.expires_at)) > now),
                      )
                      .map((g) => g.user_id),
                  ).size,
                  "students",
                ],
                [
                  "Pencairan menunggu",
                  (data.payouts ?? []).filter((p) => p.state === "requested")
                    .length,
                  "finance",
                ],
                [
                  "Tiket terbuka",
                  (data.tickets ?? []).filter((t) => t.state === "open").length,
                  "support",
                ],
              ].map(([label, value, id]) => (
                <button
                  key={String(id)}
                  className="lr-stat"
                  onClick={() => navigate(String(id))}
                >
                  <span>{label}</span>
                  <strong>{loading || error ? "—" : value}</strong>
                  <small>Buka rincian →</small>
                </button>
              ))}
            </div>
            <div className="lr-card lr-get-started">
              <span className="lr-eyebrow">MULAI DI SINI</span>
              <h3>
                {products.length
                  ? "Lanjutkan pengelolaan kelas"
                  : "Siapkan kelas pertama Anda"}
              </h3>
              <p>
                Buat produk, susun materi, lalu terbitkan. Peserta mendapat
                akses setelah pembayaran lunas diverifikasi.
              </p>
              <div className="lr-step-grid">
                <button onClick={() => openProduct(null)}>
                  <b>01</b>
                  <span>
                    Buat produk<small>Tentukan harga dan masa akses</small>
                  </span>
                </button>
                <button onClick={() => navigate("lessons")}>
                  <b>02</b>
                  <span>
                    Susun materi<small>Isi modul dan materi wajib</small>
                  </span>
                </button>
                <Link href="/admin/pesanan">
                  <b>03</b>
                  <span>
                    Verifikasi pembayaran
                    <small>Cocokkan transfer sebelum akses aktif</small>
                  </span>
                </Link>
              </div>
            </div>
            <div className="lr-card">
              <h3>Perlu ditindaklanjuti</h3>
              <p>
                {error
                  ? "Status belum dapat dimuat."
                  : (data.jobs ?? []).length
                    ? `${data.jobs.length} tugas pemenuhan masih mengantre.`
                    : "Tidak ada antrean pemenuhan yang ditampilkan."}
              </p>
              <button
                className="lr-secondary"
                onClick={() => navigate("system")}
              >
                Periksa status sistem
              </button>
            </div>
          </section>}
          {(tab === "courses" || visited.includes("courses")) && <section hidden={tab !== "courses"}>
            <div className="lr-section-title">
              <h2>Kelola e-course</h2>
              <button
                disabled={busy || loading}
                onClick={() => openProduct(null)}
              >
                Buat e-course
              </button>
            </div>
            <p>
              Simpan kelas sebagai draf, isi materi, lalu ubah status produk
              menjadi Terbit.
            </p>
            <label>
              Cari kelas
              <input
                type="search"
                placeholder="Nama kelas"
                value={courseQuery}
                onChange={(e) => setCourseQuery(e.target.value)}
              />
            </label>
            <p>{courses.length} kelas</p>
            <div
              style={{
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit,minmax(min(100%,310px),1fr))",
                gap: 16,
              }}
            >
              {courses.map((p) => {
                const items = productLessons(String(p.id)).filter(
                  (l) => l.state !== "archived",
                );
                const published = items.filter(
                  (l) => l.state === "published",
                ).length;
                return (
                  <article className="lr-card" key={String(p.id)}>
                    <StatusBadge value={p.state} />
                    <h3>{String(p.title)}</h3>
                    <p>
                      {rupiah(p.price)} · {published} dari {items.length} materi
                      terbit
                    </p>
                    <div className="lr-actions">
                      {p.state !== "archived" && (
                        <button onClick={() => openLessons(p)}>
                          Kelola materi
                        </button>
                      )}
                      <button
                        className="lr-secondary"
                        onClick={() => openProduct(p)}
                      >
                        Edit produk
                      </button>
                      {!p.source_product_key&&['course','ebook'].includes(String(p.kind))&&<button className="lr-secondary" onClick={()=>openProduct({...p,id:undefined,copyOf:p.id,title:'Salinan '+p.title,slug:'',state:'draft'})}>Duplikat sebagai draf</button>}
                      {p.state === "published" && (
                        <Link href={productPath(p)} target="_blank">
                          Lihat produk ↗
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>}
          {(tab === "products" || visited.includes("products")) && <section hidden={tab !== "products"}>
            <div className="lr-section-title">
              <h2>Inventaris produk</h2>{canImport&&<Link href="/admin/website">Editor website →</Link>}
              <button
                disabled={busy || loading}
                onClick={() => openProduct(null)}
              >
                + Tambah produk
              </button>
            </div>
            {!loading&&products.some(p=>p.kind==='course'&&!p.source_product_key&&p.state==='published'&&productLessons(p.id).filter(l=>l.state==='published').length<7)&&<details className="lr-card" open>
              <summary style={{cursor:'pointer',fontWeight:700}}>Prioritas · Kelas terbit dengan kurang dari 7 materi</summary>
              <p>Periksa isi draf sebelum menerbitkannya. Materi draf belum dapat dibuka peserta.</p>
              {products.filter(p=>p.kind==='course'&&!p.source_product_key&&p.state==='published'&&productLessons(p.id).filter(l=>l.state==='published').length<7).map(p=><div key={String(p.id)}><button type="button" className="lr-secondary" onClick={()=>openLessons(p)}>{String(p.title)} →</button> {contentSummary(p)}{canImport&&<Workbook id={Number(p.id)} title={String(p.title)} refresh={()=>void load()}/>}</div>)}
            </details>}
            {canImport&&<PgImport refresh={()=>void load()}/>}
            <div
              id="product-start"
              onChangeCapture={() => setProductChanged(true)}
              style={{ scrollMarginTop: 90 }}
              className="lr-card"
            >
              <div className="lr-actions"><Link href="/admin/produk">Kelola layanan</Link><Link href="/admin/pengaturan#payment-gateway">Pengaturan pembayaran</Link></div>
              {productForm(editing)}
            </div>
            <details>
              <summary>Audit kesiapan konten · {products.filter(p=>readiness(p).length>0).length} perlu ditinjau</summary>
              <p>
                {
                  products.filter(
                    (p) => p.state !== "archived" && readiness(p).length,
                  ).length
                }{" "}
                produk perlu tinjauan editorial. Pemeriksaan ini tidak menguji
                file fisik atau kualitas materi.
              </p>
              <ul>
                {products
                  .filter((p) => p.state !== "archived" && readiness(p).length)
                  .map((p) => (
                    <li key={String(p.id)}>
                      <button disabled={busy} onClick={() => openProduct(p)}>
                        {String(p.title)}
                      </button>{" "}
                      — {readiness(p).join("; ")}
                      {p.kind==='course'&&<button type="button" className="lr-secondary" onClick={()=>openLessons(p)}>Periksa materi</button>}
                    </li>
                  ))}
              </ul>
            </details>
            <div className="lr-grid lr-inventory">
              {kinds.map(([kind, label]) => (
                <button
                  key={kind}
                  className="lr-stat"
                  aria-pressed={productFilter === kind}
                  onClick={() => {
                    setProductFilter(kind);
                    setMissingOnly(false); setQuality("all");
                    setSelectedProducts([]);
                  }}
                >
                  <span>{label}</span>
                  <strong>
                    {products.filter((p) => productKind(p) === kind).length}
                  </strong>
                  <small>
                    {
                      products.filter(
                        (p) =>
                          productKind(p) === kind && p.state === "published",
                      ).length
                    }{" "}
                    terbit
                  </small>
                </button>
              ))}
            </div>
            <div className="lr-actions">
              <button
                className="lr-secondary"
                onClick={() => {
                  setProductFilter("all");
                  setMissingOnly(false); setQuality("all");
                  setPublication("all");
                  setProductSearch("");
                  setSelectedProducts([]);
                }}
              >
                Semua jenis
              </button>
              <button
                className="lr-secondary"
                disabled={loading}
                onClick={()=>exportInventory()}
              >
                Unduh inventaris CSV
              </button>
            </div>
            <p className="lr-muted">
              Layanan personal, pasangan, keluarga, dan jalur promotor terhubung
              dengan katalog digital. Voucher menggunakan menu khusus promotor.
            </p>
            <div className="lr-fields">
              <label>
                Cari produk
                <input
                  type="search"
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  placeholder="Nama atau slug…"
                />
              </label>
              <label>
                Jenis produk
                <select
                  value={productFilter}
                  onChange={(e) => setProductFilter(e.target.value)}
                >
                  <option value="all">Semua jenis</option>
                  <option value="service">Layanan tes & promotor</option>
                  <option value="course">E-course</option>
                  <option value="ebook">Ebook</option>
                  <option value="webinar">Webinar</option>
                  <option value="consultation">Konsultasi</option>
                  <option value="bundle">Bundel</option>
                </select>
              </label>
            </div>
            <label>
              Status publikasi
              <select
                value={publication}
                onChange={(e) => setPublication(e.target.value)}
              >
                <option value="all">Semua status</option>
                <option value="draft">Draf</option>
                <option value="published">Terbit</option>
                <option value="archived">Arsip</option>
              </select>
            </label>
            <label>
              <input
                type="checkbox"
                checked={missingOnly}
                onChange={(e) => setMissingOnly(e.target.checked)}
              />{" "}
              Hanya e-course kurang dari 7 materi terbit atau draf
            </label>
            <details>
              <summary>Filter lanjutan dan pengurutan</summary>
              <div className="lr-fields">
                <label>
                  Harga
                  <select
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                  >
                    <option value="all">Semua harga</option>
                    <option value="free">Gratis</option>
                    <option value="paid">Berbayar</option>
                  </select>
                </label>
                <label>
                  Urutan
                  <select
                    value={productSort}
                    onChange={(e) => setProductSort(e.target.value)}
                  >
                    <option value="default">Bawaan</option>
                    <option value="title">Nama A–Z</option>
                    <option value="price-asc">Harga terendah</option>
                    <option value="price-desc">Harga tertinggi</option>
                  </select>
                </label>
              </div>
              <label>
                <input
                  type="checkbox"
                  checked={reviewOnly}
                  onChange={(e) => setReviewOnly(e.target.checked)}
                />{" "}
                Hanya produk perlu tinjauan editorial
              </label>
              <button
                type="button"
                className="lr-secondary"
                onClick={() => {
                  setProductSearch("");
                  setProductFilter("all");
                  setPublication("all");
                  setPriceFilter("all");
                  setProductSort("default");
                  setReviewOnly(false);
                  setMissingOnly(false); setQuality("all");
                  setSelectedProducts([]);
                }}
              >
                Reset filter
              </button>
            </details>
            <label>Periksa produk digital nonarsip<select value={quality} onChange={e=>setQuality(e.target.value)}><option value="all">Semua produk</option>{["Sampul otomatis","Gagal memuat sampul","Tanpa deskripsi","Ada draf"].map(k=><option value={k} key={k}>{k} ({products.filter(p=>qualityFlags(p).includes(k)).length} di inventaris)</option>)}</select></label>
            <p role="status">{filteredProducts.length} produk ditemukan</p>
            <div className="lr-actions"><button type="button" aria-expanded={gallery} onClick={()=>showGallery(!gallery)}>{gallery?'Tutup galeri':'Periksa galeri produk'}</button>
            <button type="button" disabled={!filteredProducts.length} onClick={()=>exportInventory(true)}>Unduh CSV hasil filter</button></div>
            {gallery&&<section><p>Gulir untuk memuat sampul. Kegagalan gambar dicatat selama halaman ini terbuka. Sampul bawaan tetap tampil sebagai pengganti.</p>
            <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(100%,260px),1fr))',gap:14}}>
            {filteredProducts.map(p=><article key={String(p.id)} className="lr-card" style={{minWidth:0,overflowWrap:'anywhere'}}>
            <CourseCover title={p.title} kind={p.kind} coverUrl={p.cover_url} service={!!p.source_product_key} onFailure={()=>markBroken(prev=>({...prev,[String(p.id)]:String(p.cover_url)}))}/>
            <h3>{String(p.title)}</h3><b>{String(p.state)} · {rupiah(Number(p.price))}</b>
            <p>{String(p.description||'').slice(0,170)}</p><small>{contentSummary(p)}</small>
            <p>{[...qualityFlags(p),...readiness(p)].filter(Boolean).join(' · ')}</p>
            <div className="lr-actions"><button type="button" onClick={()=>openProduct(p)}>Edit produk</button>
            {p.kind==='course'&&<button type="button" onClick={()=>openLessons(p)}>Materi</button>}
            {p.state==='published'&&<Link target="_blank" href={productPath(p)}>Lihat halaman ↗</Link>}</div>
            </article>)}</div></section>}
            <button
              disabled={busy || !incompleteCourses.length}
              onClick={() => void fillCourses(incompleteCourses)}
            >
              Lengkapi semua {incompleteCourses.length} kelas (draf)
            </button>
            <div className="lr-actions">
              <button
                disabled={busy || !publishCandidates.length}
                onClick={() =>
                  setSelectedProducts(
                    publishCandidates.map((p) => String(p.id)),
                  )
                }
              >
                Pilih draf kelas / bundel
              </button>
              <button disabled={busy} onClick={() => setSelectedProducts([])}>
                Batal pilihan
              </button>
              <button
                disabled={
                  busy ||
                  !publishCandidates.some((p) =>
                    selectedProducts.includes(String(p.id)),
                  )
                }
                onClick={() => void publishProducts()}
              >
                Terbitkan pilihan
              </button>
            </div>
            <div className="lr-card lr-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Produk</th>
                    <th>Jenis</th>
                    <th>Harga tersimpan</th>
                    <th>Status</th>
                    <th>Isi / kesiapan</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((p) => (
                    <tr key={String(p.id)}>
                      <td>
                        {publishCandidates.includes(p) && (
                          <input
                            aria-label={`Pilih ${p.title}`}
                            type="checkbox"
                            checked={selectedProducts.includes(String(p.id))}
                            onChange={(e) =>
                              setSelectedProducts((old) =>
                                e.target.checked
                                  ? [...old, String(p.id)]
                                  : old.filter((id) => id !== String(p.id)),
                              )
                            }
                          />
                        )}{" "}
                        {String(p.title)}
                      </td>
                      <td>
                        {p.source_product_key ? "Layanan" : statusLabel(p.kind)}
                      </td>
                      <td className="lr-nowrap">{rupiah(p.price)}{!!p.source_product_key && <small style={{display:"block",whiteSpace:"normal",maxWidth:240}}>{publicPrice(p)}</small>}</td>
                      <td>
                        <StatusBadge value={p.state} />
                      </td>
                      <td>{contentSummary(p)}</td>
                      <td>
                        <div className="lr-actions">
                          {p.state === "published" && (
                            <Link href={productPath(p)} target="_blank">
                              Lihat produk ↗
                            </Link>
                          )}{" "}
                          {productKind(p) === "course" && (
                            <button
                              onClick={() => {
                                openLessons(p);
                              }}
                            >
                              Materi (
                              {
                                (data.lessons ?? []).filter(
                                  (l) => String(l.product_id) === String(p.id),
                                ).length
                              }
                              )
                            </button>
                          )}{" "}
                          <button
                            onClick={() => {
                              openProduct(p);
                            }}
                          >
                            {p.kind==='ebook'&&!productLessons(p.id).some(l=>l.file_path&&l.state==='published')?'Lengkapi PDF':'Edit'}
                          </button>{" "}
                          {canImport&&p.state!=='archived'&&<Link href={'/admin/website?produk='+p.id}>Halaman produk</Link>}
                          {!p.source_product_key&&['course','ebook'].includes(String(p.kind))&&<button onClick={()=>openProduct({...p,id:undefined,copyOf:p.id,title:'Salinan '+p.title,slug:'',state:'draft'})}>Duplikat</button>}
                          <button
                            className="lr-danger"
                            disabled={busy}
                            onClick={() => void remove("product", p)}
                          >
                            Arsipkan
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>}
          {(tab === "lessons" || visited.includes("lessons")) && <section hidden={tab !== "lessons"}>
            <div
              id="lesson-start"
              style={{ scrollMarginTop: 90 }}
              className="lr-section-title"
            >
              <h2>Modul dan materi</h2>
              <button
                className="lr-secondary"
                onClick={returnToProducts}
              >
                Kembali ke {lessonOrigin==="products"?"daftar produk":lessonOrigin==="overview"?"ringkasan":"e-course"}
              </button>
            </div>
            {selectedCourse && (
              <h3>
                {String(selectedCourse.title)} · {activeCourseLessons.length}{" "}
                materi
              </h3>
            )}
            <label>
              Filter daftar materi
              <select
                value={lessonProduct}
                onChange={(e) => selectLessonProduct(e.target.value)}
              >
                <option value="all">Semua produk</option>
                {products.filter(supportsLessons).map((p) => (
                  <option key={String(p.id)} value={String(p.id)}>
                    {String(p.title)}
                  </option>
                ))}
              </select>
            </label>
            <nav className="lr-actions" aria-label="Pintasan materi">
              <a href="#lesson-editor" onClick={()=>{const panel=document.querySelector<HTMLDetailsElement>("#lesson-editor details");if(panel)panel.open=true;}}>{lessonEditing?"Lanjutkan edit":"Tambah materi"}</a>
              <a href="#lesson-list">Daftar materi ({visibleLessons.length})</a>
            </nav>
            {selectedCourse&&<LessonPlan key={lessonProduct+JSON.stringify(activeCourseLessons.map(l=>[l.id,l.position]))} lessons={activeCourseLessons} productId={Number(lessonProduct)} refresh={load}/>}
            {products.filter(p=>String(p.id)===lessonProduct&&p.kind==='course'&&practiceFor(p.title)).map(p=><details className="lr-card" key={String(p.id)}><summary>Latihan bawaan · dapat diganti di Editor website</summary><h3>{practiceFor(p.title)?.goal}</h3><p>{practiceFor(p.title)?.work}</p><p>{practiceFor(p.title)?.check}</p></details>)}
            <div id="lesson-editor" style={{scrollMarginTop:96}} onChangeCapture={()=>setLessonChanged(true)}>
            {lessonChanged && <p role="status">Perubahan materi belum disimpan.</p>}
            <Form
              key={lessonProduct + ":" + String(lessonEditing?.id ?? "new")}
              title={
                lessonEditing
                  ? "Edit materi #" + lessonEditing.id
                  : "Tambah materi"
              }
              actionName="lesson.save"
              disabled={lessonUploading}
              onSaving={setLessonSaving}
              onDone={() => {
                setLessonChanged(false);
                setLessonEditing(null);
                setLessonFile("");
                setLessonUploadError("");
                void load();
              }}
              transform={(d) => ({
                ...num(d, ["productId", "position", "unlockDays"]),
                ...(lessonEditing ? { id: lessonEditing.id } : {}),
                required: d.required === "true",
                preview: d.preview === "true",
              })}
            >
              <div className="lr-fields">
                <label>
                  Produk
                  <select
                    name="productId"
                    defaultValue={String(
                      lessonEditing?.product_id ??
                        (lessonProduct !== "all"
                          ? lessonProduct
                          : products.find(supportsLessons)?.id) ??
                        "",
                    )}
                    required
                  >
                    {products.filter(supportsLessons).map((p) => (
                      <option key={String(p.id)} value={String(p.id)}>
                        {String(p.title)}
                      </option>
                    ))}
                  </select>
                </label>
                <Input
                  name="module"
                  label="Nama modul"
                  defaultValue={String(lessonEditing?.module ?? "Modul 1")}
                />
                <Input
                  name="title"
                  label="Judul materi"
                  defaultValue={String(lessonEditing?.title ?? "")}
                />
                <label>
                  Jenis
                  <select
                    name="kind"
                    defaultValue={String(lessonEditing?.kind ?? "text")}
                  >
                    <option value="text">Teks</option>
                    <option value="video">Video melalui tautan HTTPS</option>
                    <option value="link">Tautan HTTPS</option>
                    <option value="file">File privat</option>
                  </select>
                </label>
                <Input
                  name="position"
                  label="Urutan"
                  type="number"
                  defaultValue={Number(lessonEditing?.position ?? 0)}
                />
                <Input
                  name="unlockDays"
                  label="Buka setelah hari sejak aktivasi"
                  type="number"
                  defaultValue={Number(lessonEditing?.unlock_days ?? 0)}
                />
                <label>
                  Materi wajib
                  <select
                    name="required"
                    defaultValue={
                      lessonEditing?.required === false ? "false" : "true"
                    }
                  >
                    <option value="true">Ya</option>
                    <option value="false">Tidak</option>
                  </select>
                </label>
                <label>
                  Pratinjau gratis untuk akun masuk
                  <select
                    name="preview"
                    defaultValue={lessonEditing?.preview ? "true" : "false"}
                  >
                    <option value="false">Tidak</option>
                    <option value="true">Ya</option>
                  </select>
                </label>
                <label>
                  Status
                  <select
                    name="state"
                    defaultValue={String(lessonEditing?.state ?? "draft")}
                  >
                    <option value="draft">Draf</option>
                    <option value="published">Terbit</option>
                    <option value="archived">Arsip</option>
                  </select>
                </label>
              </div>
              {lessonEditing?.state==="draft" && lessonEditing.kind==="text" && editorialMarker(lessonEditing.body) &&
                <button type="button" onClick={async e=>{
                  const form=e.currentTarget.form;
                  const field=form?.elements.namedItem("body");
                  if(!(field instanceof HTMLTextAreaElement))return;
                  const original=field.value;
                  try{
                    const rows=(await import("../../../../scripts/editorial/usulan.json")).default;
                    const course=products.find(p=>String(p.id)===String(lessonEditing.product_id));
                    const item=rows.find(r=>r.course===course?.title&&r.title===lessonEditing.title);
                    if(!item){setError("Belum ada usulan untuk judul ini. Tinjau secara manual.");return;}
                    if(!field.isConnected||field.value!==original)return;
                    if(window.confirm("Ganti teks dalam formulir dengan usulan? Periksa isinya sebelum menyimpan sebagai draf.")){
                      field.value=item.body;
                      field.focus();
                    }
                  }catch{setError("Usulan gagal dimuat. Teks lama tetap tersedia.")}
                }}>Muat usulan untuk ditinjau</button>}
              <label>
                Teks materi
                <textarea
                  name="body"
                  defaultValue={String(lessonEditing?.body ?? "")}
                  maxLength={100000}
                />
              </label>
              <Input
                name="url"
                label="Tautan video / materi HTTPS (YouTube, Vimeo, MP4 atau WebM untuk video)"
                required={false}
                defaultValue={String(lessonEditing?.url ?? "")}
                maxLength={2000}
              />
              <section className="lr-upload">
                <label>
                  Unggah PDF, EPUB atau video MP4 kelas · maks. 20 MB
                  <input
                    type="file"
                    accept=".pdf,.epub,.mp4"
                    disabled={lessonUploading}
                    onChange={(e) => void uploadLessonFile(e.currentTarget.form, e.target.files?.[0])}
                  />
                </label>
                {lessonUploading && <p role="status">Mengunggah…</p>}
                <Notice message={lessonUploadError} error />
                {lessonFile && <p role="status">File privat terpasang · {lessonFile.split(".").pop()?.toUpperCase()}</p>}
                <details><summary>Lokasi file privat</summary>
                <label>
                  Path file privat
                  <input
                    name="filePath"
                    value={lessonFile}
                    onChange={(e) => setLessonFile(e.target.value)}
                    maxLength={300}
                  />
                </label></details>
                <p className="lr-muted">
                  Setelah unggahan berhasil, jenis materi menjadi File privat dan pratinjau publik dinonaktifkan. Untuk video besar, pilih Video dan masukkan tautan HTTPS.
                </p>
              </section>
              <p className="lr-muted">
                Letakkan file di volume privat storage/learning, bukan public.
                Materi ditampilkan sebagai teks aman. Pratinjau dapat dibuka
                tanpa pembelian dan mengabaikan jadwal bertahap.
              </p>
            </Form>
            </div>
            <div className="lr-card" id="lesson-list" style={{scrollMarginTop:96}}>
              <label>
                Cari materi
                <input
                  type="search"
                  value={lessonSearch}
                  onChange={(e) => {
                    setLessonSearch(e.target.value);
                    setSelectedLessons([]);
                  }}
                />
              </label>
              <label><input type="checkbox" checked={flaggedOnly} onChange={e=>{setFlaggedOnly(e.target.checked);setSelectedLessons([])}}/> Tampilkan hanya materi dengan penanda editorial</label>
              <p>{visibleLessons.length} materi ditemukan</p>
              {lessonProduct !== "all" && (
                <div className="lr-card">
                  <h3>
                    {String(
                      products.find((p) => String(p.id) === lessonProduct)
                        ?.title ?? "",
                    )}
                  </h3>
                  <p>
                    {countLessons(lessonProduct)} materi sesuai status produk
                  </p>
                  <button
                    onClick={() => {
                      const p = products.find(
                        (p) => String(p.id) === lessonProduct,
                      );
                      if (p) {
                        openProduct(p);
                      }
                    }}
                  >
                    Edit informasi produk
                  </button>
                  {selectedCourse && (
                    <p>
                      <button
                        disabled={busy || !missingDrafts}
                        onClick={() => void fillCourseDrafts()}
                      >
                        Lengkapi {missingDrafts} materi draf
                      </button>{" "}
                      <span className="lr-muted">
                        {activeCourseLessons.length}/7 materi aktif atau draf.
                        Tidak mengaktifkan produk arsip.
                      </span>
                    </p>
                  )}
                  <label>
                    Tautan video pengganti
                    <input
                      value={bulkUrl}
                      onChange={(e) => setBulkUrl(e.target.value)}
                      placeholder="https://..."
                    />
                  </label>
                  <button
                    disabled={busy}
                    onClick={() =>
                      setSelectedLessons(
                        visibleLessons
                          .filter(
                            (l) => l.kind === "video" && l.state !== "archived",
                          )
                          .map((l) => String(l.id)),
                      )
                    }
                  >
                    Pilih semua video yang tampil
                  </button>{" "}
                  <button
                    disabled={busy || !selectedLessons.length}
                    onClick={() => void bulkVideo()}
                  >
                    Ganti video terpilih ({selectedLessons.length})
                  </button>{" "}
                  <button
                    disabled={busy}
                    onClick={() =>
                      setSelectedLessons(
                        visibleLessons
                          .filter((l) => l.state === "draft")
                          .map((l) => String(l.id)),
                      )
                    }
                  >
                    Pilih semua draf yang tampil
                  </button>{" "}
                  <button
                    disabled={
                      busy ||
                      !visibleLessons.some(
                        (l) =>
                          l.state === "draft" &&
                          selectedLessons.includes(String(l.id)),
                      )
                    }
                    onClick={() => void publishSelectedDrafts()}
                  >
                    Terbitkan draf terpilih
                  </button>{" "}
                  <button
                    disabled={busy}
                    onClick={() => setSelectedLessons([])}
                  >
                    Batalkan pilihan
                  </button>
                  <p className="lr-muted">
                    Tinjau isi dan video sebelum publikasi. Penggantian video
                    hanya berlaku pada materi video; publikasi hanya berlaku
                    pada draf.
                  </p>
                </div>
              )}
              {!visibleLessons.length && (
                <EmptyState
                  title="Tidak ada materi yang ditampilkan"
                  description="Pilih produk lain, ubah pencarian, atau tambahkan materi."
                />
              )}
              <div className="lr-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Produk</th>
                      <th>Modul</th>
                      <th>Materi</th>
                      <th>Urutan</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleLessons.map((l) => (
                      <tr key={String(l.id)}>
                        <td>
                          {String(
                            products.find(
                              (p) => String(p.id) === String(l.product_id),
                            )?.title ?? l.product_id,
                          )}
                        </td>
                        <td>{String(l.module)}</td>
                        <td>
                          {lessonProduct !== "all" &&
                            l.state !== "archived" && (
                              <input
                                aria-label={`Pilih ${l.title}`}
                                type="checkbox"
                                disabled={busy}
                                checked={selectedLessons.includes(String(l.id))}
                                onChange={(e) =>
                                  setSelectedLessons((old) =>
                                    e.target.checked
                                      ? [...old, String(l.id)]
                                      : old.filter((id) => id !== String(l.id)),
                                  )
                                }
                              />
                            )}{" "}
                          {String(l.title)}
                        </td>
                        <td>{String(l.position ?? 0)}</td>
                        <td>{statusLabel(l.state)}</td>
                        <td>
                          {" "}
                          <button
                            disabled={lessonUploading}
                            onClick={() => {
                              if(lessonEditing?.id!==l.id){
                                if(!canReplaceLesson()) return;
                                setLessonChanged(false);
                                setLessonEditing(l);
                                setLessonFile(String(l.file_path ?? ""));
                                setLessonUploadError("");
                              }
                              requestAnimationFrame(()=>{
                                const editor=document.getElementById("lesson-editor");
                                const panel=editor?.querySelector("details");
                                if(panel) panel.open=true;
                                editor?.scrollIntoView?.({block:"start"});
                                editor?.querySelector<HTMLInputElement>('input[name="title"]')?.focus({preventScroll:true});
                              });
                            }}
                          >
                            Edit
                          </button>{" "}
                          <button
                            disabled={busy || l.state === "archived"}
                            onClick={() => void duplicateLesson(l)}
                          >
                            Duplikat
                          </button>{" "}
                          <button
                            disabled={busy || l.state === "archived"}
                            onClick={() => void duplicateModule(l)}
                          >
                            Salin modul
                          </button>{" "}
                          <button
                            className="lr-danger"
                            disabled={busy}
                            onClick={() => void remove("lesson", l)}
                          >
                            Arsipkan
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>}
          {(tab === "students" || visited.includes("students")) && <section hidden={tab !== "students"}>
            <h2>Peserta dan hak akses</h2>
            <details>
              <summary>Pendaftaran melalui affiliate</summary>
              <p className="lr-muted">
                Maksimal 200 akun terbaru yang memiliki asal referral. Riwayat
                ini mulai dicatat sejak rilis 0.10.3.
              </p>
              <Table
                rows={data.registrations ?? []}
                columns={[
                  ["participant_email", "Peserta"],
                  ["partner_email", "Affiliate pengundang"],
                  ["alias", "Alias referral"],
                  ["created_at", "Tanggal daftar"],
                  ["attribution_expires_at", "Batas atribusi"],
                ]}
              />
            </details>
            <details>
              <summary>Daftar akun untuk pemberian akses</summary>
              <Table
                rows={data.users ?? []}
                columns={[
                  ["email", "Email"],
                  ["active", "Aktif"],
                ]}
              />
            </details>
            <Form title="Berikan akses manual" actionName="grant" onDone={load}>
              {person}
              {selectProduct(true)}
              <Input
                name="reason"
                label="Alasan pemberian akses"
                maxLength={1000}
              />
            </Form>
            <div className="lr-card">
              <Table
                rows={data.grants ?? []}
                columns={[
                  ["id", "ID akses"],
                  ["email", "Email"],
                  ["title", "Kelas"],
                  ["status", "Status"],
                  ["expires_at", "Berakhir"],
                  ["last_lesson_id", "Materi terakhir"],
                  ["completed_count", "Materi selesai"],
                ]}
              />
            </div>
          </section>}
          {(tab === "promotions" || visited.includes("promotions")) && <section hidden={tab !== "promotions"}>
            <h2>Kupon</h2>
            <Form
              title="Buat / perbarui kupon"
              actionName="coupon.save"
              onDone={load}
              transform={(d) =>
                num(d, ["productId", "discount", "maxUses", "perUser"])
              }
            >
              {selectProduct()}
              <div className="lr-fields">
                <Input name="code" label="Kode" maxLength={40} />
                <Input name="discount" label="Diskon Rupiah" type="number" />
                <Input
                  name="maxUses"
                  label="Batas penggunaan total"
                  type="number"
                />
                <Input
                  name="perUser"
                  label="Batas per akun"
                  type="number"
                  defaultValue={1}
                />
                <Input
                  name="expiresAt"
                  label="Berakhir (opsional, zona waktu browser)"
                  type="datetime-local"
                  required={false}
                />
              </div>
            </Form>
            <div className="lr-card">
              <Table
                rows={data.coupons ?? []}
                columns={[
                  ["code", "Kode"],
                  ["product_id", "Produk"],
                  ["discount", "Diskon"],
                  ["max_uses", "Batas total"],
                  ["expires_at", "Berakhir"],
                ]}
              />
            </div>
          </section>}
          {(tab === "finance" || visited.includes("finance")) && <section hidden={tab !== "finance"}>
            <h2>Komisi</h2>
            <Form
              title="Tinjau komisi"
              actionName="commission"
              onDone={load}
              transform={(d) => num(d, ["id"])}
            >
              <RowSelect
                name="id"
                label="Pilih komisi"
                rows={(data.commissions ?? []).filter((r) =>
                  ["pending", "approved"].includes(String(r.state)),
                )}
                display={(r) =>
                  String(r.email) +
                  " · " +
                  rupiah(r.amount) +
                  " · " +
                  statusLabel(r.state)
                }
              />
              <label>
                Status berikutnya
                <select name="state">
                  <option value="approved">Disetujui (dari pending)</option>
                  <option value="available">Tersedia (dari approved)</option>
                  <option value="rejected">Ditolak</option>
                </select>
              </label>
              <Input name="reason" label="Alasan" maxLength={1000} />
            </Form>
            <div className="lr-card">
              <Table
                rows={data.commissions ?? []}
                columns={[
                  ["id", "ID"],
                  ["email", "Mitra"],
                  ["purchase_id", "Pembelian"],
                  ["amount", "Nominal"],
                  ["state", "Status"],
                  ["reason", "Catatan"],
                ]}
              />
            </div>
            <h2>Pencairan manual</h2>
            <Form
              title="Proses pencairan"
              actionName="payout"
              onDone={load}
              transform={(d) => num(d, ["id"])}
            >
              <RowSelect
                name="id"
                label="Pilih permintaan pencairan"
                rows={(data.payouts ?? []).filter((r) =>
                  ["requested", "approved"].includes(String(r.state)),
                )}
                display={(r) =>
                  String(
                    (data.users ?? []).find((u) => u.id === r.user_id)?.email ??
                      r.user_id,
                  ) +
                  " · " +
                  rupiah(r.amount) +
                  " · " +
                  statusLabel(r.state)
                }
              />
              <label>
                Tindakan
                <select name="state">
                  <option value="approved">Setujui permintaan</option>
                  <option value="paid">Catat sudah ditransfer</option>
                  <option value="rejected">Tolak dengan alasan</option>
                </select>
              </label>
              <Input
                name="reason"
                label="Alasan / referensi bukti transfer (wajib untuk dibayar)"
                maxLength={1000}
              />
              <p className="lr-muted">
                Sistem mencatat pencairan. Admin melakukan transfer bank secara
                manual setelah memeriksa nominal dan rekening.
              </p>
            </Form>
            <div className="lr-card">
              <Table
                rows={(data.payouts ?? []).map((r) => ({
                  ...r,
                  partner_email:
                    (data.users ?? []).find((u) => u.id === r.user_id)?.email ??
                    r.user_id,
                }))}
                columns={[
                  ["id", "ID"],
                  ["partner_email", "Mitra"],
                  ["amount", "Nominal"],
                  ["details", "Rekening tujuan"],
                  ["state", "Status"],
                  ["reference", "Bukti / referensi"],
                ]}
              />
            </div>
          </section>}
          {(tab === "certificates" || visited.includes("certificates")) && <section hidden={tab !== "certificates"}>
            <h2>Sertifikat penyelesaian</h2>
            <Form
              title="Terbitkan sertifikat setelah materi wajib selesai"
              actionName="certificate.issue"
              onDone={load}
              transform={(d) => num(d, ["productId"])}
            >
              {person}
              {selectProduct()}
              <Input name="name" label="Nama peserta di sertifikat" />
            </Form>
            <Form
              title="Cabut sertifikat"
              actionName="certificate.revoke"
              onDone={load}
            >
              <Input
                name="code"
                label="Nomor sertifikat dari halaman verifikasi"
                maxLength={100}
              />
              <Input name="reason" label="Alasan pencabutan" maxLength={1000} />
            </Form>
          </section>}
          {(tab === "support" || visited.includes("support")) && <section hidden={tab !== "support"}>
            <h2>Bantuan peserta</h2>
            {(data.tickets ?? []).map((t) => {
              const number = /^Konfirmasi transfer (KS-[a-z0-9-]+)$/i.exec(String(t.subject))?.[1];
              if (!number || t.state !== "open") return null;
              return <details key={String(t.id)} className="lr-card" style={{overflowWrap:"anywhere"}}>
                <summary>Transfer menunggu pemeriksaan · Tiket #{String(t.id)}</summary>
                <p>{String(t.message)}</p>
                <p>Cocokkan identitas pemesan, nominal dan mutasi bank. Tutup tiket setelah menjawab peserta.</p>
                <Link href={"/admin/pesanan?q="+encodeURIComponent(number)}>Cari pesanan {number} →</Link>
              </details>;
            })}
            <Form
              title="Jawab tiket"
              actionName="ticket.reply"
              onDone={load}
              transform={(d) => num(d, ["id"])}
            >
              <RowSelect
                name="id"
                label="Pilih tiket bantuan"
                rows={data.tickets ?? []}
                display={(r) => "#" + r.id + " · " + String(r.subject)}
              />
              <label>
                Jawaban
                <textarea name="reply" required maxLength={5000} />
              </label>
            </Form>
            <div className="lr-card">
              <Table
                rows={(data.tickets ?? []).map((r) => ({
                  ...r,
                  participant_email:
                    (data.users ?? []).find((u) => u.id === r.user_id)?.email ??
                    r.user_id,
                }))}
                columns={[
                  ["id", "ID"],
                  ["participant_email", "Peserta"],
                  ["subject", "Subjek"],
                  ["message", "Pesan"],
                  ["reply", "Jawaban"],
                  ["state", "Status"],
                ]}
              />
            </div>
          </section>}
          {(tab === "system" || visited.includes("system")) && <section hidden={tab !== "system"}>
            <h2>Antrean pemenuhan</h2>
            <p className="lr-muted">
              Worker memproses pesanan lunas secara berkala. Transaksi
              pembayaran tetap tersimpan ketika pemenuhan perlu dicoba ulang.
            </p>
            <button
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                try {
                  await action({ action: "reconcile" });
                  await load();
                } catch (e) {
                  setError(e instanceof Error ? e.message : "Gagal.");
                } finally {
                  setBusy(false);
                }
              }}
            >
              Periksa antrean sekarang
            </button>
            <div className="lr-card">
              <Table
                rows={data.jobs ?? []}
                columns={[
                  ["order_id", "Pesanan"],
                  ["attempts", "Percobaan"],
                  ["last_error", "Pemeriksaan"],
                ]}
              />
            </div>
          </section>}
        </div>
      </div>
    </main>
  );
}
