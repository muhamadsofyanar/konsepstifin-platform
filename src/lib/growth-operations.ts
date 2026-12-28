export const segmentLabels=[
 ['promoter','Promotor aktif','Dukung kegiatan bisnis dan pendidikan.'],
 ['candidate','Calon promotor dalam proses','Pantau aplikasi dan arahkan ke tahapan resmi.'],
 ['test','Permintaan tes terbuka','Bantu konfirmasi kebutuhan melalui CRM.'],
 ['payment','Pesanan menunggu pembayaran','Periksa status tagihan melalui alur layanan yang sudah ada.'],
 ['paid','Pembeli dengan akses aktif','Dorong penerapan materi dan progres belajar.'],
 ['learning','Mulai belajar','Bantu melanjutkan satu materi yang relevan.'],
 ['access','Akses aktif, belum belajar','Dorong membuka materi pertama.'],
 ['member','Belum punya akses aktif','Arahkan ke katalog dan pilihan gratis.']
] as const;
export const activityTracks=[
 ['tes-personal','Get Klien'],
 ['calon-promotor','Get Promotor'],
 ['ebook-pg','Get Member'],
 ['customer','Get Customer']
] as const;
export type ActivityTrack = typeof activityTracks[number][0];
export const ownWeekQuery=`
SELECT to_char(work_day,'YYYY-MM-DD') AS day,task FROM ks_partner_work
WHERE user_id=$1::uuid AND work_day BETWEEN (now() AT TIME ZONE 'Asia/Jakarta')::date-6 AND (now() AT TIME ZONE 'Asia/Jakarta')::date
ORDER BY work_day DESC,task`;
export const ownFortnightQuery=`
SELECT to_char(work_day,'YYYY-MM-DD') AS day,task FROM ks_partner_work
WHERE user_id=$1::uuid AND work_day BETWEEN (now() AT TIME ZONE 'Asia/Jakarta')::date-13 AND (now() AT TIME ZONE 'Asia/Jakarta')::date
ORDER BY work_day DESC,task`;
// Only active managers, scoped assignments and mapped, active promoter-role accounts.
export const branchWeekQuery=`
SELECT p.branch_code,b.name AS branch,p.name,pa.promoter_code,
 count(DISTINCT w.work_day) FILTER(WHERE w.work_day>=(now() AT TIME ZONE 'Asia/Jakarta')::date-6)::int AS days,
 count(DISTINCT w.work_day) FILTER(WHERE w.work_day BETWEEN (now() AT TIME ZONE 'Asia/Jakarta')::date-13 AND (now() AT TIME ZONE 'Asia/Jakarta')::date-7)::int AS previous,
 count(DISTINCT w.work_day)::int AS days30,
 to_char(max(w.work_day),'YYYY-MM-DD') AS latest,
 count(w.task) FILTER(WHERE w.task='tes-personal' AND w.work_day>=(now() AT TIME ZONE 'Asia/Jakarta')::date-6)::int AS clients,
 count(w.task) FILTER(WHERE w.task='calon-promotor' AND w.work_day>=(now() AT TIME ZONE 'Asia/Jakarta')::date-6)::int AS recruits,
 count(w.task) FILTER(WHERE w.task='ebook-pg' AND w.work_day>=(now() AT TIME ZONE 'Asia/Jakarta')::date-6)::int AS members,
 count(w.task) FILTER(WHERE w.task='customer' AND w.work_day>=(now() AT TIME ZONE 'Asia/Jakarta')::date-6)::int AS customers,
 count(w.task) FILTER(WHERE w.work_day>=(now() AT TIME ZONE 'Asia/Jakarta')::date-6)::int AS tasks
FROM platform_promoter_profiles p
JOIN platform_branches b ON b.code=p.branch_code
JOIN platform_users u ON u.id=p.user_id AND u.active
JOIN platform_promoter_accounts pa ON pa.user_id=p.user_id
JOIN platform_user_roles r ON r.user_id=p.user_id AND r.role='promoter'
JOIN platform_branch_manager_assignments a ON a.branch_code=p.branch_code AND a.user_id=$1::uuid AND a.active
JOIN platform_users m ON m.id=a.user_id AND m.active
JOIN platform_user_roles mr ON mr.user_id=m.id AND mr.role='branch_manager'
LEFT JOIN ks_partner_work w ON w.user_id=p.user_id
 AND w.work_day BETWEEN (now() AT TIME ZONE 'Asia/Jakarta')::date-29 AND (now() AT TIME ZONE 'Asia/Jakarta')::date
GROUP BY p.branch_code,b.name,p.name,pa.promoter_code
ORDER BY p.branch_code,tasks,p.name,pa.promoter_code`;
// No contact PII on workboard; CRM retains record ownership and action checks.
export const priorityQueueQuery=`
WITH due AS (
 SELECT id,lead_type,status,
 CASE WHEN first_contact_at IS NULL AND response_due_at<=now() THEN 'response' ELSE 'followup' END AS reason,
 CASE WHEN first_contact_at IS NULL AND response_due_at<=now() THEN response_due_at ELSE follow_up_at END AS deadline
 FROM public_interest_leads
 WHERE consent_to_contact AND contact_result NOT IN ('Jangan hubungi','Nomor tidak aktif')
 AND sales_result<>'Tidak berminat' AND status NOT IN ('selesai','ditutup')
 AND lead_type IN ('test_service','promoter_candidate')
 AND ((first_contact_at IS NULL AND response_due_at<=now()) OR follow_up_at<=now())
)
SELECT id,lead_type,status,reason,to_char(deadline AT TIME ZONE 'Asia/Jakarta','DD/MM/YYYY HH24:MI') AS due_wib,
 count(*) OVER()::int AS total
FROM due ORDER BY deadline,id LIMIT 25`;
export function weekDates(today:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(today))throw new Error('Invalid WIB date');
 const end=new Date(today+'T00:00:00Z');
 if(!Number.isFinite(end.getTime())||end.toISOString().slice(0,10)!==today)throw new Error('Invalid WIB date');
 return Array.from({length:7},(_,i)=>new Date(end.getTime()-(6-i)*86400000).toISOString().slice(0,10));
}
