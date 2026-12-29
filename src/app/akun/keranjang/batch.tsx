"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { action } from "../../belajar/ui";
export default function Batch({
  items,
  contact,
  methods,
  user,
}: {
  items: { id: number; title: string; price: number }[];
  contact: { name: string; phone: string };
  methods: string[];
  user: string;
}) {
  const lock = useRef(false);
  const [status, setStatus] = useState(""),
    [started, start] = useState(false);
  if (!methods.length) return <p>Pembayaran sedang dijeda.</p>;
  return (
    <form
      className="batch18"
      onSubmit={async (e) => {
        e.preventDefault();
        if (lock.current) return;
        const fields = new FormData(e.currentTarget);
        if (
          !String(fields.get("name") || "").trim() ||
          !String(fields.get("phone") || "").trim()
        ) {
          setStatus("Lengkapi nama dan nomor WhatsApp.");
          return;
        }
        lock.current = true;
        start(true);
        let done = 0;
        for (const item of items) {
          setStatus(
            "Memproses " +
              (done + 1) +
              " dari " +
              items.length +
              " · " +
              item.title,
          );
          try {
            const result = await action({
              action: "checkout",
              key: crypto.randomUUID(),
              productId: item.id,
              expectedPrice: item.price,
              cartOwner: user,
              preventDuplicate: true,
              name: fields.get("name"),
              phone: fields.get("phone"),
              gateway: fields.get("gateway"),
            });
            done++;
            if (result.paymentSetupStatus === "needs_attention") {
              setStatus(
                done +
                  " pesanan tercatat. Lanjutkan pembayaran dari Pembelian saya sebelum memproses sisanya.",
              );
              return;
            }
          } catch (error) {
            setStatus(
              done +
                " pesanan terkonfirmasi. Proses berhenti pada " +
                item.title +
                ". " +
                (error instanceof Error
                  ? error.message
                  : "Periksa riwayat sebelum mencoba lagi."),
            );
            return;
          }
        }
        setStatus(
          done +
            " pesanan tercatat. Buka Pembelian saya untuk membayar setiap tagihan.",
        );
      }}
    >
      <h2>Checkout semua produk tersedia</h2>
      <p>
        Setiap produk memiliki tagihan sendiri. Untuk menggunakan kupon, pilih
        Checkout pada produk di atas.
      </p>
      {!started && (
        <>
          <details
            open={!contact.name.trim() || !contact.phone.trim()}
            onInvalidCapture={(e) => {
              e.currentTarget.open = true;
            }}
          >
            <summary>
              Data peserta · {contact.name || "Lengkapi data"} · Periksa atau
              ubah
            </summary>
            <label>
              Nama peserta
              <input
                autoComplete="name"
                name="name"
                defaultValue={contact.name}
                required
                maxLength={200}
              />
            </label>
            <label>
              WhatsApp
              <input
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                maxLength={40}
                defaultValue={contact.phone}
              />
            </label>
          </details>
          {methods.length === 1 ? (
            <>
              <input type="hidden" name="gateway" value={methods[0]} />
              <p>
                Pembayaran melalui {methods[0] === "manual" ? "transfer bank" : methods[0] === "doit" ? "Doit.id" : "Moota"}
              </p>
            </>
          ) : (
            <label>
              Pembayaran
              <select name="gateway">
                {methods.map((m) => (
                  <option key={m} value={m}>
                    {m === "doit" ? "Doit.id" : "Moota"}
                  </option>
                ))}
              </select>
            </label>
          )}
          <button>
            Buat {items.length} pesanan · Rp
            {items.reduce((s, i) => s + i.price, 0).toLocaleString("id-ID")}
          </button>
        </>
      )}
      <p role="status">{status}</p>
      {started && <Link href="/belajar?tab=orders">Buka Pembelian saya →</Link>}
    </form>
  );
}
