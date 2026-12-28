// One statement keeps the scope check, write and audit entry atomic.
export const promoterFollowupSql = `
WITH change AS (
 UPDATE public_interest_leads l
 SET contact_result=$3,sales_result=$4,meeting_result=$5,follow_up_at=$6,
 first_contact_at=coalesce(l.first_contact_at,$7),updated_at=clock_timestamp()
 WHERE l.id=$1 AND l.consent_to_share AND l.consent_to_contact AND l.status NOT IN ('selesai','ditutup')
 AND l.contact_result NOT IN ('Jangan hubungi','Nomor tidak aktif') AND l.sales_result<>'Tidak berminat'
 AND ($6::timestamptz IS NULL OR ($3 NOT IN ('Jangan hubungi','Nomor tidak aktif') AND $4<>'Tidak berminat')) AND l.assigned_promoter_code<>''
 AND date_trunc('milliseconds',l.updated_at)=$8::timestamptz
 AND EXISTS (SELECT 1 FROM platform_promoter_accounts a
 JOIN platform_users u ON u.id=a.user_id AND u.active
 JOIN platform_user_roles r ON r.user_id=u.id AND r.role='promoter'
 JOIN platform_promoter_profiles p ON p.user_id=u.id
 WHERE a.user_id=$2 AND a.promoter_code=l.assigned_promoter_code)
 RETURNING l.id,l.status,l.contact_result,l.sales_result,l.meeting_result,l.follow_up_at
)
INSERT INTO lead_status_history(lead_id,old_status,new_status,note,actor,event_type)
SELECT id,status,status,concat_ws(' · ','Laporan promotor',nullif(contact_result,''),nullif(sales_result,''),nullif(meeting_result,''),follow_up_at),$9,'promoter_followup' FROM change RETURNING lead_id`;
