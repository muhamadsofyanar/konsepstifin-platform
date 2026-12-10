import type { Principal } from './access-policy.ts';
export function canReadBranch(principal: Principal | null, branchCode: string, assignedBranches: readonly string[]): boolean {
  if (!principal?.active || !principal.sessionValid || !principal.userId.trim() || !/^[A-Z0-9]+(?:-[A-Z0-9]+)*$/.test(branchCode) || branchCode.length > 80) return false;
  if (principal.roles.includes('super_admin')) return true;
  return principal.roles.includes('branch_manager') && assignedBranches.includes(branchCode);
}
