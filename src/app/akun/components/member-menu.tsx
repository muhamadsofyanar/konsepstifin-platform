import { MemberTabs } from "./member-tabs";
import PortalNavigation from "@/app/admin/portal-navigation";
export default function MemberMenu({
  roles,
  active,
}: {
  roles: readonly string[];
  active?: string;
  compact?: boolean;
}) {
  return (
    <>
      <PortalNavigation
        email=""
        roles={roles}
        accountMode
        activeHref={active}
      />
      <MemberTabs roles={roles} active={active} />
    </>
  );
}
