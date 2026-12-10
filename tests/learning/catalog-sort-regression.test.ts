import { describe, it, expect } from 'vitest';
import { catalogSearch, sortCatalogProducts } from '../../src/lib/public-catalog';
const rows = [{title:'B',price:null},{title:'C',price:500},{title:'A',price:0}];
describe('catalog sorting and search',()=>{
 it('places unknown prices last in both directions',()=>{
  expect(sortCatalogProducts(rows,'price').map(x=>x.title)).toEqual(['A','C','B']);
  expect(sortCatalogProducts(rows,'price-desc').map(x=>x.title)).toEqual(['C','A','B']);
 });
 it('does not mutate input',()=>{sortCatalogProducts(rows,'title');expect(rows.map(x=>x.title)).toEqual(['B','C','A']);});
 it('recognizes product type aliases',()=>{expect(catalogSearch({title:'Potensi',kind:'course'},'kelas potensi')).toBe(true);expect(catalogSearch({title:'Potensi',kind:'ebook'},'kelas')).toBe(false);});
});
