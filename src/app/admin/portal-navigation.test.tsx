import { expect, it, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import PortalNavigation from './portal-navigation';

const url = vi.hoisted(() => ({path:'/admin/kelas', query:''}));
vi.mock('next/navigation', () => ({
  useRouter: () => ({}),
  usePathname: () => url.path,
  useSearchParams: () => new URLSearchParams(url.query),
}));
vi.mock('../akun/tujuan/preference', () => ({ rememberWorkspace: vi.fn() }));
vi.mock('@/app/components/dashboard-chat/unread-badge', () => ({default: () => null}));

it.each([
  ['section=products', 'Produk digital'],
  ['section=finance&filter=pending', 'Komisi dan pencairan'],
  ['section=lessons', 'Modul dan materi'],
  ['section=unknown', 'Ringkasan produk'],
  ['', 'Ringkasan produk'],
])('marks only the active admin section for %s', (query, label) => {
  url.query = query;
  const html = renderToStaticMarkup(<PortalNavigation email="admin@example.test" roles={['admin']} />);
  expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  expect(html).toContain('aria-current="page"');
  expect(html.match(/<a [^>]*aria-current="page"[^>]*>([^<]+)/)?.[1]).toBe(label);
});
