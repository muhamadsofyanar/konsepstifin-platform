import test from 'node:test';import assert from 'node:assert/strict';
import {testOffers,matchingOffers,calculatorLink,followupDraft,promoterStepsPlan} from '../src/lib/conversion-plan.ts';
const products=[
 {productKey:'tesPersonal',title:'Personal',price:'Rp650.000',priceNote:'1 peserta · termasuk pembahasan'},
 {productKey:'tesPasangan',title:'Pasangan',price:'Rp1.200.000',priceNote:'2 peserta · lengkap'},
 {productKey:'paketKeluarga',title:'Keluarga',price:'Rp1.550.000',priceNote:'3 peserta'},
 {productKey:'paketKeluargaPlus',title:'Plus',price:'Rp2.499.999',priceNote:'5 peserta'},
 {productKey:'sekolahKomunitas',title:'Komunitas',price:'Gratis',priceNote:'20 peserta'},
];
test('estimate exact published capacity and applicable family promotion only',()=>{
 const scheme={key:'family-3-1',paidTests:3,freeTests:1,label:'3 tes + 1 gratis'};
 const all=testOffers(products,[scheme],500000);
 assert.deepEqual(all.map(o=>[o.key,o.count,o.price]),[['tesPersonal',1,650000],['tesPasangan',2,1200000],['paketKeluarga',4,1650000]]);
 assert.equal(matchingOffers(all,3,false).length,0);assert.equal(matchingOffers(all,4,true).length,0);
 assert.equal(matchingOffers(all,4,false)[0].scheme,scheme.key);
 assert.equal(matchingOffers(testOffers(products,[],500000),5,false)[0].price,2499999);
 assert.equal(testOffers([{...products[0],priceNote:'hingga 5 peserta'}],[],500000).length,0);
 assert.equal(testOffers([{...products[0],price:'Gratis'}],[],500000).length,0);
 assert.equal(testOffers(products.filter(p=>p.productKey!=='paketKeluarga'),[scheme],500000).some(o=>o.scheme),false);
 assert.equal(matchingOffers(all,NaN,false).length,0);
});
test('preserve only known UTM parameters and prepare six distinct non-sending drafts',()=>{
 const path=calculatorLink('?utm_source=facebook&utm_campaign=keluarga&next=https://evil.test&token=secret&other=1');
 assert.equal(path,'/cek-biaya-tes?utm_source=facebook&utm_campaign=keluarga');
 assert.equal(new URL(calculatorLink('?utm_source='+encodeURIComponent('x'.repeat(500))),'https://konsepstifin.com').searchParams.get('utm_source').length,120);
 const drafts=['test_service','promoter_candidate'].flatMap(t=>['opening','scheduling','closing'].map(s=>followupDraft(t,s)));assert.equal(new Set(drafts).size,6);
 assert.deepEqual(promoterStepsPlan.map(p=>p.id),['test','previewPromotor','wsl1','wsl2','idDanAlat']);
});
