type Destination = { href: string; label: string };

// Navigation only. Each destination still checks its own permissions.
export function roleDestinations(roles: readonly string[]): Destination[] {
  const links: Destination[] = [];
  const has = (role: string) => roles.includes(role);
  if (has('super_admin') || has('admin')) {
    links.push({href:'/admin', label:has('super_admin') ? 'Super Admin' : 'Admin'});
  }
  if (has('branch_manager')) links.push({href:'/akun/cabang', label:'Branch Manager · Cabang'});
  if (has('promoter')) links.push({href:'/akun/mitra?tab=growth', label:'Promotor · Pusat bisnis'});
  if (has('affiliate')) links.push({href:'/akun/mitra?tab=links', label:'Afiliasi · Tautan saya'});
  if (has('member') || links.length) links.push({href:'/belajar?tab=classes', label:has('member') ? 'Member · Ruang belajar' : 'Ruang belajar pribadi'});
  return links;
}

export function loginHome(roles: readonly string[]) {
  const first = roleDestinations(roles)[0];
  return first && !first.href.startsWith('/belajar') ? first.href : '/akun';
}
