import { redirect } from "next/navigation";
import { getAdminPrincipal } from "@/lib/admin-auth";
import Console from "./console";
export default async function Page({searchParams}:{searchParams:Promise<{segment?:string}>}) {
  const actor = await getAdminPrincipal();
  if (!actor) redirect("/admin/login");
  const {segment}=await searchParams;
  const initial=segment==="mail"&&actor.roles.includes("super_admin")?"mail":segment && ["access","review","welcome","test","promoter","inactive"].includes(segment)?segment:"";
  return <Console key={initial} initialSegment={initial} owner={actor.roles.includes("super_admin")} />;
}
