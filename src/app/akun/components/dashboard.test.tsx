import { expect, it } from "vitest";
import { quickLinks } from "./member-tabs";
import { invitation } from "../study/engage";
import { safeReturnPath } from "@/lib/product-links";
it("keeps five consistent destinations per workspace and isolates admin actions", () => {
  for (const [role, home] of [
    ["member", "/akun"],
    ["promoter", "/akun/mitra"],
    ["admin", "/admin"],
    ["super_admin", "/admin"],
  ]) {
    const { links } = quickLinks([role], home);
    expect(new Set(links.map(([url]) => url)).size).toBe(5);
    for (const [url] of links) {
      const selected = quickLinks([role], url);
      expect(selected.current).toBe(url);
      expect(selected.links).toEqual(links);
    }
  }
  expect(quickLinks(["member"], "/admin").name).toBe("member");
  expect(quickLinks(["promoter"], "/akun?ruang=pribadi").name).toBe("member");
  expect(quickLinks(["admin"], "/admin/pesanan/123").current).toBe(
    "/admin/pesanan",
  );
  expect(quickLinks(["member"], "/akun/ebook").current).toBe(
    "/belajar?tab=classes",
  );
});
it("invites friends to a safe free shelf without account or partner identifiers", () => {
  const url = new URL(invitation("https://example.test/akun?private=yes"));
  expect(url.pathname).toBe("/akun/daftar");
  expect([...url.searchParams.keys()]).toEqual([
    "next",
    "utm_source",
    "utm_medium",
    "utm_campaign",
  ]);
  expect(safeReturnPath(url.searchParams.get("next"))).toBe(
    "/akun/ebook?filter=gratis",
  );
  expect(safeReturnPath("/akun/ebook?filter=gratis&next=//evil.test")).toBe(
    "/akun",
  );
});
it("separates contacts from the business home without changing affiliate navigation", () => {
  const roles = ["promoter", "super_admin"];
  const home = quickLinks(roles, "/akun/mitra");
  expect(home.current).toBe("/akun/mitra?tab=growth");
  expect(quickLinks(roles, "/akun?kontak=due").current).toBe("/akun?kontak=semua");
  expect(quickLinks(roles, "/akun/mitra/agenda").current).toBe("/akun/mitra/agenda");
  expect(quickLinks(roles, "/akun?ruang=pribadi").name).toBe("member");
  expect(quickLinks(roles, "/admin/member").current).toBe("/admin/member");
  expect(quickLinks(["affiliate"], "/akun/mitra").links.flat()).not.toContain("Kontak");
});
it("keeps the learning tab selected throughout a learning visit", () => {
  for (const route of ["/akun/ebook", "/belajar?tab=classes", "/belajar?tab=orders", "/belajar?tab=support"]) {
    expect(quickLinks(["member"], route).current).toBe("/belajar?tab=classes");
  }
  expect(quickLinks(["member"], "/akun/aktivitas").current).toBe("/akun/aktivitas");
});
