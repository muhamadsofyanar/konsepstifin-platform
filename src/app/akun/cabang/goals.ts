'use server';
import { redirect } from 'next/navigation';
import { getAccountPrincipal,getIdentityStore } from '@/lib/identity/server';
import { parsePlanningTarget,validBranchMonth } from '@/lib/identity/branch-metrics';

export async function saveGoals(form:FormData) {
  const user=await getAccountPrincipal();
  if(!user?.active||!user.sessionValid||!user.roles.includes('branch_manager')) redirect('/akun');
  const month=form.get('bulan'),code=form.get('code');
  const [tests,promoters,learners]=['tests','promoters','learners'].map(k=>parsePlanningTarget(form.get(k)));
  if(!validBranchMonth(month)||typeof code!=='string'||!code||!tests||!promoters||!learners) redirect('/akun/cabang?hasil=gagal');
  let saved=false;
  try {
    saved=(await getIdentityStore().branchGoals(user.userId,month,{code,tests,promoters,learners})).length===1;
  } catch { saved=false; }
  redirect('/akun/cabang?bulan='+month+'&hasil='+(saved?'tersimpan':'gagal'));
}
