export function wibDay(now=new Date()){return new Date(now.getTime()+7*3600000).toISOString().slice(0,10)}
export function dailyPlan(month:string,done:number,target:number,now=new Date()){
 const day=wibDay(now);
 if(month!==day.slice(0,7)||!Number.isFinite(target)||!Number.isFinite(done)||done>=target||done<0)return null;
 const remaining=new Date(Date.UTC(Number(day.slice(0,4)),Number(day.slice(5,7)),0)).getUTCDate()-Number(day.slice(8))+1;
 return (Math.ceil((target-done)*100/remaining)/100).toLocaleString('id-ID');
}
