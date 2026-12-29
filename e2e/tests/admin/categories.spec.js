import { test, expect } from '../../fixtures/base.js';

test.describe('Admin categories', () => {
  test('categories page shows the seeded categories', async ({ adminPage }) => {
    await adminPage.goto('/admin/categories');
    await expect(adminPage.getByText('Herbal Teas')).toBeVisible();
    await expect(adminPage.getByText('Wellness Powders')).toBeVisible();
  });

  test('create category form is accessible', async ({ adminPage }) => {
    await adminPage.goto('/admin/categories');
    const addBtn = adminPage.getByRole('button', { name: /Add|Create|New/i }).first();
    await expect(addBtn).toBeVisible();
  });
});
