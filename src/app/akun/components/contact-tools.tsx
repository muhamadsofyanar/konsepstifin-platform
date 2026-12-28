"use client";
import { useState } from "react";
import ui from "./operations.module.css";
const samples = [
  [
    "Perkenalan",
    "Terima kasih sudah bertanya tentang STIFIn. Apakah sekarang waktu yang nyaman untuk membahas kebutuhan Anda?",
  ],
  [
    "Tindak lanjut",
    "Apakah ada yang ingin ditanyakan setelah membaca informasi sebelumnya? Jika belum ingin melanjutkan, tidak apa-apa.",
  ],
  [
    "Konfirmasi jadwal",
    "Apakah waktu dan tempat yang kita bahas masih sesuai? Mohon konfirmasi sebelum saya mencatat jadwal.",
  ],
  [
    "Jalur promotor",
    "Apakah Anda ingin membahas tahapan belajar, biaya pelatihan, atau proses verifikasi promotor?",
  ],
];
export function ContactDraft({ name,phone,proposal }: { name: string;phone?:string;proposal?:string|null }) {
  const [index, select] = useState(proposal?2:0),
    [drafts, edit] = useState<Record<number, string>>({}),
    [notice, say] = useState("");
  const text = drafts[index] ?? "Halo " + name + ", " + (index===2&&proposal?'Kami menerima usulan tes '+proposal+' waktu setempat. Apakah waktu tersebut masih sesuai? Kami akan memeriksa ketersediaan promotor dan lokasi.':samples[index][1]);
  return (
    <details style={{ gridColumn: "1/-1" }}>
      <summary>Siapkan pesan pribadi</summary>
      <div className={ui.panel}>
        <label>
          Tujuan pesan
          <select
            value={index}
            onChange={(e) => {
              select(+e.target.value);
              say("");
            }}
          >
            {samples.map(([title], i) => (
              <option key={title} value={i}>
                {title}
              </option>
            ))}
          </select>
        </label>
        <label>
          Draf untuk {name}
          <textarea
            rows={4}
            maxLength={1500}
            value={text}
            onChange={(e) => {
              edit({ ...drafts, [index]: e.target.value });
              say("");
            }}
          />
        </label>
        <small>
          Periksa izin dan isi sebelum menghubungi. Draf hanya di halaman ini.
          Saat Anda membuka WhatsApp, nomor dan draf diteruskan ke WhatsApp. Periksa tujuan sebelum menekan Kirim.
        </small>
        <button
          type="button"
          disabled={!text.trim()}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              say("Pesan disalin.");
            } catch {
              say("Pilih teks lalu salin secara manual.");
            }
          }}
        >
          Salin draf
        </button>
        {phone&&/^628\d{8,11}$/.test(phone)&&text.trim()&&<a href={'https://wa.me/'+phone+'?text='+encodeURIComponent(text.trim())} target="_blank" rel="noopener noreferrer">Buka draf di WhatsApp ↗</a>}
        {notice && <span role="status">{notice}</span>}
      </div>
    </details>
  );
}
export function schedulePreset(days: number, now = new Date()) {
  const date = new Date(now.getTime() + 7 * 3600000 + days * 86400000);
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate(), 2),
  ).toISOString();
}
