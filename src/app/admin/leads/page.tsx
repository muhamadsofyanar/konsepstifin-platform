import Link from 'next/link';
import { redirect } from 'next/navigation';
import { isAdminAuthenticated } from '@/lib/admin-auth';
import { databaseConfigured } from '@/lib/article-store';
import { getCrmLeads } from '@/lib/interest-store';
import { crmGroups, type CrmGroup } from '@/lib/crm-domain';
import LeadManager from './lead-manager';

export const metadata = { title: 'Klien & Promotor | Konsep STIFIn' };
export const dynamic = 'force-dynamic';

export default async function AdminLeadsPage({ searchParams }: { searchParams: Promise<{ group?: string; status?: string; overdue?: string }> }) {
  if (!await isAdminAuthenticated()) redirect('/admin/login');
  const params = await searchParams;
  const group = crmGroups.includes(params.group as CrmGroup) ? params.group as CrmGroup : 'prospect';
  const status = params.status === 'baru' ? 'baru' : '';
  const overdue = ['1','due','today'].includes(params.overdue || '') ? params.overdue || '' : '';
  let leads: Awaited<ReturnType<typeof getCrmLeads>> = { items: [], total: 0, page: 1, pageSize: 25, groups: {prospect:0,client:0,candidate:0,promoter:0}, metrics: {baru:0,terlambat:0,milestone:0,selesai:0,ditutup:0}, options:{province:[],regency:[],service:[],campaign:[]} };
  let initialError = '';
  if (databaseConfigured()) {
    try { leads = await getCrmLeads({ group, status, overdue }); } catch (error) { console.error(error); initialError = 'Database lead belum dapat dibuka.'; }
  }
  return <><LeadManager databaseReady={databaseConfigured()} initialPage={leads} initialError={initialError} initialGroup={group} initialStatus={status} initialOverdue={overdue} key={`${group}:${status}:${overdue}`} /><details className="portal-card ks-more"><summary>Bantuan tindak lanjut</summary><Link href="/admin/asisten?preset=follow">Siapkan draf follow-up dengan AI →</Link><p><Link href="/admin/leads?group=prospect&overdue=1">Calon klien terlambat</Link> · <Link href="/admin/leads?group=candidate&overdue=1">Calon promotor terlambat</Link> · <Link href="/admin/asisten?preset=recruit">Draf rekrutmen</Link></p><p>Gunakan kebutuhan anonim, periksa draf sebelum mengirim.</p></details></>;
}
