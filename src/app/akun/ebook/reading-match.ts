export function readingMatch<T extends {title:string;price:number;owned:boolean}>(preference:string, offers:T[]){
 const code=/^(Si|Se|Ti|Te|Ii|Ie|Fi|Fe|In)$/.test(preference)?preference:'';
 const intro=preference==='untested'?/dasar stifin/i:preference==='tested'?/memahami hasil tes/i:null;
 if(!code&&!intro)return;
 return offers.filter(o=>code?o.title.split(/\s*[·:–—-]\s*/)[0].trim()===code:intro?.test(o.title))
  .sort((a,b)=>Number(b.owned)-Number(a.owned)||a.price-b.price)[0];
}
