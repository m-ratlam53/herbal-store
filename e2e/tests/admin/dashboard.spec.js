import { test, expect } from '../../fixtures/base.js';

test.describe('Admin dashboard', () => {
  test('dashboard loads with the "Garden Overview" heading and stat cards', async ({ adminPage }) => {
    await adminPage.goto('/admin/dashboard');
    await expect(adminPage.getByRole('heading', { name: 'Garden Overview' })).toBeVisible();
    await expect(adminPage.getByText('Total Revenue')).toBeVisible();
    await expect(adminPage.locator('.admin-main').getByText('Customers').first()).toBeVisible();
  });

  test('analytics page loads with chart or data area', async ({ adminPage }) => {
    await adminPage.goto('/admin/analytics');
    await expect(adminPage).toHaveURL(/\/admin\/analytics$/);
    await expect(adminPage.locator('.admin-main svg, .admin-main .recharts-wrapper, .admin-main h1, .admin-main h2').first()).toBeVisible();
  });
});
