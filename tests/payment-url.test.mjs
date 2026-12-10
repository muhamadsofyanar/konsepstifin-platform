import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safePaymentUrl } from '../src/lib/payment-url.ts';
test('accepts absolute HTTPS payment links', () => assert.equal(safePaymentUrl('https://pay.example.test/a'), 'https://pay.example.test/a'));
test('rejects malformed, insecure and credential-bearing links', () => {
  for (const value of [null, '', 'http://example.test', '//example.test', 'javascript:alert(1)', 'https://user:pass@example.test', 'https://']) assert.equal(safePaymentUrl(value), null);
});
