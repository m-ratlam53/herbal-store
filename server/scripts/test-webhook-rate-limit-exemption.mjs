// Standalone behavioral test for the rate-limit exemption in
// middleware/rateLimiter.js. Run directly with:
//   node server/scripts/test-webhook-rate-limit-exemption.mjs
//
// Builds a minimal Express app mirroring server.js's actual middleware order
// (apiLimiter mounted globally on /api/, webhookLimiter mounted specifically
// on the webhook route — see routes/paymentRoutes.js) with NODE_ENV set to
// 'production' so neither limiter's development bypass masks the result.
// Confirms the webhook endpoint survives well past apiLimiter's 100-request
// cap while an ordinary endpoint still gets rate-limited by it.

process.env.NODE_ENV = 'production';

const express = (await import('express')).default;
const { apiLimiter, webhookLimiter } = await import('../middleware/rateLimiter.js');

let failures = 0;
function assert(condition, message) {
  if (condition) {
    console.log(`  PASS - ${message}`);
  } else {
    console.error(`  FAIL - ${message}`);
    failures++;
  }
}

async function main() {
  const app = express();
  // Mirrors server.js: apiLimiter applied globally first, webhookLimiter
  // applied specifically on the webhook route (mirrors paymentRoutes.js).
  app.use('/api/', apiLimiter);
  app.post('/api/payment/webhook', webhookLimiter, (req, res) => res.json({ ok: true }));
  app.post('/api/other', (req, res) => res.json({ ok: true }));

  const server = app.listen(0);
  const port = server.address().port;
  const base = `http://localhost:${port}`;

  console.log('[test] Firing 150 requests at /api/payment/webhook (apiLimiter cap is 100/15min)...');
  let webhookBlocked = 0;
  for (let i = 0; i < 150; i++) {
    const res = await fetch(`${base}/api/payment/webhook`, { method: 'POST' });
    if (res.status === 429) webhookBlocked++;
  }
  assert(webhookBlocked === 0, `webhook endpoint is never rate-limited even past 150 requests (blocked: ${webhookBlocked})`);

  console.log('\n[test] Firing 150 requests at /api/other (should hit the apiLimiter cap)...');
  let otherBlocked = 0;
  for (let i = 0; i < 150; i++) {
    const res = await fetch(`${base}/api/other`, { method: 'POST' });
    if (res.status === 429) otherBlocked++;
  }
  assert(otherBlocked > 0, `an ordinary /api/ endpoint IS still rate-limited by apiLimiter (blocked: ${otherBlocked}/150)`);

  server.close();
  console.log(`\n[test] ${failures === 0 ? 'ALL TESTS PASSED' : `${failures} TEST(S) FAILED`}`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error('[test] fatal error:', err);
  process.exit(1);
});
