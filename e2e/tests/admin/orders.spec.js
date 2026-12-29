import { test, expect } from '../../fixtures/base.js';
import { BACKEND_URL } from '../../fixtures/base.js';
import { seed } from '../../fixtures/seed-data.js';
import { randomIndianAddress } from '../../fixtures/test-data-factory.js';

async function createTestOrder(context) {
  await context.request.post(`${BACKEND_URL}/api/auth/login`, {
    data: { email: seed.shopper.email, password: seed.shopper.password },
  });
  const product = seed.products.find((p) => p.status === 'active');
  const addr = randomIndianAddress();
  const res = await context.request.post(`${BACKEND_URL}/api/orders`, {
    data: {
      orderItems: [{ product: product._id, quantity: 1 }],
      shippingAddress: { fullName: addr.fullName, phone: addr.phone, line1: addr.line1, city: addr.city, state: addr.state, pincode: addr.pincode },
      paymentMethod: 'cod',
      deliveryCharge: 0,
    },
  });
  if (!res.ok()) throw new Error(`Order creation failed: ${res.status()}`);
  return res.json();
}

test.describe('Admin orders', () => {
  test('orders page loads with the "Botanical Orders" heading', async ({ adminPage }) => {
    await adminPage.goto('/admin/orders');
    await expect(adminPage.getByRole('heading', { name: 'Botanical Orders' })).toBeVisible({ timeout: 20000 });
  });

  test('admin can confirm a pending COD order via API', async ({ adminPage }) => {
    const order = await createTestOrder(adminPage.context());
    await adminPage.context().request.post(`${BACKEND_URL}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const res = await adminPage.context().request.put(`${BACKEND_URL}/api/orders/${order._id}/status`, {
      data: { orderStatus: 'confirmed' },
    });
    expect(res.status()).toBe(200);
    expect((await res.json()).orderStatus).toBe('confirmed');
  });

  test('admin can add tracking to a shipped order via API', async ({ adminPage }) => {
    const order = await createTestOrder(adminPage.context());
    await adminPage.context().request.post(`${BACKEND_URL}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    for (const s of ['confirmed', 'processing', 'shipped']) {
      const r = await adminPage.context().request.put(`${BACKEND_URL}/api/orders/${order._id}/status`, {
        data: { orderStatus: s },
      });
      expect(r.status()).toBe(200);
    }
    const trackRes = await adminPage.context().request.put(`${BACKEND_URL}/api/orders/${order._id}/tracking`, {
      data: { trackingNumber: 'TRACK123456789' },
    });
    expect(trackRes.status()).toBe(200);
    const getRes = await adminPage.context().request.get(`${BACKEND_URL}/api/orders/${order._id}`);
    expect((await getRes.json()).trackingNumber).toBe('TRACK123456789');
  });
});
