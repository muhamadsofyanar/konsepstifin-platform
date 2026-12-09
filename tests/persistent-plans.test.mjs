import test from 'node:test';
import assert from 'node:assert/strict';
import {validatePlan,validateTarget} from '../src/lib/persistent-plans.ts';
test('plan normalizes progress',()=>assert.deepEqual(validatePlan({goal:'a',journal:'b',done:[3,0,3]}),{goal:'a',journal:'b',done:[0,3]}));
test('plan rejects invalid progress and oversized text',()=>{for(const v of [{done:[4]},{done:['1']},{done:[1,1,1,1,1]},{goal:'a'.repeat(501)},{journal:'a'.repeat(4001)}])assert.throws(()=>validatePlan({goal:'',journal:'',done:[],...v}));});
test('target validates periods and bounds',()=>{assert.deepEqual(validateTarget(30,500000),{days:30,amount:500000});for(const [d,a] of [[31,1],[7,0],[7,1.5],[90,1e13],[30,'5']])assert.throws(()=>validateTarget(d,a));});
