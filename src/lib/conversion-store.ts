import 'server-only';
import {getDatabaseClient} from './article-store';
import {reportPeriod} from './dashboard-reports';
import {memberConversionQuery,campaignConversionQuery,candidateRequestsQuery,candidateAccessQuery,candidateActivationQuery} from './conversion-query';
export async function readMemberConversions(period: unknown) {
 const [row]=await getDatabaseClient().unsafe(memberConversionQuery,[reportPeriod(period)]);
 return row;
}
export async function readConversions(period:unknown){return [...await getDatabaseClient().unsafe(campaignConversionQuery,[reportPeriod(period)])]}
export async function readCandidateRequests(userId:string){return [...await getDatabaseClient().unsafe(candidateRequestsQuery,[userId])]}
export async function readCandidateAccess(userId:string){return [...await getDatabaseClient().unsafe(candidateAccessQuery,[userId])]}
export async function readCandidateActivation(userId:string){const [r]=await getDatabaseClient().unsafe(candidateActivationQuery,[userId]);return r?.active===true}
