import { test, expect } from '../../fixtures/base.js';
import { LoginPage } from '../../pages/LoginPage.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('Admin authentication', () => {
  test('admin can log in via /login and is redirected to /admin', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(seed.admin.email, seed.admin.password);
    await expect(page).toHaveURL(/\/admin/);
    await expect(page.getByText('BOTANICAL ADMIN')).toBeVisible();
  });

  test('admin can log out and is redirected to /login', async ({ adminPage, viewport }) => {
    test.skip(!!viewport && viewport.width < 1024, 'Admin layout is desktop-only; logout button off-screen at mobile width');
    await adminPage.goto('/admin/dashboard');
    await adminPage.getByRole('button', { name: 'Logout' }).click();
    await expect(adminPage).toHaveURL(/\/login$/);
  });

  test('unauthenticated visitor is blocked from all /admin routes', async ({ page }) => {
    await page.goto('/admin/dashboard');
    await expect(page).toHaveURL(/\/login$/);
  });

  test('a regular (non-admin) user is blocked from /admin routes', async ({ shopperPage }) => {
    await shopperPage.goto('/admin/dashboard');
    await expect(shopperPage).toHaveURL(/\/login$/);
  });

  test('admin sidebar renders all expected navigation items', async ({ adminPage }) => {
    await adminPage.goto('/admin/dashboard');
    const expectedLinks = ['Dashboard', 'Analytics', 'Orders', 'Products', 'Categories',
      'Media Library', 'Site Content', 'Blog', 'Customers', 'Messages',
      'Search Management', 'Settings'];
    for (const label of expectedLinks) {
      await expect(adminPage.locator('.admin-sidebar').getByRole('link', { name: label })).toBeVisible();
    }
  });
});
