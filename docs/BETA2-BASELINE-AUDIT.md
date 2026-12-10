# P00 — Audit source lokal
Baseline: arsip konsepstifin-platform-main.zip (alpha.15), patch beta1-quality-gate terpisah. Commit produksi belum dicocokkan. Tidak ada migrasi atau deployment pada tahap ini.

| Area | Bukti source | Gap |
|---|---|---|
| Identity | scripts/migrations/001-identity.sql; src/lib/identity/store.ts | Role branch_manager belum diizinkan oleh CHECK dan allowlist |
| Scope | src/lib/identity/access-policy.ts | Hanya admin global dan promotor assigned dengan consent; BM perlu scope tersendiri |
| Branch | scripts/migrations/004-promoter-network.sql | regency_code UNIQUE; jangan hapus sebelum aturan cabang dikonfirmasi |
| Referral | scripts/migrations/005-referrals.sql; src/lib/referral-service.ts | NETWORK_BRANCH hardcoded; perlu audit atribusi lintas cabang |
| Commerce | src/lib/commerce-service.ts; src/lib/commerce-store.ts | Audit checkout dan entitlement sebelum redesign |
| Learning | src/lib/learning-service.ts; src/lib/learning-store.ts; src/app/akun/kelas | Audit akses dan progress |
| Member | src/app/akun/{kelas,produk,mitra,komisi,tautan,voucher} | Pertahankan route lama |
| Monitoring | scripts/migrations/031-stifin-sync-counts.sql; patch beta1 | Detail promotor belum tervalidasi |

## Gate sebelum perubahan identity
- Inventaris semua FK ke platform_users, termasuk kolom tanpa FK dan ledger finansial.
- Verifikasi kedua akun, konflik identitas resmi, saldo, referral, entitlement, session revocation dan audit. Jangan merge otomatis berdasarkan nama.
- BM harus memperoleh assignment cabang terverifikasi; role saja tidak memberi akses global. Uji lintas cabang dan akses tanpa assignment.
- Audit semua pemakaian NETWORK_BRANCH (account-origin, canvas-visit, identity/store, network-domain, network-service, referral-service, stifin-branch-report, stifin-official-branches).
