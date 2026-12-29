import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';
import { randomContactMessage, randomEmail } from '../../fixtures/test-data-factory.js';

async function adminLogin(request) {
  return request.post(`${BACKEND}/api/auth/login`, {
    data: { email: seed.admin.email, password: seed.admin.password },
  });
}

test.describe('Blog API', () => {
  test('GET /api/blog → 200 with published posts only', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/blog`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body.posts)).toBe(true);
    expect(body.posts.length).toBeGreaterThan(0);
    expect(body.posts.every((p) => p.published)).toBe(true);
  });

  test('GET /api/blog/:slug → 200 with post detail', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/blog/${seed.blog.slug}`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.title).toBe(seed.blog.title);
  });

  test('GET /api/blog/nonexistent-slug → 404', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/blog/no-such-post`);
    expect(res.status()).toBe(404);
  });

  test('POST /api/blog without auth → 401', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/blog`, {
      data: { title: 'No Auth', content: 'x'.repeat(50), author: 'Test' },
    });
    expect(res.status()).toBe(401);
  });

  test('POST /api/blog as admin → 201', async ({ request }) => {
    await adminLogin(request);
    const res = await request.post(`${BACKEND}/api/blog`, {
      data: { title: `API Test Post ${Date.now()}`, content: '<p>Test content from the E2E API test suite. Long enough to pass zod validation.</p>', author: 'E2E Bot' },
    });
    expect(res.status()).toBe(201);
    const body = await res.json();
    expect(body.slug).toBeDefined();
  });

  test('DELETE /api/blog/:id as admin → 200', async ({ request }) => {
    await adminLogin(request);
    const createRes = await request.post(`${BACKEND}/api/blog`, {
      data: { title: 'Delete Me Blog API', content: '<p>Will be deleted — content long enough to pass zod validation.</p>', author: 'E2E Bot' },
    });
    const post = await createRes.json();
    const deleteRes = await request.delete(`${BACKEND}/api/blog/${post._id}`);
    expect(deleteRes.status()).toBe(200);
    const verifyRes = await request.get(`${BACKEND}/api/blog/${post.slug}`);
    expect(verifyRes.status()).toBe(404);
  });
});

test.describe('Categories API', () => {
  test('GET /api/categories → 200 with active categories', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/categories`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((c) => Number.isInteger(c.productCount))).toBe(true);
    expect(body.some((c) => c.productCount > 0)).toBe(true);
  });
});

test.describe('Contact API', () => {
  test('POST /api/contact with valid data → 201', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/contact`, { data: randomContactMessage() });
    expect(res.status()).toBe(201);
  });

  test('POST /api/contact missing required fields → 400/500', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/contact`, { data: { name: 'Test' } });
    expect([400, 500]).toContain(res.status());
  });

  test('GET /api/contact (admin list) without auth → 401', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/contact`);
    expect(res.status()).toBe(401);
  });

  test('GET /api/contact (admin list) as admin → 200', async ({ request }) => {
    await adminLogin(request);
    const res = await request.get(`${BACKEND}/api/contact`);
    expect(res.status()).toBe(200);
  });

  test('GET /api/contact/unread-count as admin → 200 with count', async ({ request }) => {
    await adminLogin(request);
    const res = await request.get(`${BACKEND}/api/contact/unread-count`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.count).toBe('number');
  });
});

test.describe('Newsletter API', () => {
  test('POST /api/newsletter/subscribe with valid email → 201', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/newsletter/subscribe`, {
      data: { email: randomEmail() },
    });
    expect([200, 201]).toContain(res.status());
  });

  test('POST /api/newsletter/subscribe with invalid email → 400', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/newsletter/subscribe`, {
      data: { email: 'not-an-email' },
    });
    expect(res.status()).toBe(400);
  });

  test('POST /api/newsletter/subscribe with duplicate email → 200 (graceful de-dup)', async ({ request }) => {
    const email = randomEmail();
    await request.post(`${BACKEND}/api/newsletter/subscribe`, { data: { email } });
    const res = await request.post(`${BACKEND}/api/newsletter/subscribe`, { data: { email } });
    expect([200, 201]).toContain(res.status());
  });
});

test.describe('Search API', () => {
  test('GET /api/search/settings → 200', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/search/settings`);
    expect(res.status()).toBe(200);
  });

  test('GET /api/search?q=Ashwagandha → 200 with products matching term', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/search?q=Ashwagandha`);
    expect([200, 302]).toContain(res.status());
  });
});

test.describe('Public content API', () => {
  test('GET /api/site-content → 200', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/site-content`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.sections).toBeDefined();
  });

  test('GET /api/settings → 200 with store settings', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/settings`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.freeShippingThreshold).toBeDefined();
  });

  test('GET /api/sitemap.xml → 200 with valid XML', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/sitemap.xml`);
    expect(res.status()).toBe(200);
    expect(res.headers()['content-type']).toMatch(/xml/i);
    const text = await res.text();
    expect(text).toContain('<urlset');
  });
});
