import { createHmac, timingSafeEqual } from "node:crypto";
export function signAction(id: string) {
  const key = process.env.ACCOUNT_LINK_SECRET;
  if (!key || key.length < 32) throw Error("Konfigurasi tautan belum lengkap");
  return (
    id +
    "." +
    createHmac("sha256", key)
      .update("ks:v1:" + id)
      .digest("hex")
  );
}
export function checkAction(value: string) {
  if (!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(value)) return null;
  const id = value.slice(0, 36);
  return timingSafeEqual(Buffer.from(value), Buffer.from(signAction(id)))
    ? id
    : null;
}
export function actionURL(kind: string, id: string) {
  const url = new URL("/akun/konfirmasi", process.env.PLATFORM_ORIGIN);
  if (url.protocol !== "https:" && url.hostname !== "localhost")
    throw Error("HTTPS diperlukan");
  url.hash = kind + "/" + signAction(id);
  return url.href;
}
