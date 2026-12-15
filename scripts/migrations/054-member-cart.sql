BEGIN;
CREATE TABLE IF NOT EXISTS member_carts (
 user_id uuid PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 items text NOT NULL DEFAULT '' CHECK(length(items)<=320),
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS member_service_alerts(
 user_id uuid PRIMARY KEY REFERENCES platform_users(id) ON DELETE CASCADE,
 phone text NOT NULL, subject_hash text NOT NULL, since timestamptz NOT NULL DEFAULT now()
);
CREATE OR REPLACE FUNCTION ks18_alerts() RETURNS TABLE(recipient text,kind text,body text,token text,deadline timestamptz)
LANGUAGE plpgsql STABLE AS $$
BEGIN
 RETURN QUERY
 WITH verified AS (
 SELECT a.*,u.created_at FROM member_service_alerts a
 JOIN platform_users u ON u.id=a.user_id AND u.active
 JOIN platform_login_providers v ON v.user_id=a.user_id AND v.provider='wa' AND a.subject_hash=v.subject_hash
 )
 SELECT a.phone,'registered'::text,'Selamat datang di KonsepSTIFIn. Buka menu Akun untuk melihat layanan, produk dan aktivitas Anda.'::text,
 'ks18:welcome:'||a.user_id,a.created_at+interval '1 day' FROM verified a WHERE a.created_at>now()-interval '1 day'
 UNION ALL
 SELECT a.phone,'balance','Masih ada tagihan produk digital di KonsepSTIFIn. Periksa Pembelian saya sebelum membayar.',
 'ks18:bill:'||o.id,p.created_at+interval '1 day' FROM verified a JOIN learning_purchases p ON p.user_id=a.user_id
 JOIN commerce_orders o ON o.id=p.order_id AND o.state='issued' AND NOT o.is_simulation
 WHERE p.created_at>=a.since AND p.created_at BETWEEN now()-interval '1 day' AND now()-interval '2 hours'
 AND NOT EXISTS(SELECT 1 FROM commerce_ledger r WHERE r.order_id=o.id AND r.kind='refund')
 AND o.total>coalesce((SELECT sum(amount) FROM commerce_ledger WHERE order_id=o.id),0);
 IF to_regclass('public.lead_status_history') IS NOT NULL THEN
 RETURN QUERY
 WITH verified AS (
 SELECT a.* FROM member_service_alerts a
 JOIN platform_users u ON u.id=a.user_id AND u.active
 JOIN platform_login_providers v ON v.user_id=a.user_id AND v.provider='wa' AND a.subject_hash=v.subject_hash
 )
 SELECT a.phone,'assignment'::text,'Ada permintaan baru untuk Anda. Buka daftar prospek di akun promotor KonsepSTIFIn.'::text,
 'ks18:lead:'||a.user_id||':'||l.id,l.created_at+interval '24 hours'
 FROM verified a JOIN platform_promoter_accounts m ON m.user_id=a.user_id
 JOIN platform_user_roles r ON r.user_id=a.user_id AND r.role='promoter'
 JOIN public_interest_leads l ON l.assigned_promoter_code=m.promoter_code
 WHERE l.status='ditawarkan' AND l.consent_to_share AND l.created_at>=a.since AND l.created_at>now()-interval '24 hours' AND l.contact_result<>'Jangan hubungi'
 UNION ALL
 SELECT a.phone,'appointment','Pengingat jadwal layanan KonsepSTIFIn pada '||to_char(l.scheduled_at AT TIME ZONE 'Asia/Jakarta','DD Mon YYYY HH24:MI')||' WIB. Silakan cek Aktivitas saya.',
 'ks18:date:'||l.id||':'||extract(epoch from l.scheduled_at),l.scheduled_at
 FROM verified a JOIN lead_status_history h ON h.event_type='created' AND h.details->>'requestOwner'=a.user_id::text
 JOIN public_interest_leads l ON l.id=h.lead_id
 WHERE l.status='dijadwalkan' AND l.scheduled_at>now() AND l.scheduled_at<=now()+interval '24 hours' AND l.contact_result<>'Jangan hubungi';
 END IF;
END $$;
COMMIT;
