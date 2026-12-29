import { test, expect } from '../../fixtures/base.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('Admin customers', () => {
  test('customers page loads and shows the seeded users', async ({ adminPage }) => {
    await adminPage.goto('/admin/customers');
    await expect(adminPage.locator('.admin-main h1')).toHaveText('Customers', { timeout: 15000 });
    await expect(adminPage.locator('.admin-main').getByText(seed.shopper.email)).toBeVisible({ timeout: 15000 });
  });

  test('customer email is searchable or browseable in the list', async ({ adminPage }) => {
    await adminPage.goto('/admin/customers');
    await expect(adminPage.locator('.admin-main').getByText(seed.shopper.email)).toBeVisible({ timeout: 15000 });
    const searchInput = adminPage.getByPlaceholder(/Search|search/i);
    if (await searchInput.count() > 0) {
      await searchInput.fill('e2e');
      await expect(adminPage.locator('.admin-main').getByText(seed.shopper.email)).toBeVisible({ timeout: 10000 });
    }
  });
});
