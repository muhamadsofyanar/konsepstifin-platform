export function ordinaryMember(roles: readonly string[]) {
  return !roles.some((r) =>
    [
      "admin",
      "super_admin",
      "affiliate",
      "promoter",
      "branch_manager",
      "instructor",
    ].includes(r),
  );
}
