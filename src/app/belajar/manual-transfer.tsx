"use client";
import { useState } from "react";
import Link from "next/link";
import { action, rupiah, type DataRow } from "./ui";
export default function ManualTransfer({
  order,
  remaining,
}: {
  order: DataRow;
  remaining: number;
}) {
  const bank = order.transfer as DataRow | undefined;
  const [state, set] = useState(""),
    [copy, say] = useState("");
  if (state === "sent" || order.confirmation_pending === true)
    return (
      <p role="status">
        Konfirmasi diterima. Tunggu verifikasi admin dan jangan bayar ulang.{" "}
        <Link href="/belajar?tab=support">Lihat tiket</Link>
      </p>
    );
  if (!bank)
    return (
      <p>
        Transfer sedang dijeda. Jangan kirim dana.{" "}
        <Link href="/belajar?tab=support">Tanyakan status ke admin</Link>
      </p>
    );
  return (
    <section className="lr-inline-notice">
      <h4>Transfer bank</h4>
      <p>
        {String(bank.bankName)} · <strong>{String(bank.accountNumber)}</strong>{" "}
        · a.n. {String(bank.accountHolder)}
      </p>
      <button
        type="button"
        className="lr-secondary"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(
              String(bank.accountNumber).replace(/[^0-9]/g, ""),
            );
            say("Nomor rekening disalin.");
          } catch {
            say("Salin nomor rekening di atas secara manual.");
          }
        }}
      >
        Salin rekening
      </button>{" "}
      <span role="status">{copy}</span>
      <p>
        Cantumkan nomor pesanan saat transfer. Jika sudah mentransfer, tunggu
        verifikasi admin dan jangan bayar ulang.
      </p>
      <details>
        <summary>Saya sudah transfer</summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (state === "busy") return;
            const fields = new FormData(e.currentTarget);
            set("busy");
            try {
              await action({
                action: "ticket",
                subject: "Konfirmasi transfer " + String(order.number),
                message:
                  "Pengirim: " +
                  String(fields.get("name")).trim() +
                  " · Tanggal: " +
                  fields.get("date") +
                  " · Nominal: " +
                  rupiah(Number(fields.get("amount"))),
              });
              set("sent");
            } catch {
              set("failed");
            }
          }}
        >
          <div className="lr-fields">
            <label>
              Nama pengirim
              <input name="name" required maxLength={100} pattern=".*\S.*" />
            </label>
            <label>
              Tanggal transfer
              <input type="date" name="date" required />
            </label>
            <label>
              Nominal transfer (Rp)
              <input
                type="number"
                min={1}
                max={remaining}
                name="amount"
                defaultValue={remaining}
                required
              />
            </label>
          </div>
          <button disabled={state === "busy"}>Kirim konfirmasi ke admin</button>
          {state === "failed" && (
            <p role="alert">
              Periksa riwayat bantuan sebelum mengirim kembali.
            </p>
          )}
        </form>
      </details>
    </section>
  );
}
