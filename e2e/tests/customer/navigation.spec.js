import { test, expect } from '../../fixtures/base.js';
import { HomePage } from '../../pages/HomePage.js';

test.describe('Navigation', () => {
  test('navbar links navigate to the correct pages', async ({ page, viewport }) => {
    test.skip(!!viewport && viewport.width < 768, 'Desktop navbar hidden on mobile viewport');
    const home = new HomePage(page);
    await home.goto();

    await home.navbar.aboutLink.click();
    await expect(page).toHaveURL(/\/about$/);

    await home.navbar.blogLink.click();
    await expect(page).toHaveURL(/\/blog$/);

    await home.navbar.contactLink.click();
    await expect(page).toHaveURL(/\/contact$/);
  });

  test('mega menu opens on Shop hover and lists categories', async ({ page, viewport }) => {
    test.skip(!!viewport && viewport.width < 768, 'Hover interaction not available on mobile viewport');
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.openMegaMenu();
    await expect(home.navbar.megaMenu).toBeVisible();
    await expect(home.navbar.megaMenu.getByText('BY CATEGORY')).toBeVisible();
    await expect(home.navbar.megaMenu.getByRole('link', { name: 'Herbal Teas' })).toBeVisible();
  });

  test('mega menu category link navigates to filtered shop page', async ({ page, viewport }) => {
    test.skip(!!viewport && viewport.width < 768, 'Hover interaction not available on mobile viewport');
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.openMegaMenu();
    await home.navbar.megaMenu.getByRole('link', { name: 'Herbal Teas' }).click();
    await expect(page).toHaveURL(/\/shop\?category=herbal-teas/);
  });

  test('search overlay opens, accepts a term, and navigates to filtered shop results', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.search('Ashwagandha');
    await expect(page).toHaveURL(/\/shop\?keyword=Ashwagandha/);
  });

  test('search overlay shows popular searches as quick links', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.searchTrigger.click();
    await expect(home.navbar.searchOverlay).toBeVisible();
    await expect(page.getByText('Popular Searches')).toBeVisible();
  });

  test('cart trigger opens the cart drawer', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.openCartDrawer();
    await expect(page.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
  });

  test('account link routes to login when logged out', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.accountLink.click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('mobile menu opens and provides the same primary links', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.openMobileMenu();
    await expect(home.navbar.mobileMenuPanel.getByRole('button', { name: 'SHOP' })).toBeVisible();
    await expect(home.navbar.mobileMenuPanel.getByRole('link', { name: 'ABOUT' })).toBeVisible();
    await expect(home.navbar.mobileMenuPanel.getByRole('link', { name: 'BLOG' })).toBeVisible();
    await expect(home.navbar.mobileMenuPanel.getByRole('link', { name: 'CONTACT' })).toBeVisible();
  });

  test('mobile menu "VIEW CART" opens the cart drawer', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const home = new HomePage(page);
    await home.goto();
    await home.navbar.openMobileMenu();
    await home.navbar.mobileMenuPanel.getByRole('button', { name: 'VIEW CART' }).click();
    await expect(page.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
  });
});
