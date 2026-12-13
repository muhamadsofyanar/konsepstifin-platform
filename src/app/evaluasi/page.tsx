import { redirect } from "next/navigation";
import { getAccountPrincipal } from "@/lib/identity/server";
import Panel from "./panel";
import "./ui.css";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ admin?: string; p?: string }>;
}) {
  const s = await searchParams,
    a = await getAccountPrincipal();
  if (!a?.active || !a.sessionValid) redirect("/akun/login");
  if (s.admin && !a.roles.some((r) => ["admin", "super_admin"].includes(r)))
    redirect("/belajar");
  return <Panel admin={!!s.admin} p={Number(s.p) || 0} />;
}
