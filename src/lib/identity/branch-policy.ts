import type { Principal } from './access-policy.ts';
export function canReadBranch(principal: Principal | null, branchCode: string, assignedBranches: readonly string[]): boolean {
  if (!principal?.active || !principal.sessionValid || !principal.userId || !branchCode.trim()) return false;
  if (principal.roles.includes('super_admin')) return true;
  return principal.roles.includes('branch_manager') && assignedBranches.includes(branchCode);
}
