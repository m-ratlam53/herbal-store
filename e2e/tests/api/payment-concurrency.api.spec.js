import crypto from 'node:crypto';
import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';
import { randomIndianAddress } from '../../fixtures/test-data-factory.js';

const activeProduct = seed.products.find((p) => p.status === 'active');

async function login(request) {
  const res = await request.post(`${BACKEND}/api/auth/login`, {
    data: { email: seed.shopper.email, password: seed.shopper.password },
  });
  expect(res.ok()).toBeTruthy();
}

function basePayload(overrides = {}) {
  const addr = randomIndianAddress();
  return {
    orderItems: [{ product: activeProduct._id, quantity: 1, variant: '100g' }],
    shippingAddress: {
      fullName: addr.fullName, phone: addr.phone, line1: addr.line1,
      city: addr.city, state: addr.state, pincode: addr.pincode,
    },
    paymentMethod: 'cod',
    deliveryCharge: 0,
    ...overrides,
  };
}

test('concurrent duplicate submissions with the SAME idempotency key never create two orders and never 500', async ({ request }) => {
  await login(request);
  const idempotencyKey = crypto.randomUUID();
  const payload = basePayload({ idempotencyKey });

  const results = await Promise.all(
    Array.from({ length: 8 }, () => request.post(`${BACKEND}/api/orders`, { data: payload }))
  );
  const statuses = results.map((r) => r.status());

  const bodies = await Promise.all(results.map((r) => r.json().catch(() => null)));
  const ids = new Set(bodies.filter(Boolean).map((b) => b._id).filter(Boolean));

  expect(ids.size).toBe(1);
  for (const s of statuses) expect([200, 201]).toContain(s);
});

test('concurrent submissions with DIFFERENT idempotency keys against the same product never 500', async ({ request }) => {
  await login(request);

  const results = await Promise.all(
    Array.from({ length: 8 }, () =>
      request.post(`${BACKEND}/api/orders`, { data: basePayload({ idempotencyKey: crypto.randomUUID() }) })
    )
  );
  const statuses = results.map((r) => r.status());
  for (const s of statuses) expect([200, 201]).toContain(s);

  const bodies = await Promise.all(results.map((r) => r.json()));
  const ids = new Set(bodies.map((b) => b._id));
  expect(ids.size).toBe(8);
});

test('concurrent submissions with NO idempotency key at all against the same product never 500', async ({ request }) => {
  await login(request);

  const results = await Promise.all(
    Array.from({ length: 8 }, () => request.post(`${BACKEND}/api/orders`, { data: basePayload() }))
  );
  const statuses = results.map((r) => r.status());
  for (const s of statuses) expect([200, 201]).toContain(s);
});
