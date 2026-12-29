"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import MenuIcon from "../../admin/menu-icon";
import ui from "./personal.module.css";

const tabs = [
  ["/akun", "Beranda"],
  ["/belajar?tab=classes", "Belajar"],
  ["/belajar?tab=catalog", "Katalog"],
  ["/akun/aktivitas", "Aktivitas"],
  ["/akun/profil", "Akun"],
];
import { ordinaryMember } from "@/lib/ordinary-member";
export function MemberTabs({
  active,
  roles,
}: {
  active?: string;
  roles: readonly string[];
}) {
  const [mobile, setMobile] = useState(false);
  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia("(max-width: 760px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  if (!mobile || !ordinaryMember(roles)) return null;
  return (
    <nav className={ui.tabs} aria-label="Navigasi cepat member">
      {tabs.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={href === active ? "page" : undefined}
        >
          <MenuIcon href={href} />
          {label}
          {href === "/akun/aktivitas" && <Unread />}
        </Link>
      ))}
    </nav>
  );
}
let pending: Promise<number> | undefined;
function fetchUnread() {
  pending ??= fetch("/api/account/study/alerts", { cache: "no-store" })
    .then(async (r) => (r.ok ? (await r.json()).unread : 0))
    .catch(() => 0)
    .finally(() => {
      pending = undefined;
    });
  return pending;
}
export function Unread() {
  const [count, set] = useState(0);
  useEffect(() => {
    let live = true,
      seq = 0;
    function update() {
      const token = ++seq;
      void fetchUnread().then((n) => {
        if (live && seq === token && Number.isInteger(n)) set(n);
      });
    }
    update();
    window.addEventListener("focus", update);
    window.addEventListener("ks-seen", update);
    return () => {
      live = false;
      window.removeEventListener("focus", update);
      window.removeEventListener("ks-seen", update);
    };
  }, []);
  return count > 0 ? (
    <span
      className={ui.badge}
      aria-label={count + " notifikasi belajar belum dibaca"}
    >
      {count > 99 ? "99+" : count}
    </span>
  ) : null;
}
export function AlertList({
  items,
}: {
  items: { id: string; message: string; date: string; fresh: boolean }[];
}) {
  const [status, set] = useState("");
  const unread = items.some((n) => n.fresh) && status !== "done";
  return (
    <>
      {unread && (
        <button
          type="button"
          disabled={status === "busy"}
          onClick={async () => {
            set("busy");
            try {
              const r = await fetch("/api/account/study/alerts", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ through: items[0].id }),
              });
              if (!r.ok || !(await r.json()).saved) throw Error();
              set("done");
              pending = undefined;
              window.dispatchEvent(new Event("ks-seen"));
            } catch {
              set("failed");
            }
          }}
        >
          {status === "busy" ? "Menyimpan…" : "Tandai semua sudah dibaca"}
        </button>
      )}
      {status === "failed" && (
        <p role="alert">Status belum tersimpan. Coba lagi.</p>
      )}
      {status === "done" && <p role="status">Notifikasi sudah dibaca.</p>}
      {items.map((n) => (
        <article key={n.id}>
          {unread && n.fresh && <span className={ui.new}>Baru</span>}
          <strong>{n.message}</strong>
          <small>{n.date}</small>
        </article>
      ))}
    </>
  );
}
