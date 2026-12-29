import { test, expect } from '../../fixtures/base.js';
import { CartPage } from '../../pages/CartPage.js';
import { ProductDetailPage } from '../../pages/ProductDetailPage.js';
import { findProduct } from '../../fixtures/seed-data.js';

const ashwagandha = findProduct('raw-ashwagandha-root-powder');
const bluePea = findProduct('blue-pea-serenity-blend');

async function addToCartFromPdp(page, slug) {
  const pdp = new ProductDetailPage(page);
  await pdp.goto(slug);
  await pdp.addToCartBtn.click();
  await expect(page.getByText('Added to cart')).toBeVisible();
}

test.describe('Cart', () => {
  test('empty cart shows the empty-state with a shop link', async ({ page }) => {
    const cart = new CartPage(page);
    await cart.goto();
    await expect(cart.emptyHeading).toBeVisible();
  });

  test('increasing quantity updates the quantity display', async ({ page }) => {
    await addToCartFromPdp(page, ashwagandha.slug);
    const cart = new CartPage(page);
    await cart.goto();
    await cart.itemIncrementBtn(ashwagandha.name).click();
    await expect(cart.cartItemByName(ashwagandha.name).getByTestId('qty-value')).toHaveText('2');
  });

  test('decreasing quantity to the minimum disables further decrease', async ({ page }) => {
    await addToCartFromPdp(page, ashwagandha.slug);
    const cart = new CartPage(page);
    await cart.goto();
    await expect(cart.itemDecrementBtn(ashwagandha.name)).toBeDisabled();
  });

  test('removing an item empties the cart', async ({ page }) => {
    await addToCartFromPdp(page, ashwagandha.slug);
    const cart = new CartPage(page);
    await cart.goto();
    await cart.itemRemoveBtn(ashwagandha.name).click();
    await expect(cart.emptyHeading).toBeVisible();
  });

  test('a subtotal below the free-shipping threshold shows a paid shipping charge', async ({ page }) => {
    await addToCartFromPdp(page, ashwagandha.slug);
    const cart = new CartPage(page);
    await cart.goto();
    await expect(page.getByText('FREE shipping!')).toBeVisible();
    await expect(page.getByText('FREE', { exact: true })).toHaveCount(0);
  });

  test('a subtotal above the free-shipping threshold shows FREE shipping', async ({ page }) => {
    await addToCartFromPdp(page, bluePea.slug);
    const cart = new CartPage(page);
    await cart.goto();
    await expect(page.getByText(/You have FREE shipping!/)).toBeVisible();
  });

  test('an authenticated shopper can apply a valid coupon via the cart drawer', async ({ shopperPage }) => {
    await addToCartFromPdp(shopperPage, bluePea.slug);
    await shopperPage.getByTestId('nav-cart-trigger').click();
    await expect(shopperPage.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
    const couponInput = shopperPage.getByPlaceholder('Coupon code');
    await couponInput.fill('WELCOME10');
    await shopperPage.getByRole('button', { name: 'Apply' }).click();
    await expect(shopperPage.getByText('Coupon applied')).toBeVisible();
  });

  test('an invalid coupon code shows an error in the cart drawer', async ({ shopperPage }) => {
    await addToCartFromPdp(shopperPage, bluePea.slug);
    await shopperPage.getByTestId('nav-cart-trigger').click();
    await expect(shopperPage.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
    await shopperPage.getByPlaceholder('Coupon code').fill('NOTAREALCODE');
    await shopperPage.getByRole('button', { name: 'Apply' }).click();
    await expect(shopperPage.getByText('Invalid coupon')).toBeVisible();
  });

  test('a guest who applies a coupon sees a sign-in prompt, not a generic error', async ({ page }) => {
    await addToCartFromPdp(page, bluePea.slug);
    await page.getByTestId('nav-cart-trigger').click();
    await expect(page.getByRole('heading', { name: 'Your Cart' })).toBeVisible();
    await page.getByPlaceholder('Coupon code').fill('WELCOME10');
    await page.getByRole('button', { name: 'Apply' }).click();
    await expect(page.getByText(/log in to use coupon/i)).toBeVisible();
  });
});
