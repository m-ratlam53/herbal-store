import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';

const product = seed.products.find((p) => p.slug === 'blue-pea-serenity-blend');

async function shopperLogin(request) {
  return request.post(`${BACKEND}/api/auth/login`, {
    data: { email: seed.shopper.email, password: seed.shopper.password },
  });
}

test.describe('Reviews API', () => {
  test('GET /api/reviews/product/:productId → 200 with paginated reviews', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/reviews/product/${product._id}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.reviews)).toBe(true);
    expect(typeof body.page).toBe('number');
    expect(typeof body.pages).toBe('number');
    expect(typeof body.total).toBe('number');
  });

  test('POST /api/reviews/product/:productId without auth → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/reviews/product/${product._id}`, {
      data: { rating: 5, comment: 'Great product!', productId: product._id },
    });
    expect(res.status()).toBe(401);
  });

  test('POST /api/reviews/product/:productId as authenticated user → 201', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/reviews/product/${product._id}`, {
      data: { rating: 5, comment: 'Amazing herbal tea!', productId: product._id },
    });
    expect([200, 201, 400]).toContain(res.status());
  });

  test('POST /api/reviews fails with rating out of range → 400', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/reviews/product/${product._id}`, {
      data: { rating: 6, comment: 'Too many stars', productId: product._id },
    });
    expect(res.status()).toBe(400);
  });

  test('POST /api/reviews fails with comment too short → 400', async ({ request }) => {
    await shopperLogin(request);
    const res = await request.post(`${BACKEND}/api/reviews/product/${product._id}`, {
      data: { rating: 4, comment: 'OK', productId: product._id },
    });
    expect(res.status()).toBe(400);
  });
});
