export const audiences = {
  branch_review: 'branch_manager', branch_coach: 'branch_manager',
  promoter_due: 'promoter', promoter_new: 'promoter', promoter_agenda: 'promoter', promoter_contacts: 'promoter',
  study_recommend: 'account', study_resume: 'account', study_start: 'account', study_guide: 'account',
} as const;
export type Action = keyof typeof audiences;
export function permitted(action: unknown, roles: readonly string[]): action is Action {
  if (typeof action !== 'string' || !Object.hasOwn(audiences, action)) return false;
  const role = audiences[action as Action];
  return role === 'account' || roles.includes(role);
}
export function promoterPriority(pipeline?: {due:number;fresh:number}|null) {
  if (!pipeline) return 'promoter_contacts';
  if (pipeline.due > 0) return 'promoter_due';
  if (pipeline.fresh > 0) return 'promoter_new';
  return 'promoter_agenda';
}
