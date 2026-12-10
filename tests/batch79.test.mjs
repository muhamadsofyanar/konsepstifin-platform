import test from 'node:test';
import assert from 'node:assert/strict';
import {learningResponse} from '../src/lib/learning-client-response.ts';
import {safeReturnPath} from '../src/lib/product-links.ts';
test('mutation rejects ambiguous success',()=>{for(const x of [null,[],{}, {result:null}, 'ok'])assert.throws(()=>learningResponse(x,true,true));});
test('mutation accepts confirmed response',()=>assert.deepEqual(learningResponse({result:{saved:true}},true,true),{result:{saved:true}}));
test('read rejects non-object payload',()=>{for(const x of [null,[],true,'ok'])assert.throws(()=>learningResponse(x,true));});
test('server error message must be nonempty string',()=>{assert.throws(()=>learningResponse({message:'Ditolak'},false),/Ditolak/);assert.throws(()=>learningResponse({message:{}},false),/Layanan/);});
test('return paths reject control characters',()=>{for(const c of ['\n','\r','\t','\0','\x7f'])assert.equal(safeReturnPath('/belajar'+c),'/akun');});
