import test from 'node:test';import assert from 'node:assert/strict';import {validateAssistant,targetProgress} from '../src/lib/business-assistant.ts';
test('assistant accepts allowed modes',()=>{for(const mode of ['marketing','sales','knowledge'])assert.deepEqual(validateAssistant({mode,prompt:' test '}),{mode,prompt:'test'});});
test('assistant rejects invalid inputs',()=>{for(const input of [{mode:'other',prompt:'x'},{mode:'sales',prompt:''},{mode:'sales',prompt:'x'.repeat(3001)},{mode:'sales',prompt:5}])assert.throws(()=>validateAssistant(input));});
test('target progress handles invalid and excess values',()=>{assert.equal(targetProgress(50,100),50);assert.equal(targetProgress(150,100),150);assert.equal(targetProgress(1,0),null);assert.equal(targetProgress(-1,100),0);});
