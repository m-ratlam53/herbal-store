import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';
import { randomIndianAddress } from '../../fixtures/test-data-factory.js';

const activeProduct = seed.products.find((p) => p.status === 'active');

async function shopperLogin(request) {
  return request.post(`${BACKEND}/api/auth/login`, {
    data: { email: seed.shopper.email, password: seed.shopper.password },
  });
}

async function adminLogin(request) {
  return request.post(`${BACKEND}/api/auth/login`, {
    data: { email: seed.admin.email, password: seed.admin.password },
  });
}

function validOrderPayload() {
  const addr = randomIndianAddress();
  return {
    orderItems: [{ product: activeProduct._id, quantity: 1, variant: '100g' }],
    shippingAddress: { fullName: addr.fullName, phone: addr.phone, line1: addr.line1, city: addr.city, state: addr.state, pincode: addr.pincode },
    paymentMethod: 'cod',
    deliveryCharge: 0,
  };
}

test.describe('Orders API', () => {
  test('POST /api/orders without auth → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/orders`, { data: validOrderPayload() });
    expect(res.status()).toBe(401);
  });

  test('POST /api/orders (COD) as authenticated user → 201', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/orders`, { data: validOrderPayload() });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body._id).toBeDefined();
    expect(body.orderStatus).toBe('pending');
    expect(body.paymentMethod).toBe('cod');
  });

  test('POST /api/orders charges the selected variant\'s price, not the base product price', async ({ request }) => {
    await shopperLogin(request);
    const payload = { ...validOrderPayload(), orderItems: [{ product: activeProduct._id, quantity: 1, variant: '200g' }] };
    const res = await request.post(`${BACKEND}/api/orders`, { data: payload });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.orderItems[0].price).toBe(1400);
    expect(body.subtotal).toBe(1400);
  });

  test('POST /api/orders with out-of-stock item → 400', async ({ request }) => {
    await shopperLogin(request);
    const outOfStock = seed.products.find((p) => p.slug === 'hibiscus-bloom-tea');
    const payload = { ...validOrderPayload(), orderItems: [{ product: outOfStock._id, quantity: 999 }] };
    const res = await request.post(`${BACKEND}/api/orders`, { data: payload });
    expect(res.status()).toBe(400);
  });

  test('GET /api/orders/my-orders without auth → 401', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/orders/my-orders`);
    expect(res.status()).toBe(401);
  });

  test('GET /api/orders/my-orders as authenticated user → 200 with orders array', async ({ request }) => {
    await shopperLogin(request);
    await request.post(`${BACKEND}/api/orders`, { data: validOrderPayload() });
    const res = await request.get(`${BACKEND}/api/orders/my-orders`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
  });

  test('GET /api/orders (admin) without admin role → 403', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.get(`${BACKEND}/api/orders`);
    expect(res.status()).toBe(403);
  });

  test('GET /api/orders (admin) as admin → 200', async ({ request }) => {
    await adminLogin(request);
    const res = await request.get(`${BACKEND}/api/orders`);
    expect(res.status()).toBe(200);
  });

  test('PUT /api/orders/:id/status as admin follows valid state transitions', async ({ request }) => {
    await shopperLogin(request);
    const createRes = await request.post(`${BACKEND}/api/orders`, { data: validOrderPayload() });
    const order = await createRes.json();

    await adminLogin(request);
    const confirmRes = await request.put(`${BACKEND}/api/orders/${order._id}/status`, {
      data: { orderStatus: 'confirmed' },
    });
    expect(confirmRes.status()).toBe(200);
    const confirmed = await confirmRes.json();
    expect(confirmed.orderStatus).toBe('confirmed');
  });

  test('PUT /api/orders/:id/status with invalid transition → 400', async ({ request }) => {
    await shopperLogin(request);
    const createRes = await request.post(`${BACKEND}/api/orders`, { data: validOrderPayload() });
    const order = await createRes.json();

    await adminLogin(request);
    const res = await request.put(`${BACKEND}/api/orders/${order._id}/status`, {
      data: { orderStatus: 'delivered' },
    });
    expect(res.status()).toBe(400);
  });

  test('PUT /api/orders/:id/cancel allows user to cancel their own pending order', async ({ request }) => {
    await shopperLogin(request);
    const createRes = await request.post(`${BACKEND}/api/orders`, { data: validOrderPayload() });
    const order = await createRes.json();
    const cancelRes = await request.put(`${BACKEND}/api/orders/${order._id}/cancel`, {});
    expect(cancelRes.status()).toBe(200);
  });
});

test.describe('Coupons API', () => {
  test('POST /api/coupons/apply without auth → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/coupons/apply`, {
      data: { code: 'WELCOME10', subtotal: 999 },
    });
    expect(res.status()).toBe(401);
  });

  test('POST /api/coupons/apply with valid code and auth → 200 with discount amount', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/coupons/apply`, {
      data: { code: 'WELCOME10', subtotal: 1000 },
    });
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.discountAmount).toBeGreaterThan(0);
    expect(body.code).toBe('WELCOME10');
  });

  test('POST /api/coupons/apply with invalid code → 400', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/coupons/apply`, {
      data: { code: 'NOTAREALCODE', subtotal: 1000 },
    });
    expect(res.status()).toBe(400);
  });

  test('POST /api/coupons (admin) creates a new coupon', async ({ request }) => {
    await adminLogin(request);
    const code = `TEST${Date.now()}`;
    const res = await request.post(`${BACKEND}/api/coupons`, {
      data: { code, discountType: 'fixed', discountValue: 50, minOrderAmount: 0 },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.code).toBe(code);
  });

  test('DELETE /api/coupons/:id (admin) removes the coupon', async ({ request }) => {
    await adminLogin(request);
    const createRes = await request.post(`${BACKEND}/api/coupons`, {
      data: { code: `DEL${Date.now()}`, discountType: 'fixed', discountValue: 10 },
    });
    const coupon = await createRes.json();
    const deleteRes = await request.delete(`${BACKEND}/api/coupons/${coupon._id}`);
    expect(deleteRes.status()).toBe(200);
  });
});
