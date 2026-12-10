/** Explicit operator command; applies only the additive release migrations in order. */
import { spawnSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
if (!process.env.DATABASE_URL || process.env.IDENTITY_ADMIN_CONFIRM !== 'yes') {
  console.error('Set DATABASE_URL and IDENTITY_ADMIN_CONFIRM=yes after backup.');
  process.exit(1);
}
const dir = new URL('./migrations/', import.meta.url);
const files = readdirSync(dir).filter(f => /^(034|035|036|037|038)-.*\.sql$/.test(f)).sort();
if (files.length !== 5) throw new Error('Incomplete release migrations');
for (const file of files) {
  const result = spawnSync(process.execPath, [fileURLToPath(new URL('./apply-migration.mjs', import.meta.url)), file], {stdio:'inherit',env:process.env});
  if (result.status !== 0) process.exit(result.status || 1);
}
console.log('Release migrations applied. Verify catalog and checkout before opening traffic.');
