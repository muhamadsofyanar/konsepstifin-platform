"use server";
import { getAccountPrincipal } from "@/lib/identity/server";
import { getPromoterPortal } from "@/lib/network-store";

export async function findContacts(term: string, page: number) {
  if (
    typeof term !== "string" ||
    term.trim().length < 2 ||
    term.length > 100 ||
    !Number.isSafeInteger(page) ||
    page < 1 ||
    page > 21474837
  )
    return null;
  const principal = await getAccountPrincipal();
  if (
    !principal?.active ||
    !principal.sessionValid ||
    !principal.roles.includes("promoter")
  )
    return null;
  const result = await getPromoterPortal(
    principal.userId,
    "",
    page,
    false,
    term.trim(),
  );
  if (!result) return null;
  return { leads: result.leads, total: result.total };
}
