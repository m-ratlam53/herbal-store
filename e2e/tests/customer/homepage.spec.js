import { test, expect } from '../../fixtures/base.js';
import { HomePage } from '../../pages/HomePage.js';

test.describe('Homepage', () => {
  test('loads successfully with the correct title', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(page).toHaveTitle(/HerbStore/);
  });

  test('hero section is visible with primary CTA', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.heroSection).toBeVisible();
    await expect(home.heroSection.getByRole('link', { name: /Shop|Explore/i }).first()).toBeVisible();
  });

  test('categories section is visible with at least one category', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.categoriesSection).toBeVisible();
    await expect(home.categoryCards.first()).toBeVisible();
    expect(await home.categoryCards.count()).toBeGreaterThan(0);
  });

  test('featured products section is visible with product cards', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.featuredProductsSection).toBeVisible();
    await expect(home.productCards.first()).toBeVisible();
    expect(await home.productCards.count()).toBeGreaterThan(0);
  });

  test('testimonials section is hidden when none are published', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.productCards.first()).toBeVisible();
    await expect(home.testimonialsSection).toHaveCount(0);
  });

  test('footer is visible with legal links', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.footer.scrollIntoViewIfNeeded();
    await expect(home.footer).toBeVisible();
    await expect(home.footer.getByRole('link', { name: 'Privacy Policy' })).toBeVisible();
    await expect(home.footer.getByRole('link', { name: 'Terms of Service' })).toBeVisible();
  });

  test('product card images have non-empty src attributes (lazy-loaded, not broken)', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.productCards.first()).toBeVisible();
    const images = home.featuredProductsSection.locator('img.product-image');
    const count = await images.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      const src = await images.nth(i).getAttribute('src');
      expect(src, `product card image ${i} should have a src`).toBeTruthy();
      expect(src.startsWith('http'), `image ${i} src should be a URL`).toBe(true);
    }
  });

  test('has no uncaught console errors on load', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    const home = new HomePage(page);
    await home.goto();
    await page.waitForLoadState('networkidle');
    expect(errors, `Unexpected console errors: ${errors.join('; ')}`).toEqual([]);
  });
});
