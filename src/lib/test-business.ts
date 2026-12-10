export function estimateTestBusiness(values:number[]) {
 if(values.length!==4 || values.some(n=>!Number.isSafeInteger(n)||n<0)) return null;
 const [count,price,cost,other]=values;
 const revenue=count*price, expenses=count*cost+other, margin=revenue-expenses;
 if(![revenue,expenses,margin].every(Number.isSafeInteger)) return null;
 return {revenue,expenses,margin};
}
