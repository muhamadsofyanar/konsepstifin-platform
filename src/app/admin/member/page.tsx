import { redirect } from "next/navigation";
import { getAdminPrincipal } from "@/lib/admin-auth";
import Console from "./console";
export default async function Page() {
  const actor = await getAdminPrincipal();
  if (!actor) redirect("/admin/login");
  return <Console owner={actor.roles.includes("super_admin")} />;
}
