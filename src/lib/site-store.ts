import "server-only";
import { cache } from "react";
import { getDatabaseClient } from "./article-store";
import type { Copy } from "./site-copy";
export type Revision = { version: number; body: Copy; previous: Copy | null };
export async function readSite(key: string): Promise<Revision> {
  const blank = { version: 0, body: {}, previous: null };
  try {
    const [r] =
      await getDatabaseClient()`SELECT version,body,previous FROM ks_site_copy WHERE page_key=${key}`;
    return r
      ? { version: Number(r.version), body: r.body, previous: r.previous }
      : blank;
  } catch (e) {
    if ((e as { code?: string }).code === "42P01") return blank;
    throw e;
  }
}
export const publicCopy = cache(async (key: string): Promise<Copy> => {
  try {
    return (await readSite(key)).body;
  } catch (e) {
    console.error("site.load", (e as { code?: string }).code);
    return {};
  }
});
