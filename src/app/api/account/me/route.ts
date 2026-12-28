import {canMeasureBooking} from '@/lib/priority-analytics';
import { getAccountPrincipal } from '@/lib/identity/server';
import { getDatabaseClient } from '@/lib/article-store';

export const runtime = 'nodejs';

export async function GET(request?:Request) {
  const headers = { 'Cache-Control': 'private, no-store', Vary:'Cookie',...(request&&canMeasureBooking(request.headers)?{'X-KS-Booking-Metrics':'1'}:{}) };
  try {
    const principal = await getAccountPrincipal();
    if (!principal || !principal.active || !principal.sessionValid) {
      return Response.json({ message: 'Silakan masuk.' }, { status: 401, headers });
    }

    const roles = principal.roles;
    const isAdmin = roles.some(role => role === 'admin' || role === 'super_admin');
    const isPromoter = roles.includes('promoter');
    const isAffiliate = roles.includes('affiliate');
    let isBranchManager = roles.includes('branch_manager');
    let displayName: string | null = null;
    const contactRequested=request&&new URL(request.url).searchParams.get('contact')==='1';
    let contact;
    if(isPromoter||contactRequested){
      try {
        const sql=getDatabaseClient();
        const [row]=await sql`SELECT p.name, a.promoter_code=b.manager_code AS manager,
          c.display_name,c.whatsapp_phone,c.city
          FROM platform_users u
          LEFT JOIN LATERAL (SELECT display_name,whatsapp_phone,to_jsonb(person)->>'city' AS city FROM platform_contact_profiles person WHERE person.user_id=u.id) c ON true
          LEFT JOIN platform_promoter_profiles p ON p.user_id=u.id
          LEFT JOIN platform_promoter_accounts a ON a.user_id=u.id
          LEFT JOIN platform_branches b ON b.code=p.branch_code
          WHERE u.id=${principal.userId} AND u.active`;
        isBranchManager ||= isPromoter&&row?.manager===true;
        displayName=(contactRequested&&row?.display_name)||(isPromoter&&row?.name)||null;
        if(contactRequested)contact={phone:row?.whatsapp_phone||'',city:row?.city||''};
      }catch{ /* Keep the manual form available during maintenance. */ }
    }

    const accountType = isAdmin ? 'admin'
      : isBranchManager ? 'branch_manager'
      : isPromoter ? 'promoter'
      : isAffiliate ? 'affiliate'
      : roles.includes('instructor') ? 'instructor'
      : 'member';

    const accountLabel = accountType === 'admin' ? 'Administrator'
      : accountType === 'branch_manager' ? 'Kepala cabang'
      : accountType === 'promoter' ? 'Promotor'
      : accountType === 'affiliate' ? 'Affiliate'
      : accountType === 'instructor' ? 'Pengajar'
      : 'Peserta terdaftar';

    return Response.json({
      userId: principal.userId,
      email: principal.email,
      displayName,
      contact,
      roles,
      promoterCode: principal.promoterCode,
      accountType,
      accountLabel,
      isBranchManager,
      registered: true,
    }, { headers });
  } catch {
    return Response.json({ message: 'Layanan akun sementara tidak tersedia.' }, { status: 503, headers });
  }
}
