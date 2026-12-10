import { describe, expect, it } from 'vitest';
import { safeReturnPath } from './product-links';

describe('safeReturnPath', () => {
  it('preserves the new promoter growth tab after login', () => {
    expect(safeReturnPath('/akun/mitra?tab=growth')).toBe('/akun/mitra?tab=growth');
  });
  it('preserves public customer journeys', () => {
    for (const path of ['/','/tes-stifin','/sudah-tes','/affiliate','/jadi-promotor','/kontak','/edukasi']) expect(safeReturnPath(path)).toBe(path);
  });
  it('rejects redirect bypass attempts', () => {
    for (const path of ['//evil.test','/affiliate?next=https://evil.test','/akun/mitra?tab=unknown','/\\evil.test','/produk/../admin']) expect(safeReturnPath(path)).toBe('/akun');
  });
  it('continues to reject external and unsupported destinations', () => {
    expect(safeReturnPath('https://evil.test')).toBe('/akun');
    expect(safeReturnPath('/admin')).toBe('/akun');
  });
});
