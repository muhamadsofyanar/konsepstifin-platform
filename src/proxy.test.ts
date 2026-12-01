import {describe,it,expect,beforeEach,afterEach,vi} from 'vitest';
import {NextRequest} from 'next/server';
import {proxy} from './proxy';
const { sql } = vi.hoisted(() => ({ sql: vi.fn() }));
vi.mock('@/lib/article-store', () => ({ getDatabaseClient: () => sql }));

describe('private API proxy',()=>{
 beforeEach(() => {
  vi.stubEnv('PLATFORM_ORIGIN', 'https://konsepstifin.com');
  vi.stubEnv('PLATFORM_PARTNER_DOMAIN', 'konsepstifin.com');
  sql.mockReset();
 });
 afterEach(() => vi.unstubAllEnvs());
 it('permits account requests on active aliases only and keeps admin on its configured origin', async () => {
  sql.mockResolvedValueOnce([{ '?column?': 1 }]).mockResolvedValueOnce([]);
  const post = (host: string, origin: string, path = '/api/account/login') =>
   proxy(new NextRequest('http://localhost:3000' + path, { method: 'POST', headers: { host, origin } }));
  expect((await post('budi.konsepstifin.com', 'https://budi.konsepstifin.com')).headers.get('x-middleware-next')).toBe('1');
  expect(sql.mock.calls[0][1]).toBe('budi');
  expect((await post('agung.konsepstifin.com', 'https://agung.konsepstifin.com')).status).toBe(403);
  expect((await post('budi.konsepstifin.com', 'https://agung.konsepstifin.com')).status).toBe(403);
  expect((await post('budi.other.test', 'https://budi.other.test')).status).toBe(403);
  expect((await post('budi.konsepstifin.com', 'https://budi.konsepstifin.com', '/api/admin/login')).status).toBe(403);
  expect(sql).toHaveBeenCalledTimes(2);
 });
 it('blocks missing/cross origin cookie mutations but permits configured origin',async()=>{
  for(const origin of ['', 'https://evil.test']){
   const result=await proxy(new NextRequest('https://konsepstifin.com/api/admin/articles/1',{method:'DELETE',headers:origin?{origin}:{}}));
   expect(result.status).toBe(403);expect(result.headers.get('Cache-Control')).toBe('no-store');
  }
  expect((await proxy(new NextRequest('https://konsepstifin.com/api/admin/articles/1',{method:'DELETE',headers:{origin:'https://konsepstifin.com'}}))).headers.get('x-middleware-next')).toBe('1');
 });
 it('prevents caching private reads without blocking login pages',async()=>{
  expect((await proxy(new NextRequest('https://konsepstifin.com/api/admin/products'))).headers.get('Cache-Control')).toBe('no-store');
  expect((await proxy(new NextRequest('https://konsepstifin.com/admin/login'))).headers.get('Cache-Control')).toBe('no-store');
 });
 it('protects activation URLs from referrer and third-party script leakage',async()=>{
  const response=await proxy(new NextRequest('https://konsepstifin.com/akun/aktivasi'));
  expect(response.headers.get('Referrer-Policy')).toBe('no-referrer');
  expect(response.headers.get('Content-Security-Policy')).toContain("connect-src 'self'");
  expect(response.headers.get('Content-Security-Policy')).toContain("script-src 'self' 'unsafe-inline'");
 });
});
