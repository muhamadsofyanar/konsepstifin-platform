export function validatePlan(value: Record<string,unknown>) {
 const {goal,journal,done}=value;
 if(typeof goal!=='string'||goal.length>500||typeof journal!=='string'||journal.length>4000||!Array.isArray(done)||done.length>4||!done.every(n=>Number.isInteger(n)&&n>=0&&n<=3)) throw new Error('Rencana tidak valid.');
 return {goal,journal,done:[...new Set<number>(done)].sort()};
}
export function validateTarget(days:unknown,amount:unknown) {
 if(typeof days!=='number'||![7,30,90].includes(days)||typeof amount!=='number'||!Number.isSafeInteger(amount)||amount<1||amount>1000000000000) throw new Error('Target tidak valid.');
 return {days,amount};
}
