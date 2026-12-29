import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';
import { randomUser } from '../../fixtures/test-data-factory.js';

test.describe('Auth API', () => {
  test('GET /api/health → 200 { ok: true }', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/health`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.ok).toBe(true);
  });

  test('POST /api/auth/register → 201 with user payload', async ({ request }) => {
    const user = randomUser();
    const res = await request.post(`${BACKEND}/api/auth/register`, { data: user });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.email).toBe(user.email);
    expect(body.role).toBe('user');
    expect(body.password).toBeUndefined();
  });

  test('POST /api/auth/register with duplicate email → 400', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/register`, {
      data: { name: 'Test', email: seed.shopper.email, password: 'Test1234!' },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    expect(body.message).toMatch(/already exists/i);
  });

  test('POST /api/auth/register with short password → 400 validation error', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/register`, {
      data: { name: 'Test', email: `short${Date.now()}@e2e.test`, password: '12' },
    });
    expect(res.status()).toBe(400);
  });

  test('POST /api/auth/login with valid credentials → 200 with user payload', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.email).toBe(seed.shopper.email);
    expect(body.role).toBe('user');
  });

  test('POST /api/auth/login with wrong password → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: 'wrong-password' },
    });
    expect(res.status()).toBe(401);
  });

  test('POST /api/auth/login with nonexistent email → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: 'nobody@e2e.test', password: 'Whatever1!' },
    });
    expect(res.status()).toBe(401);
  });

  test('GET /api/auth/me without auth → 401', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/auth/me`);
    expect(res.status()).toBe(401);
  });

  test('GET /api/auth/me with valid auth → 200 with user data (no password)', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    const res = await request.get(`${BACKEND}/api/auth/me`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.email).toBe(seed.shopper.email);
    expect(body.password).toBeUndefined();
  });

  test('POST /api/auth/logout → 200 clears cookie', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    const res = await request.post(`${BACKEND}/api/auth/logout`, {});
    expect(res.status()).toBe(200);
    const meRes = await request.get(`${BACKEND}/api/auth/me`);
    expect(meRes.status()).toBe(401);
  });

  test('POST /api/auth/forgot-password for existing email → 200 (no account enumeration)', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/forgot-password`, {
      data: { email: seed.shopper.email },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.message).toMatch(/if that email|reset link/i);
  });

  test('POST /api/auth/forgot-password for nonexistent email → 200 (no account enumeration)', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/forgot-password`, {
      data: { email: 'nosuchuser@e2e.test' },
    });
    expect(res.status()).toBe(200);
  });

  test('PUT /api/auth/reset-password/:token with invalid token → 400', async ({ request }) => {
    const res = await request.put(`${BACKEND}/api/auth/reset-password/invalid-token`, {
      data: { password: 'NewPassword123!' },
    });
    expect(res.status()).toBe(400);
  });

  test('GET /api/auth/addresses without auth → 401', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/auth/addresses`);
    expect(res.status()).toBe(401);
  });

  test('POST /api/auth/addresses → 201 with valid address', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    const res = await request.post(`${BACKEND}/api/auth/addresses`, {
      data: { label: 'Home', fullName: 'Test User', phone: '9876543210',
        line1: '123 Test St', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
    });
    expect(res.status()).toBe(201);
    const addresses = await res.json();
    const created = addresses[addresses.length - 1];
    await request.delete(`${BACKEND}/api/auth/addresses/${created._id}`);
  });
});
