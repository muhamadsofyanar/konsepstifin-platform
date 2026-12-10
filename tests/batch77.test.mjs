import test from 'node:test';
import assert from 'node:assert/strict';
import {isUploadedCoverUrl} from '../src/lib/product-cover-url.ts';
const base='/api/learning/covers/';
const id='12345678-abcd-1234-abcd-123456789abc';
test('uploaded cover accepts supported exact local paths',()=>{for(const ext of ['jpg','jpeg','png','webp']) assert.equal(isUploadedCoverUrl(base+id+'.'+ext),true);});
test('uploaded cover rejects traversal and malformed paths',()=>{for(const value of [null,base+'../'+id+'.png',base+id+'.svg',base+id+'.png?x=1',base+'-'.repeat(36)+'.png','https://example.com/'+id+'.png']) assert.equal(isUploadedCoverUrl(value),false);});
