import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';

const ADMIN_ROUTES = [
  'GET /api/admin/dashboard',
  'GET /api/admin/analytics',
  'GET /api/admin/customers',
  'GET /api/admin/inventory',
  'PUT /api/admin/site-content',
  'PUT /api/admin/settings',
  'PUT /api/admin/about-content',
  'GET /api/admin/media',
  'POST /api/admin/categories',
  'GET /api/admin/audit-logs',
];

const PROTECTED_ROUTES = [
  'GET /api/auth/me',
  'GET /api/auth/addresses',
  'GET /api/orders/my-orders',
  'POST /api/orders',
];

test.describe('Protected routes reject unauthenticated requests', () => {
  for (const route of PROTECTED_ROUTES) {
    const [method, path] = route.split(' ');
    test(`${route} → 401 without auth`, async ({ request }) => {
      const res = await request[method.toLowerCase()](BACKEND + path, { data: {} });
      expect(res.status()).toBe(401);
    });
  }
});

test.describe('Admin routes reject non-admin users', () => {
  for (const route of ADMIN_ROUTES) {
    const [method, path] = route.split(' ');
    test(`${route} → 403 for regular user`, async ({ request }) => {
      await request.post(`${BACKEND}/api/auth/login`, {
        data: { email: seed.shopper.email, password: seed.shopper.password },
      });
      const res = await request[method.toLowerCase()](BACKEND + path, { data: {} });
      expect([401, 403]).toContain(res.status());
    });
  }
});

test.describe('JWT validation', () => {
  test('request with an invalid JWT token → 401', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/auth/me`, {
      headers: { Cookie: 'token=invalid.jwt.token' },
    });
    expect(res.status()).toBe(401);
  });

  test('request with an expired/tampered JWT → 401', async ({ request }) => {
    const fakeToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6ImZha2UifQ.fake_signature';
    const res = await request.get(`${BACKEND}/api/auth/me`, {
      headers: { Cookie: `token=${fakeToken}` },
    });
    expect(res.status()).toBe(401);
  });

  test('admin endpoint with regular user JWT → 403', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    const res = await request.get(`${BACKEND}/api/admin/dashboard`);
    expect([401, 403]).toContain(res.status());
  });
});

test.describe('Authorization — cross-user data access', () => {
  test('regular user cannot read another user\'s order by ID', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    const product = seed.products.find((p) => p.status === 'active');
    const orderRes = await request.post(`${BACKEND}/api/orders`, {
      data: {
        orderItems: [{ product: product._id, quantity: 1 }],
        shippingAddress: { fullName: 'Test', phone: '9876543210', line1: '1 Test St', city: 'Mumbai', state: 'Maharashtra', pincode: '400001' },
        paymentMethod: 'cod',
      },
    });
    expect(orderRes.ok(), `order creation must succeed; status was ${orderRes.status()}`).toBe(true);
    const order = await orderRes.json();
    expect(order._id, 'order must have _id').toBeDefined();

    const otherUser = { name: 'Other User', email: `other${Date.now()}@e2e.test`, password: 'Other1234!' };
    await request.post(`${BACKEND}/api/auth/register`, { data: otherUser });
    const getRes = await request.get(`${BACKEND}/api/orders/${order._id}`);
    expect([401, 403, 404]).toContain(getRes.status());
  });
});
