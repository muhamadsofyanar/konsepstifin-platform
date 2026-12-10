import { expect, it } from 'vitest';
import { homeDigitalProducts, relatedDigitalProducts } from '../../src/lib/public-catalog';
const row = (id:number, slug:string, extra:Record<string,unknown>={}) => ({id,slug,title:'Kelas keluarga',kind:'course',state:'published',price:10000,...extra});
it('deduplicates product IDs and slugs',()=>expect(homeDigitalProducts([row(1,'a'),row(1,'b'),row(2,'a'),row(3,'c')]).map(p=>p.id)).toEqual([1,3]));
it('recommendations exclude drafts, services, invalid prices and empty titles',()=>expect(relatedDigitalProducts(row(1,'a'),[row(1,'a'),row(2,'b',{state:'draft'}),row(3,'c',{source_product_key:'test'}),row(4,'d',{price:null}),row(5,'e',{title:''}),row(6,'f')]).map(p=>p.id)).toEqual([6]));
