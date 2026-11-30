const reserved = new Set(['www','app','api','admin','mail','smtp','imap','pop','webmail','autodiscover','ftp','cdn','assets','static','status','staging','dev','mitra','ns1','ns2']);
export function partnerDomain(origin: string) {
  const base = process.env.PARTNER_SUBDOMAIN_BASE?.trim().toLowerCase();
  const site = new URL(origin);
  return base && site.protocol === 'https:' && base === site.hostname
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
  if (path !== '/' || !validLabel(alias)) return null;
  const url = new URL('/r/' + alias, origin);
  url.search = search;
  return url;
}
