"use client";
import MailCenter from "./mail-center";
import ContactSync from "./contact-sync";
import { useEffect, useState, type ReactNode } from "react";
import "./tabs.css";
const labels = [
  ["status", "Ringkasan"],
  ["payment-gateway", "Gateway"],
  ["mailketing", "Mailketing"],
  ["integrasi", "Integrasi"],
  ["promo-pusat", "Promo"],
  ["member-terdaftar", "Member"],
  ["akses-cabang", "Cabang"],
  ["pembayaran-admin", "Transfer"],
  ["akun-admin", "Admin"],
  ["ai-artikel", "AI artikel"],
  ["penyimpanan-admin", "Pemulihan"],
];
export default function Tabs({
  owner,
  slots,
}: {
  owner: boolean;
  slots: Record<string, ReactNode>;
}) {
  const menu = labels.filter(
    ([id]) => owner || !["akses-cabang", "mailketing"].includes(id),
  );
  const [contact, updateContact] = useState<boolean>();
  const [active, select] = useState("status");
  useEffect(() => {
    function sync() {
      const id = location.hash.slice(1);
      select(
        labels.some(
          ([key]) =>
            key === id &&
            (owner || !["akses-cabang", "mailketing"].includes(key)),
        )
          ? id
          : "status",
      );
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [owner]);
  const panel =
    active === "payment-gateway"
      ? "integrasi"
      : active === "akun-admin"
        ? "pembayaran-admin"
        : active;
  return (
    <div className="settings19" data-page={active}>
      <nav aria-label="Bagian pengaturan">
        {menu.map(([id, title]) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={id === active ? "page" : undefined}
            onClick={() => select(id)}
          >
            {title}
          </a>
        ))}
      </nav>
      {Object.entries(slots).map(([id, slot]) => (
        <div hidden={panel !== id} key={id}>
          {id === "mailketing" && owner && panel === id && (
            <>
              <ContactSync onChange={updateContact} />
              {slot && <MailCenter contact={contact} />}
            </>
          )}
          {slot}
        </div>
      ))}
    </div>
  );
}
