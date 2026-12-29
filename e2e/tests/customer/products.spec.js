import { test, expect } from '../../fixtures/base.js';
import { ProductDetailPage } from '../../pages/ProductDetailPage.js';
import { ShopPage } from '../../pages/ShopPage.js';
import { activeProducts, findProduct } from '../../fixtures/seed-data.js';

const blueWeight = findProduct('blue-pea-serenity-blend');

test.describe('Product detail page', () => {
  test('opens successfully and shows the correct product', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(blueWeight.slug);
    await expect(pdp.title).toHaveText('Blue Pea Serenity Blend');
    await expect(page).toHaveTitle(/Blue Pea Serenity Blend/);
  });

  test('product images load without errors', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(blueWeight.slug);
    const mainImage = page.locator('img[alt="Blue Pea Serenity Blend"]').first();
    await expect(mainImage).toBeVisible();
    await mainImage.evaluate((img) => img.decode().catch(() => {}));
    const naturalWidth = await mainImage.evaluate((img) => img.naturalWidth);
    expect(naturalWidth, 'main product image should have loaded').toBeGreaterThan(0);
  });

  test('selecting a different variant updates the displayed price', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(blueWeight.slug);
    const priceLocator = page.locator('span').filter({ hasText: /^₹/ }).first();
    const priceBefore = await priceLocator.textContent();
    await pdp.variant('200g').click();
    await expect(pdp.variant('200g')).toHaveAttribute('aria-checked', 'true');
    await expect(priceLocator).not.toHaveText(priceBefore);
  });

  test('out-of-stock variant disables Add to Cart and Buy Now', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(findProduct('hibiscus-bloom-tea').slug);
    await expect(page.getByText('Out of Stock', { exact: true })).toBeVisible();
    await expect(pdp.addToCartBtn).toBeDisabled();
    await expect(pdp.buyNowBtn).toBeDisabled();
  });

  test('Add to Cart adds the item and shows a confirmation toast', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(blueWeight.slug);
    await pdp.addToCartBtn.click();
    await expect(page.getByText('Added to cart')).toBeVisible();
    await expect(pdp.navbar.cartTrigger).toHaveAttribute('aria-label', /1 item/);
  });

  test('Buy Now adds item and navigates to checkout for an authenticated user', async ({ shopperPage }) => {
    const pdp = new ProductDetailPage(shopperPage);
    await pdp.goto(blueWeight.slug);
    await pdp.buyNowBtn.click();
    await expect(shopperPage).toHaveURL(/\/checkout$/);
  });

  test('FINDING: Buy Now for a guest redirects to login instead of checkout (no cart state persisted through auth)', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(blueWeight.slug);
    await pdp.buyNowBtn.click();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('a 404/unknown product slug shows a not-found message', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto('this-product-does-not-exist');
    await expect(page.getByText('Product not found')).toBeVisible();
  });

  test('draft products are not publicly reachable by slug', async ({ page }) => {
    const pdp = new ProductDetailPage(page);
    await pdp.goto(findProduct('draft-unreleased-tonic').slug);
    await expect(page.getByText('Product not found')).toBeVisible();
  });
});

test.describe('Wishlist', () => {
  test('toggling the wishlist heart on a product card updates its state', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    const card = shop.productCardByName(blueWeight.name);
    const heartBtn = card.getByRole('button', { name: `Add ${blueWeight.name} to wishlist` });
    await heartBtn.click();
    await expect(page.getByText('Added to wishlist')).toBeVisible();
    await expect(card.getByRole('button', { name: `Remove ${blueWeight.name} from wishlist` })).toBeVisible();
  });
});

test.describe('Shop listing', () => {
  test('shop page lists active products and excludes drafts', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await expect(shop.productCards).toHaveCount(activeProducts.length);
    await expect(page.getByText('Draft Unreleased Tonic')).toHaveCount(0);
  });

  test('category filter pill narrows results to that category', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto();
    await expect(shop.productCards.first()).toBeVisible();

    const expected = activeProducts.filter((p) => p.categories.includes('herbal-teas')).length;

    await shop.openFiltersPanel();

    await Promise.all([
      page.waitForResponse((r) => r.url().includes('/api/products') && r.status() === 200),
      shop.categoryPill('Herbal Teas').click(),
    ]);
    await expect(page).toHaveURL(/category=herbal-teas/);
    await expect(shop.productCards).toHaveCount(expected);
  });

  test('a keyword search with no matches shows the empty state', async ({ page }) => {
    const shop = new ShopPage(page);
    await shop.goto('?keyword=zzzznomatchproduct');
    await expect(shop.emptyStateHeading).toBeVisible();
  });

  test('sidebar counts each product once and hides empty categories', async ({ page }) => {
    let total = 0;
    await page.route('**/api/categories', async (route) => {
      const res = await route.fetch();
      const json = await res.json();
      json[0].productCount = 0;
      await route.fulfill({ response: res, json });
    });
    await page.route('**/api/products?*', async (route) => {
      const res = await route.fetch();
      const json = await res.json();
      total = json.total;
      json.products.forEach((p) => p.categories.push('herbal-teas', 'powders'));
      await route.fulfill({ response: res, json });
    });

    const shop = new ShopPage(page);
    await shop.goto();
    const sidebar = page.locator('.shop-sidebar');
    await expect(sidebar.getByRole('button', { name: /Wellness Powders/ })).toBeVisible();
    await expect(sidebar.getByRole('button', { name: /Herbal Teas/ })).toHaveCount(0);
    await expect(sidebar.getByRole('button', { name: /All Products/ }).locator('.cat-count')).toHaveText(String(total));
  });
});
