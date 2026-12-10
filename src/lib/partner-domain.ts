const reserved = new Set(['www','app','api','admin','mail','smtp','imap','pop','webmail','autodiscover','ftp','cdn','assets','static','status','staging','dev','mitra','ns1','ns2']);
export function partnerDomain(origin: string) {
  const base = (process.env.PLATFORM_PARTNER_DOMAIN?.trim() || process.env.PARTNER_SUBDOMAIN_BASE?.trim())?.toLowerCase();
  if (!base) return null;
  let site: URL;
  try { site = new URL(origin); } catch { return null; }
  return site.protocol === 'https:' && base === site.hostname
    && base.split('.').every(validLabel) ? base : null;
}
function validLabel(value: string) {
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(value);
}
export function partnerShareUrl(origin: string, alias: string) {
  const base = partnerDomain(origin);
  return base && validLabel(alias) && !reserved.has(alias) ? `https://${alias}.${base}/` : `${origin}/r/${alias}`;
}
export function partnerRedirect(host: string, path: string, search: string, origin: string) {
  const base = partnerDomain(origin);
  if (!base || !host.endsWith('.' + base)) return undefined;
  const alias = host.slice(0, -(base.length + 1));
  if (reserved.has(alias) || alias.includes('.')) return undefined;
  if (!validLabel(alias)) return null;
  const publicEntry = /^\/(?:tes-stifin|jadi-promotor|belajar|affiliate|promotor|kontak|edukasi)\/?$/.test(path)
    || /^\/produk\/layanan\/[a-zA-Z0-9-]+$/.test(path)
    || /^\/produk\/[a-z0-9]+(?:-[a-z0-9]+)*$/.test(path);
  if (path !== '/' && !publicEntry) return undefined;
  const url = new URL('/r/' + alias, origin);
  url.search = search;
  if (publicEntry) url.searchParams.set('to', path + search);
  return url;
}

export function storefrontAlias(host: string, origin: string) {
  const base = partnerDomain(origin);
  if (!base || !host.endsWith('.' + base)) return null;
  const alias = host.slice(0, -(base.length + 1));
  return validLabel(alias) && !reserved.has(alias) ? alias : null;
}
export function usePartnerStorefront(path: string, query: URLSearchParams) {
  return path === '/' && !query.has('product') && !query.has('to');
}
