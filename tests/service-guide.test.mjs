import test from 'node:test';
import assert from 'node:assert/strict';
import {serviceOptions} from '../src/lib/service-guide.ts';
test('service guide covers four distinct needs with internal destinations',()=>{assert.equal(Object.keys(serviceOptions).length,4);for(const item of Object.values(serviceOptions)){assert.ok(item.href.startsWith('/'));assert.ok(item.title && item.description && item.action);}});
