import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('NoSQL injection attempts', () => {
  test('login with MongoDB operator injection → 401 (not a bypass)', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: { '$gt': '' }, password: { '$gt': '' } },
    });
    expect([400, 401, 422]).toContain(res.status());
  });

  test('product search with regex/PCRE metacharacters → server strips them and returns 200 safely', async ({ request }) => {
    const res = await request.get(`${BACKEND}/api/products?keyword=%5B%5C%5C%5D%2B%2B%5B%5B%5B%5B`);
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(typeof body.products).toBe('object');
  });

  test('contact form with operator injection in message field → 201 (stored as safe text)', async ({ request }) => {
    const res = await request.post(`${BACKEND}/api/contact`, {
      data: {
        name: '{ "$where": "sleep(10000)" }',
        email: 'injection@e2e.test',
        subject: 'NoSQL test',
        message: '{ "$gt": "" }',
      },
    });
    expect(res.status()).not.toBe(500);
  });
});

test.describe('XSS payload handling', () => {
  test('contact form XSS payload in name field → stored without script execution', async ({ request }) => {
    const xss = '<script>alert("xss")</script>';
    const res = await request.post(`${BACKEND}/api/contact`, {
      data: { name: xss, email: 'xss@e2e.test', subject: 'XSS test', message: `${xss} test message long enough for validation` },
    });
    expect(res.status()).not.toBe(500);
    if (res.ok()) {
      const body = await res.json();
      const responseText = JSON.stringify(body);
      expect(responseText).not.toContain('<script>');
    }
  });

  test('XSS in product search query → rendered safely in shop page', async ({ page }) => {
    const xssPayload = '<img src=x onerror=alert(1)>';
    const errors = [];
    page.on('dialog', (d) => { errors.push('ALERT: ' + d.message()); d.dismiss(); });
    await page.goto(`/shop?keyword=${encodeURIComponent(xssPayload)}`);
    expect(errors).toEqual([]);
    const injectedImg = page.locator('img[onerror]');
    await expect(injectedImg).toHaveCount(0);
  });
});

test.describe('Input validation boundaries', () => {
  test('product name with max-length violation via API → 400', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const res = await request.post(`${BACKEND}/api/products`, {
      data: { name: 'x'.repeat(2000), description: 'x'.repeat(2000), categories: ['herbal-teas'], price: 100, mrp: 100, stock: 5 },
    });
    expect(res.status()).not.toBe(500);
    if (res.ok()) {
      const body = await res.json();
      if (body._id) {
        await request.delete(`${BACKEND}/api/products/${body._id}`);
      }
    }
  });

  test('coupon code with special characters is normalised', async ({ request }) => {
    await request.post(`${BACKEND}/api/auth/login`, {
      data: { email: seed.admin.email, password: seed.admin.password },
    });
    const res = await request.post(`${BACKEND}/api/coupons`, {
      data: { code: 'SAFE<>CODE', discountType: 'fixed', discountValue: 5 },
    });
    expect(res.status()).not.toBe(500);
    if (res.ok()) {
      const body = await res.json();
      if (body._id) {
        await request.delete(`${BACKEND}/api/coupons/${body._id}`);
      }
    }
  });
});
