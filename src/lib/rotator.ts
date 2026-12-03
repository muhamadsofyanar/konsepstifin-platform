export function chooseVariant(variants:readonly {slug:string;weight:number}[],sample:(total:number)=>number) {
  const total=variants.reduce((sum,v)=>sum+v.weight,0);
  if (!total) return '';
  let ticket=sample(total);
  for (const variant of variants) {
    if (ticket<variant.weight) return variant.slug;
    ticket-=variant.weight;
  }
  throw Error('Nilai acak di luar rentang bobot.');
}
