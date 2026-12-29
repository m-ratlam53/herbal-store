import { test, expect } from '../../fixtures/base.js';
import { BACKEND_URL } from '../../fixtures/base.js';

test.describe('Admin media library', () => {
  test('media library page loads', async ({ adminPage }) => {
    await adminPage.goto('/admin/media');
    await expect(adminPage.getByRole('heading', { name: /Media/i })).toBeVisible();
  });

  test('FINDING: image upload requires Cloudinary (not available in E2E env) — media page renders, upload input present in DOM', async ({ adminPage }) => {
    await adminPage.goto('/admin/media');
    await expect(adminPage.getByRole('heading', { name: /Media/i })).toBeVisible();
    const fileInput = adminPage.locator('input[type="file"]');
    await expect(fileInput).toBeAttached();
  });
});
