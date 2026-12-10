import test from 'node:test';
import assert from 'node:assert/strict';
import {voucherQuantity} from '../src/lib/voucher-domain.ts';
import {canReadBranch} from '../src/lib/identity/branch-policy.ts';
import {attachmentMime, MAX_WHATSAPP_ATTACHMENT} from '../src/lib/whatsapp-attachment.ts';
test('voucher limits fail closed',()=>{for(const max of [NaN,Infinity,0,-1,1.5]) assert.throws(()=>voucherQuantity(1,max));assert.equal(voucherQuantity(2,2),2);});
test('branch scope rejects malformed code and blank identity',()=>{const p={active:true,sessionValid:true,userId:'u',roles:['branch_manager'],promoterCode:null};assert.equal(canReadBranch(p,'JML-CAB-62',['JML-CAB-62']),true);assert.equal(canReadBranch(p,'OTHER', ['JML-CAB-62']),false);assert.equal(canReadBranch({...p,userId:' '},'JML-CAB-62',['JML-CAB-62']),false);assert.equal(canReadBranch({...p,roles:['super_admin']},'bad code',[]),false);});
test('attachment size checked before signature',()=>{assert.throws(()=>attachmentMime('a.pdf',new Uint8Array()));assert.throws(()=>attachmentMime('a.pdf',new Uint8Array(MAX_WHATSAPP_ATTACHMENT+1)));assert.equal(attachmentMime('a.pdf',Buffer.from('%PDF-1.7')),'application/pdf');});
