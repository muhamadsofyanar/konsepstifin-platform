"use client";
import Link from "next/link";
import { useState, useEffect } from "react";
import MenuIcon from "../../admin/menu-icon";
import ui from "./personal.module.css";

import { createPortal } from "react-dom";
const tabs = [
  ["/akun", "Beranda"],
  ["/belajar?tab=classes", "Belajar"],
  ["/belajar?tab=catalog", "Jelajahi"],
  ["/akun/aktivitas", "Kabar"],
  ["/akun/profil", "Saya"],
];
const business = [
  ["/akun/mitra?tab=growth", "Beranda"],
  ["/akun/mitra?tab=products", "Produk"],
  ["/akun/mitra?tab=activity", "Referral"],
  ["/akun/mitra?tab=commissions", "Komisi"],
  ["/akun/mitra?tab=links", "Tautan"],
];
const promoter = [
  ["/akun/mitra?tab=growth", "Beranda"],
  ["/akun?kontak=semua", "Kontak"],
  ["/akun/mitra/agenda", "Agenda"],
  ["/akun/mitra?tab=commissions", "Komisi"],
  ["/akun/mitra?tab=links", "Tautan"],
];
const management = [
  ["/admin", "Beranda"],
  ["/admin/member", "Member"],
  ["/admin/pesanan", "Pesanan"],
  ["/admin/pesan", "Pesan"],
  ["/admin/kelas", "Produk"],
];
export function quickLinks(roles: readonly string[], active = "") {
  const admin = roles.some((r) => r === "admin" || r === "super_admin");
  const partner = roles.some((r) => r === "promoter" || r === "affiliate");
  if (admin && (active === "/admin" || active.startsWith("/admin/"))) {
    return {
      name: "admin",
      links: management,
      current: management.find(
        ([url]) =>
          url === active || (url !== "/admin" && active.startsWith(url + "/")),
      )?.[0],
    };
  }
  if (roles.includes("promoter")) {
    const index = active === "/akun" || active.startsWith("/akun?kontak=") || active === "/admin/whatsapp" ? 1
      : active === "/akun/mitra/agenda" ? 2
      : active === "/akun/mitra?tab=commissions" ? 3
      : active === "/akun/mitra?tab=links" ? 4
      : active.startsWith("/akun/mitra") || active === "/akun/voucher" ? 0 : -1;
    if (index >= 0) return { name: "mitra", links: promoter, current: promoter[index][0] };
  }
  if (
    partner &&
    (active === "/akun" ||
      active.startsWith("/akun/mitra") ||
      active === "/admin/whatsapp" ||
      active === "/akun/voucher")
  ) {
    return {
      name: "mitra",
      links: business,
      current:
        active === "/akun/mitra" || active === "/akun"
          ? business[0][0]
          : active,
    };
  }
  const links = tabs.map(([url, label]) => [
    url === "/akun" && (admin || partner || roles.includes("branch_manager"))
      ? "/akun?ruang=pribadi"
      : url,
    label,
  ]);
  const current =
    active === "/akun/ebook" ||
    active.startsWith("/belajar/kelas/") ||
    active === "/akun/perjalanan" || active === "/belajar?tab=certificates"
      ? links[1][0]
      : active === "/belajar?tab=orders" || active === "/akun/pesan" || active === "/belajar?tab=support"
        ? links[3][0]
        : active === "/akun/keamanan" || active === "/akun/metode-masuk" || active === "/akun/jalur-promotor"
          ? links[4][0]
          : active;
  return { name: "member", links, current };
}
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
  if (!mobile) return null;
  const { links, current, name } = quickLinks(roles, active);
  return createPortal(
    <nav
      className={ui.tabs}
      aria-label={"Navigasi cepat " + name}
      data-quick={name}
    >
      {links.map(([href, label]) => (
        <Link
          key={href}
          href={href}
          aria-current={href === current ? "page" : undefined}
        >
          <MenuIcon href={href} />
          {label}
          {href === "/akun/aktivitas" && <Unread />}
        </Link>
      ))}
    </nav>,
    document.body,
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
