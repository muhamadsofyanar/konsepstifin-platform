import { NextRequest, NextResponse } from 'next/server';
import { getDatabaseClient } from './article-store';
import { getReferralService } from './referral-store';
import { REFERRAL_MAX_AGE } from './referral-service';
import { NETWORK_BRANCH } from './network-domain';

export const SHARED_VISIT_COOKIE = '__Secure-ks-promotion-visit';
export async function recordPromotionVisit(request:NextRequest,response:NextResponse,alias:string,base:string,slug?:string) {
  if (request.method !== 'GET' || request.headers.has('next-router-prefetch') || request.headers.get('purpose')==='prefetch') return response;
  const db=getDatabaseClient();
  if (slug) {
    const available=await db`SELECT 1 FROM promotion_affiliate_canvases WHERE slug=${slug} AND kind IN ('product','standalone','rotator','redirect')`;
    if (!available.length) return response;
  }
  const [member]=await db`SELECT 1 FROM platform_referral_aliases a JOIN platform_users u ON u.id=a.user_id
    LEFT JOIN platform_promoter_profiles p ON p.user_id=u.id WHERE a.alias=${alias} AND u.active
    AND EXISTS(SELECT 1 FROM platform_user_roles r WHERE r.user_id=u.id AND
    (r.role='affiliate' OR (r.role='promoter' AND p.branch_code=${NETWORK_BRANCH.code})))`;
  if (!member) return response;
  const visit=await getReferralService().visit(alias,request.cookies.get(SHARED_VISIT_COOKIE)?.value);
  if (visit.token) response.cookies.set(SHARED_VISIT_COOKIE,visit.token,{
    domain:base,path:'/',maxAge:REFERRAL_MAX_AGE,httpOnly:true,secure:true,sameSite:'lax',
  });
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
