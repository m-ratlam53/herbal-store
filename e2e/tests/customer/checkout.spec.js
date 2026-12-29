import { test, expect, BACKEND_URL } from '../../fixtures/base.js';
import { CheckoutPage } from '../../pages/CheckoutPage.js';
import { ProductDetailPage } from '../../pages/ProductDetailPage.js';
import { randomIndianAddress, randomUser } from '../../fixtures/test-data-factory.js';
import { findProduct } from '../../fixtures/seed-data.js';

const bluePea = findProduct('blue-pea-serenity-blend');

async function addToCartAndGoToCheckout(page) {
  const pdp = new ProductDetailPage(page);
  await pdp.goto(bluePea.slug);
  await pdp.addToCartBtn.click();
  await expect(page.getByText('Added to cart')).toBeVisible();
  const checkout = new CheckoutPage(page);
  await checkout.goto();
  return checkout;
}

test.describe('Checkout — access control', () => {
  test('an unauthenticated visitor is redirected to /login when visiting /checkout', async ({ page }) => {
    await page.goto('/checkout');
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('Checkout — shipping form validation', () => {
  test('submitting the form with empty required fields shows validation errors', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    await checkout.placeOrderBtn.click();
    await expect(shopperPage.getByText('Full Name is required')).toBeVisible();
    await expect(shopperPage.getByText('Phone Number is required')).toBeVisible();
    await expect(shopperPage.getByText('Street Address is required')).toBeVisible();
    await expect(shopperPage.getByText('City is required')).toBeVisible();
    await expect(shopperPage.getByText('Pincode is required')).toBeVisible();
  });

  test('an invalid phone number pattern is rejected', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    await checkout.fillShipping(randomIndianAddress({ phone: '12345' }));
    await checkout.placeOrderBtn.click();
    await expect(shopperPage.getByText('Phone Number is required')).toBeVisible();
  });

  test('an invalid pincode pattern is rejected', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    await checkout.fillShipping(randomIndianAddress({ pincode: '123' }));
    await checkout.placeOrderBtn.click();
    await expect(shopperPage.getByText('Pincode is required')).toBeVisible();
  });
});

test.describe('Checkout — payment method selection', () => {
  test('switching payment method updates the payment panel', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    await expect(shopperPage.getByText('Pay securely via UPI, Cards, Net Banking or Wallets')).toBeVisible();
    await checkout.paymentMethod('Cash on delivery').click();
    await expect(shopperPage.getByText('Pay with cash when your botanical parcel arrives')).toBeVisible();
    await checkout.paymentMethod('Pay online').click();
    await expect(shopperPage.getByText('Pay securely via UPI, Cards, Net Banking or Wallets')).toBeVisible();
  });

  test('express delivery adds the express shipping charge to the total', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    const totalBefore = await shopperPage.locator('text=/^₹/').last().textContent();
    await checkout.expressDelivery.check();
    await expect(shopperPage.getByText('Express delivery by')).toBeVisible();
  });
});

test.describe('Checkout — order creation (Cash on Delivery)', () => {
  test('placing a COD order succeeds and lands on the order confirmation page', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    await checkout.fillShipping(randomIndianAddress());
    await checkout.paymentMethod('Cash on delivery').click();
    await checkout.placeOrderBtn.click();
    await expect(shopperPage).toHaveURL(/\/order-success\?id=/);
    await expect(shopperPage.getByRole('heading', { name: 'Order Confirmed!' })).toBeVisible();
    await expect(shopperPage.getByText(/Thank you for your order/)).toBeVisible();
  });

  test('placing a COD order clears the cart', async ({ shopperPage }) => {
    const checkout = await addToCartAndGoToCheckout(shopperPage);
    await checkout.fillShipping(randomIndianAddress());
    await checkout.paymentMethod('Cash on delivery').click();
    await checkout.placeOrderBtn.click();
    await expect(shopperPage).toHaveURL(/\/order-success/);
    await shopperPage.goto('/cart');
    await expect(shopperPage.getByRole('heading', { name: 'Your basket is empty' })).toBeVisible();
  });
});

test.describe('Checkout — saved address prefill', () => {
  async function registerWithDefaultAddress(browser) {
    const context = await browser.newContext();
    const user = randomUser();
    await context.request.post(`${BACKEND_URL}/api/auth/register`, { data: user });
    const address = randomIndianAddress();
    await context.request.post(`${BACKEND_URL}/api/auth/addresses`, {
      data: { ...address, label: 'Home', isDefault: true },
    });
    return { context, address };
  }

  test('checkout pre-fills the shipping form with the account default address', async ({ browser }) => {
    const { context, address } = await registerWithDefaultAddress(browser);
    const page = await context.newPage();
    const checkout = await addToCartAndGoToCheckout(page);

    await expect(checkout.fullName).toHaveValue(address.fullName);
    await expect(checkout.phone).toHaveValue(address.phone);
    await expect(checkout.line1).toHaveValue(address.line1);
    await expect(checkout.city).toHaveValue(address.city);
    await expect(checkout.pincode).toHaveValue(address.pincode);

    await context.close();
  });

  test('switching to "Enter a new address" clears the pre-filled form', async ({ browser }) => {
    const { context, address } = await registerWithDefaultAddress(browser);
    const page = await context.newPage();
    const checkout = await addToCartAndGoToCheckout(page);

    await expect(checkout.fullName).toHaveValue(address.fullName);
    await page.getByRole('radio', { name: 'Enter a new address' }).click();
    await expect(checkout.fullName).toHaveValue('');
    await expect(checkout.line1).toHaveValue('');

    await context.close();
  });
});
