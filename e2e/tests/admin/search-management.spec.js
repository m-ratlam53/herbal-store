import { test, expect } from '../../fixtures/base.js';
import { BACKEND_URL } from '../../fixtures/base.js';

test.describe('Admin search management', () => {
  test('search management page loads', async ({ adminPage }) => {
    await adminPage.goto('/admin/search-management');
    await expect(adminPage.getByRole('heading', { name: /Search/i })).toBeVisible();
  });

  test('admin can add a trending search term via API', async ({ adminPage }) => {
    const term = `e2e-trending-${Date.now()}`;
    const res = await adminPage.context().request.put(`${BACKEND_URL}/api/admin/search-settings`, {
      data: {
        trendingSearches: [{ term, order: 1 }],
      },
    });
    expect(res.ok()).toBe(true);
    const body = await res.json();
    expect(body.trendingSearches?.some((s) => s.term === term)).toBe(true);
  });

  test('admin can add a popular search term via API', async ({ adminPage }) => {
    const term = `e2e-popular-${Date.now()}`;
    const res = await adminPage.context().request.put(`${BACKEND_URL}/api/admin/search-settings`, {
      data: {
        popularSearches: [{ term, order: 1 }],
      },
    });
    expect(res.ok()).toBe(true);
  });
});
