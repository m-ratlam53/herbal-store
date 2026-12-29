
import { test, expect } from '@playwright/test';
import { BACKEND } from '../../utils/api-client.js';

const PERF_THRESHOLDS = {
  homepageDomContentLoaded: 5000,
  shopPageFirstPaint: 5000,
  productPageLoad: 5000,
  apiHealth: 200,
  apiProducts: 800,
  apiProductBySlug: 500,
  apiSiteContent: 600,
};

test.describe('Frontend load performance', () => {
  test('homepage DOM content loaded within threshold', async ({ page }) => {
    const start = Date.now();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    const elapsed = Date.now() - start;
    console.log(`Homepage DOMContentLoaded: ${elapsed}ms`);
    expect(elapsed, `Homepage DOMContentLoaded exceeded ${PERF_THRESHOLDS.homepageDomContentLoaded}ms`).toBeLessThan(PERF_THRESHOLDS.homepageDomContentLoaded);
  });

  test('shop page loads within threshold', async ({ page }) => {
    const start = Date.now();
    await page.goto('/shop', { waitUntil: 'domcontentloaded' });
    const elapsed = Date.now() - start;
    console.log(`Shop page DOMContentLoaded: ${elapsed}ms`);
    expect(elapsed).toBeLessThan(PERF_THRESHOLDS.shopPageFirstPaint);
  });

  test('product detail page loads within threshold', async ({ page }) => {
    const start = Date.now();
    await page.goto('/product/blue-pea-serenity-blend', { waitUntil: 'domcontentloaded' });
    const elapsed = Date.now() - start;
    console.log(`Product page DOMContentLoaded: ${elapsed}ms`);
    expect(elapsed).toBeLessThan(PERF_THRESHOLDS.productPageLoad);
  });

  test('homepage has no render-blocking resources (LCP element visible quickly)', async ({ page }) => {
    await page.goto('/');
    const start = Date.now();
    await expect(page.getByRole('region', { name: 'Hero banner' }).locator('h1')).toBeVisible({ timeout: 4000 });
    const elapsed = Date.now() - start;
    console.log(`Hero h1 visible: ${elapsed}ms`);
    expect(elapsed).toBeLessThan(4000);
  });
});

test.describe('API response time', () => {
  test('GET /api/health responds within threshold', async ({ request }) => {
    const start = Date.now();
    const res = await request.get(`${BACKEND}/api/health`);
    const elapsed = Date.now() - start;
    console.log(`/api/health: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(PERF_THRESHOLDS.apiHealth);
  });

  test('GET /api/products responds within threshold', async ({ request }) => {
    const start = Date.now();
    const res = await request.get(`${BACKEND}/api/products`);
    const elapsed = Date.now() - start;
    console.log(`/api/products: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(PERF_THRESHOLDS.apiProducts);
  });

  test('GET /api/products/:slug responds within threshold', async ({ request }) => {
    const start = Date.now();
    const res = await request.get(`${BACKEND}/api/products/blue-pea-serenity-blend`);
    const elapsed = Date.now() - start;
    console.log(`/api/products/slug: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(PERF_THRESHOLDS.apiProductBySlug);
  });

  test('GET /api/site-content responds within threshold', async ({ request }) => {
    const start = Date.now();
    const res = await request.get(`${BACKEND}/api/site-content`);
    const elapsed = Date.now() - start;
    console.log(`/api/site-content: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(PERF_THRESHOLDS.apiSiteContent);
  });
});
