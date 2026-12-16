import {it,expect} from 'vitest';
import {readingMatch} from './reading-match';
const rows=['In · Insting','Ii · Intuiting introvert','Ti · Thinking introvert','Dasar STIFIn','Memahami hasil tes STIFIn'].map(title=>({title,owned:false,price:0}));
it('matches the exact preference and never guesses a type',()=>{
 for(const [i,pref] of ['In','Ii','Ti','untested','tested'].entries())expect(readingMatch(pref,rows)).toBe(rows[i]);
 for(const pref of ['','Te','T','unknown'])expect(readingMatch(pref,rows)).toBeUndefined();
});
it('prefers the matching class already owned',()=>{
 const owned={...rows[2],owned:true,price:300};
 expect(readingMatch('Ti',[...rows,owned])).toBe(owned);
});
