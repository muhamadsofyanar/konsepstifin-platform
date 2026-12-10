import PortalNavigation from '@/app/admin/portal-navigation';
export default function MemberMenu({ roles }: { roles: readonly string[]; active?: string; compact?: boolean }) {
 return <PortalNavigation email="" roles={roles} accountMode />;
}
