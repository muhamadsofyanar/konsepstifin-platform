import test from 'node:test';
import assert from 'node:assert/strict';
import { checkRateLimit } from '../src/lib/rate-limit.ts';
test('limits requests independently by namespace and expires windows', () => {
  const req = new Request('https://example.invalid', {headers: {'x-real-ip':'192.0.2.1'}});
  const original = Date.now;
  let now = 100000;
  Date.now = () => now;
  try {
    assert.equal(checkRateLimit(req,'test-a',1,1000).allowed,true);
    assert.equal(checkRateLimit(req,'test-a',1,1000).allowed,false);
    assert.equal(checkRateLimit(req,'test-b',1,1000).allowed,true);
    now += 61000;
    assert.equal(checkRateLimit(req,'test-a',1,1000).allowed,true);
    assert.equal(globalThis.konsepStifinRateLimits.has('test-b:192.0.2.1'),false);
  } finally { Date.now = original; }
});
