// Standalone test for the crypto.randomUUID fallback tiers in
// src/utils/idempotencyKey.js. Run directly with:
//   node client/scripts/test-idempotency-key-fallback.mjs
//
// Verifies the checkout page can never crash from UUID generation regardless
// of what the browser's crypto object supports, by simulating each tier of
// unavailability in turn and confirming the function still returns a unique,
// non-throwing value every time.

import { generateIdempotencyKey } from '../src/utils/idempotencyKey.js';

let failures = 0;
function assert(condition, message) {
  if (condition) {
    console.log(`  PASS - ${message}`);
  } else {
    console.error(`  FAIL - ${message}`);
    failures++;
  }
}

const UUID_V4_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const originalCrypto = globalThis.crypto;

function distinctCount(n, fn) {
  return new Set(Array.from({ length: n }, fn)).size;
}

console.log('[test] Tier 1: native crypto.randomUUID available (normal case)');
{
  const key = generateIdempotencyKey();
  assert(UUID_V4_RE.test(key), `returns a well-formed UUID v4 when native randomUUID works (got "${key}")`);
  assert(distinctCount(100, generateIdempotencyKey) === 100, '100 calls produce 100 distinct values');
}

// Node defines the global `crypto` as a non-writable (but configurable)
// property, so plain assignment throws — redefine it instead.
const setGlobalCrypto = (value) =>
  Object.defineProperty(globalThis, 'crypto', { value, configurable: true, writable: true });

console.log('\n[test] Tier 2: randomUUID throws (simulated insecure-context failure), getRandomValues still available');
{
  setGlobalCrypto({
    getRandomValues: originalCrypto.getRandomValues.bind(originalCrypto),
    randomUUID: () => {
      throw new DOMException('The operation is insecure.', 'SecurityError');
    },
  });
  const key = generateIdempotencyKey();
  assert(UUID_V4_RE.test(key), `falls back to the getRandomValues-based generator (got "${key}")`);
  assert(distinctCount(100, generateIdempotencyKey) === 100, '100 calls produce 100 distinct values');
}

console.log('\n[test] Tier 3: crypto is entirely unavailable (very old / non-standard browser)');
{
  setGlobalCrypto(undefined);
  let key;
  let threw = false;
  try {
    key = generateIdempotencyKey();
  } catch {
    threw = true;
  }
  assert(!threw, 'never throws even with crypto fully undefined — checkout would otherwise crash on mount');
  assert(typeof key === 'string' && key.startsWith('fallback-'), `returns the last-resort fallback format (got "${key}")`);
  assert(distinctCount(100, generateIdempotencyKey) === 100, '100 calls still produce 100 distinct values');
}

setGlobalCrypto(originalCrypto);

console.log(`\n[test] ${failures === 0 ? 'ALL TESTS PASSED' : `${failures} TEST(S) FAILED`}`);
process.exit(failures === 0 ? 0 : 1);
