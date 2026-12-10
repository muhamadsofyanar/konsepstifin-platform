import { safePaymentUrl } from "./payment-url";
export function readyPaymentUrl(result: Record<string, unknown> | null): string | null {
  if (!result || result.paymentSetupStatus !== "ready" || !["unpaid", "partial"].includes(String(result.paymentStatus)) || typeof result.paymentUrl !== "string") return null;
  if (result.paymentExpiresAt && !(Date.parse(String(result.paymentExpiresAt)) > Date.now())) return null;
  return safePaymentUrl(result.paymentUrl);
}
