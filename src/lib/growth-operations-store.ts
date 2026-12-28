import 'server-only';
import {getDatabaseClient} from './article-store';
import {memberSegmentQuery} from './growth-query';
import {ownFortnightQuery,ownWeekQuery,branchWeekQuery,priorityQueueQuery} from './growth-operations';
export async function readSegments(){return [...await getDatabaseClient().unsafe(memberSegmentQuery)];}
export async function readPriorityQueue(){return [...await getDatabaseClient().unsafe(priorityQueueQuery)];}
export async function readOwnWeek(userId:string,compare=false){return [...await getDatabaseClient().unsafe(compare?ownFortnightQuery:ownWeekQuery,[userId])];}
export async function readBranchWeek(userId:string){return [...await getDatabaseClient().unsafe(branchWeekQuery,[userId])];}
