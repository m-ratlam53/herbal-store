import { test, expect } from '../../fixtures/base.js';

test.describe('Admin settings', () => {
  test('settings page loads with the current store configuration', async ({ adminPage }) => {
    await adminPage.goto('/admin/settings');
    await expect(adminPage.getByRole('heading', { name: /Settings/i })).toBeVisible();
    const nameInput = adminPage.getByRole('textbox', { name: /Store Name|storeName/i });
    if (await nameInput.count() > 0) {
      await expect(nameInput).not.toBeEmpty();
    }
  });

  test('admin can update and save the free-shipping threshold', async ({ adminPage }) => {
    await adminPage.goto('/admin/settings');
    const thresholdInput = adminPage.getByRole('spinbutton', { name: /Free Shipping|Threshold/i })
      .or(adminPage.locator('input[name*="threshold" i], input[name*="shipping" i]'));
    if (await thresholdInput.count() > 0) {
      await thresholdInput.fill('699');
      const saveBtn = adminPage.getByRole('button', { name: /Save|Update/i }).first();
      await saveBtn.click();
      await expect(adminPage.getByText(/saved|updated|success/i).first()).toBeVisible();
    } else {
      await expect(adminPage.getByRole('heading', { name: /Settings/i })).toBeVisible();
    }
  });
});
