import test from 'node:test';
import assert from 'node:assert/strict';
import {loginHome, roleDestinations} from '../src/lib/role-navigation.ts';
import {safeReturnPath} from '../src/lib/product-links.ts';

test('Default destinations follow account roles, independent of order', () => {
  assert.equal(loginHome(['member']), '/akun');
  assert.equal(loginHome(['affiliate']), '/akun/mitra?tab=links');
  assert.equal(loginHome(['promoter','affiliate']), '/akun/mitra?tab=growth');
  assert.equal(loginHome(['promoter','branch_manager']), '/akun/cabang');
  assert.equal(loginHome(['branch_manager','admin']), '/admin');
  assert.equal(loginHome(['super_admin']), '/admin');
  assert.equal(loginHome(['unknown']), '/akun');
  const links = roleDestinations(['member','promoter','affiliate','branch_manager']);
  assert.equal(links.length,4);
  assert.ok(links.every(link => !link.href.startsWith('/admin')));
  assert.equal(roleDestinations(['admin','super_admin']).filter(l=>l.href==='/admin').length,1);
});

test('Login keeps allowlisted destinations and rejects arbitrary URLs', () => {
  for (const path of ['/akun/tujuan','/produk/kelas-uji?checkout=1','/belajar/kelas/1?materi=2','/akun/cabang'])
    assert.equal(safeReturnPath(path),path);
  for (const path of ['/admin','//other.test','https://other.test','/login','/akun/tujuan?role=admin'])
    assert.equal(safeReturnPath(path),'/akun');
});
