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
<<<<<<< HEAD

export function allowedWorkspace(roles: readonly string[], requested: unknown) {
  return roleDestinations(roles).find(d => d.href === requested)?.href;
}

export function preferredHome(roles: readonly string[], saved?: string) {
  return allowedWorkspace(roles, saved) ?? loginHome(roles);
}

export function workspaceTitle(roles: readonly string[], path: string, active?: string) {
  if (path === '/akun/cabang') return 'Cabang';
  if (path.startsWith('/belajar')) return 'Ruang belajar';
  if (path === '/akun/mitra') {
    if (roles.includes('affiliate') && (active === '/akun/mitra?tab=links' || !roles.includes('promoter'))) return 'Afiliasi';
    return 'Promotor';
  }
  if (path === '/admin' || path.startsWith('/admin/')) {
    if (roles.includes('super_admin')) return 'Super Admin';
    if (roles.includes('admin')) return 'Admin';
    return 'Mitra';
  }
  return 'Akun pribadi';
}
=======
>>>>>>> 908009f3a2a6f7b89de5ee8bf8da2a8b09587145
