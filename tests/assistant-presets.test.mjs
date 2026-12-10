import test from 'node:test';
import assert from 'node:assert/strict';
import {assistantPresets,findAssistantPreset} from '../src/lib/assistant-presets.ts';
import {validateAssistant} from '../src/lib/business-assistant.ts';
test('all five presets pass assistant validation',()=>{assert.equal(assistantPresets.length,5);for(const p of assistantPresets)assert.equal(validateAssistant(p).mode,p.mode);});
test('unique preset identifiers',()=>assert.equal(new Set(assistantPresets.map(p=>p.id)).size,5));
test('unknown preset ignored',()=>assert.equal(findAssistantPreset('invalid'),undefined));
test('follow-up preset resolves',()=>assert.equal(findAssistantPreset('follow').mode,'sales'));
