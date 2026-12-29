import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('Products API', () => {
  test('GET /api/products → 200 with products array (active only)', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products.length).toBeGreaterThan(0);
    expect(body.products.every((p) => p.status === 'active')).toBe(true);
  });

  test('GET /api/products?category=herbal-teas → only herbal-teas returned', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products?category=herbal-teas`);
    expect(res.status()).toBe(200);
    const { products } = await res.json();
    expect(products.every((p) => p.categories.includes('herbal-teas'))).toBe(true);
  });

  test('GET /api/products?keyword=Ashwagandha → matching products returned', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products?keyword=Ashwagandha`);
    expect(res.status()).toBe(200);
    const { products } = await res.json();
    expect(products.length).toBeGreaterThan(0);
    expect(products[0].name).toMatch(/Ashwagandha/i);
  });

  test('GET /api/products/featured → only isFeatured products returned', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products/featured`);
    expect(res.status()).toBe(200);
    const products = await res.json();
    expect(products.every((p) => p.isFeatured === true)).toBe(true);
  });

  test('GET /api/products/:slug → 200 with product detail', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products/blue-pea-serenity-blend`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.name).toBe('Blue Pea Serenity Blend');
    expect(body.variants).toBeDefined();
  });

  test('GET /api/products/draft-unreleased-tonic → 404 (draft not public)', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products/draft-unreleased-tonic`);
    expect(res.status()).toBe(404);
  });

  test('GET /api/products/nonexistent-slug → 404', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products/does-not-exist-slug`);
    expect(res.status()).toBe(404);
  });

  test('POST /api/products without auth → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/products`, {
      data: { name: 'Unauth Product', description: 'x', categories: ['herbal-teas'], price: 100, mrp: 150, stock: 5 },
    });
    expect(res.status()).toBe(401);
  });

  test('POST /api/products as regular user → 403', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.shopper.email, password: seed.shopper.password },
    });
    const res = await request.post(`${BACKEND}/api/products`, {
      data: { name: 'Shopper Product', description: 'x', categories: ['herbal-teas'], price: 100, mrp: 150, stock: 5 },
    });
    expect(res.status()).toBe(403);
  });

  test('POST /api/products as admin → 201', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const res = await request.post(`${BACKEND}/api/products`, {
      data: { name: `API Product ${Date.now()}`, description: 'Created by E2E API test', categories: ['powders'], price: 299, mrp: 399, stock: 10, status: 'draft' },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body._id).toBeDefined();
    expect(body.slug).toBeDefined();
  });

  test('PUT /api/products/:id as admin → 200 updates product', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const createRes = await request.post(`${BACKEND}/api/products`, {
      data: { name: `Update Test Product ${Date.now()}`, description: 'Will be updated', categories: ['herbal-teas'], price: 100, mrp: 100, stock: 5, status: 'draft' },
    });
    const created = await createRes.json();
    const updatedName = `Updated Product Name ${created._id}`;

    const updateRes = await request.put(`${BACKEND}/api/products/${created._id}`, {
      data: { name: updatedName, description: 'Updated description here.', categories: ['herbal-teas'], price: 150, mrp: 150, stock: 5 },
    });
    expect(updateRes.status()).toBe(200);
    const updated = await updateRes.json();
    expect(updated.name).toBe(updatedName);
    await request.delete(`${BACKEND}/api/products/${created._id}`);
  });

  test('POST /api/products with variants as admin → 201 and persists each size/price/stock', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const res = await request.post(`${BACKEND}/api/products`, {
      data: {
        name: `Variant Test Product ${Date.now()}`,
        description: 'Created by E2E API test to verify variant persistence.',
        categories: ['powders'],
        price: 99,
        mrp: 99,
        stock: 40,
        status: 'draft',
        variants: [
          { weight: '20g', price: 99, stock: 10 },
          { weight: '50g', price: 199, stock: 10 },
          { weight: '100g', price: 349, stock: 20 },
        ],
      },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.variants).toHaveLength(3);
    expect(body.variants.map((v) => v.weight)).toEqual(['20g', '50g', '100g']);
    expect(body.variants[2].price).toBe(349);
    await request.delete(`${BACKEND}/api/products/${body._id}`);
  });

  test('PUT /api/products/:id as admin → adds variants to a previously single-price product', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const createRes = await request.post(`${BACKEND}/api/products`, {
      data: { name: `Single Price Product ${Date.now()}`, description: 'Starts single-price, gains variants.', categories: ['powders'], price: 199, mrp: 199, stock: 30, status: 'draft' },
    });
    const created = await createRes.json();
    expect(created.variants).toEqual([]);

    const updateRes = await request.put(`${BACKEND}/api/products/${created._id}`, {
      data: {
        variants: [
          { weight: '250g', price: 199, stock: 15 },
          { weight: '500g', price: 349, stock: 15 },
        ],
      },
    });
    expect(updateRes.status()).toBe(200);
    const updated = await updateRes.json();
    expect(updated.variants).toHaveLength(2);
    expect(updated.variants[1].price).toBe(349);

    await request.delete(`${BACKEND}/api/products/${created._id}`);
  });

  test('DELETE /api/products/:id as admin → 200', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const createRes = await request.post(`${BACKEND}/api/products`, {
      data: { name: 'Delete API Test Product', description: 'Will be deleted', categories: ['wellness'], price: 100, mrp: 100, stock: 5, status: 'draft' },
    });
    const created = await createRes.json();
    const deleteRes = await request.delete(`${BACKEND}/api/products/${created._id}`);
    expect(deleteRes.status()).toBe(200);
    const verifyRes = await request.get(`${BACKEND}/api/products/${created.slug}`);
    expect(verifyRes.status()).toBe(404);
  });
});
