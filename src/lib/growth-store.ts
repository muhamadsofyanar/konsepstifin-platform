import 'server-only';
import { getDatabaseClient } from './article-store';
import { reportPeriod } from './dashboard-reports';
import { cohortQuery, ownJourneyQuery, mailHealthQuery, crmGrowthQuery, campaignGrowthQuery } from './growth-query';
import { toCohort, toJourney } from './growth-journey';

export async function getOwnJourney(userId:string) {
 const [row] = await getDatabaseClient().unsafe(ownJourneyQuery,[userId]);
 return row ? toJourney(row) : null;
}
export async function getGrowthCohort(period:unknown) {
 const days=reportPeriod(period);
 const [row]=await getDatabaseClient().unsafe(cohortQuery,[days]);
 return row?toCohort(row):null;
}
export async function getGrowthMailHealth(){
 return [...await getDatabaseClient().unsafe(mailHealthQuery)];
}
export async function getGrowthCrm(period:unknown){
 return [...await getDatabaseClient().unsafe(crmGrowthQuery,[reportPeriod(period)])];
}

export async function getGrowthCampaigns(period:unknown){
 return [...await getDatabaseClient().unsafe(campaignGrowthQuery,[reportPeriod(period)])];
}
