import { test, expect } from '../../fixtures/base.js';
import { HomePage } from '../../pages/HomePage.js';
import { randomEmail } from '../../fixtures/test-data-factory.js';

test.describe('Newsletter subscription', () => {
  test('subscribing with a valid email shows a success confirmation', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.newsletterEmail.scrollIntoViewIfNeeded();
    await home.newsletterEmail.fill(randomEmail());
    await home.newsletterSubmit.click();
    await expect(page.getByText('Welcome to the circle.')).toBeVisible();
  });

  test('the email field clears after a successful subscription', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.newsletterEmail.scrollIntoViewIfNeeded();
    await home.newsletterEmail.fill(randomEmail());
    await home.newsletterSubmit.click();
    await expect(page.getByText('Welcome to the circle.')).toBeVisible();
    await expect(page.getByText("You're in the circle.")).toBeVisible();
    await expect(home.newsletterEmail).toHaveCount(0);
  });

  test('an empty submission is blocked by native required validation', async ({ page }) => {
    const home = new HomePage(page);
    await home.goto();
    await home.newsletterEmail.scrollIntoViewIfNeeded();
    await home.newsletterSubmit.click();
    const isInvalid = await home.newsletterEmail.evaluate((el) => !el.validity.valid);
    expect(isInvalid).toBe(true);
  });

  test('subscribing the same email twice does not error the UI', async ({ page }) => {
    const home = new HomePage(page);
    const email = randomEmail();
    await home.goto();
    await home.newsletterEmail.scrollIntoViewIfNeeded();
    await home.newsletterEmail.fill(email);
    await home.newsletterSubmit.click();
    await expect(page.getByText('Welcome to the circle.')).toBeVisible();

    await home.goto();
    await home.newsletterEmail.scrollIntoViewIfNeeded();
    await home.newsletterEmail.fill(email);
    await home.newsletterSubmit.click();
    await expect(page.getByText('Something went wrong')).toHaveCount(0);
  });
});
