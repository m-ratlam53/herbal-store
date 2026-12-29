import { test, expect } from '../../fixtures/base.js';
import { HomePage } from '../../pages/HomePage.js';
import { ShopPage } from '../../pages/ShopPage.js';

const VIEWPORTS = {
  desktop: { width: 1440, height: 900 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
};

test.describe('Responsive — Desktop', () => {
  test.use({ viewport: VIEWPORTS.desktop });

  test('desktop nav is visible, mobile menu toggle is hidden', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.navbar.shopMenuTrigger).toBeVisible();
    await expect(home.navbar.mobileMenuToggle).toBeHidden();
  });

  test('shop grid uses a multi-column layout', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await expect(shop.productCards.first()).toBeVisible();
    const box = await shop.productCards.first().boundingBox();
    expect(box.width).toBeLessThan(VIEWPORTS.desktop.width / 2);
  });
});

test.describe('Responsive — Tablet', () => {
  test.use({ viewport: VIEWPORTS.tablet });

  test('homepage renders without horizontal overflow', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(VIEWPORTS.tablet.width + 1);
  });

  test('mobile menu toggle is visible at tablet width', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.navbar.mobileMenuToggle).toBeVisible();
  });
});

test.describe('Responsive — Mobile', () => {
  test.use({ viewport: VIEWPORTS.mobile });

  test('homepage renders without horizontal overflow', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(VIEWPORTS.mobile.width + 1);
  });

  test('desktop nav is hidden and the mobile menu drives navigation', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await expect(home.navbar.shopMenuTrigger).toBeHidden();
    await expect(home.navbar.mobileMenuToggle).toBeVisible();
  });

  test('sticky add-to-cart bar appears on the product detail page', async ({ page }) => {
    const { findProduct } = await import('../../fixtures/seed-data.js');
    const product = findProduct('blue-pea-serenity-blend');
    await page.goto(`/product/${product.slug}`);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expect(page.getByRole('complementary', { name: 'Quick add to cart' })).toBeVisible();
  });

  test('product grid collapses to a single/double column', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await expect(shop.productCards.first()).toBeVisible();
    const box = await shop.productCards.first().boundingBox();
    expect(box.width).toBeGreaterThan(VIEWPORTS.mobile.width / 3);
  });
});
