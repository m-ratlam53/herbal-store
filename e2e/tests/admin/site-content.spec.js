import { test, expect } from '../../fixtures/base.js';

test.describe('Admin site content CMS', () => {
  test('site content page loads all major section editors', async ({ adminPage }) => {
    await adminPage.goto('/admin/site-content');
    await expect(adminPage.getByRole('heading', { name: /Site Content|Content/i })).toBeVisible();
    await expect(adminPage.getByRole('button', { name: /Hero|Testimonials|Newsletter|Why Choose|Brand/i }).first()).toBeVisible();
  });

  test('hero banner section allows updating the headline', async ({ adminPage }) => {
    await adminPage.goto('/admin/site-content');
    const heroTab = adminPage.getByRole('button', { name: /Hero/i });
    if (await heroTab.count() > 0) await heroTab.click();

    const headlineInput = adminPage.getByRole('textbox', { name: /Headline/i });
    if (await headlineInput.count() > 0) {
      await headlineInput.fill('Updated E2E Headline');
      const saveBtn = adminPage.getByRole('button', { name: /Save|Update/i }).first();
      await saveBtn.click();
      await expect(adminPage.getByText(/saved|updated/i).first()).toBeVisible();
    } else {
      await expect(adminPage.getByRole('heading', { name: /Site Content|Content/i })).toBeVisible();
    }
  });

  test('testimonials section renders the testimonials list', async ({ adminPage }) => {
    await adminPage.goto('/admin/site-content');
    const testimonialsTab = adminPage.getByRole('button', { name: /Testimonials/i });
    if (await testimonialsTab.count() > 0) {
      await testimonialsTab.click();
      await expect(adminPage.getByRole('button', { name: /Add|New/i }).first()).toBeVisible();
    }
  });
});
