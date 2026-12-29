import { test, expect } from '../../fixtures/base.js';
import { ContactPage } from '../../pages/ContactPage.js';
import { randomContactMessage } from '../../fixtures/test-data-factory.js';

test.describe('Contact form', () => {
  test('a valid submission shows a success confirmation', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();
    await contact.submitForm(randomContactMessage());
    await expect(page.getByText('Message received')).toBeVisible();
  });

  test('submitting with required fields empty is blocked by native validation (no message shown)', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();
    await contact.submit.click();
    const nameIsInvalid = await contact.name.evaluate((el) => !el.validity.valid);
    expect(nameIsInvalid).toBe(true);
    await expect(page.getByText('Message received')).toHaveCount(0);
  });

  test('the form resets after a successful submission', async ({ page }) => {
    const contact = new ContactPage(page);
    await contact.goto();
    await contact.submitForm(randomContactMessage());
    await expect(page.getByText('Message received')).toBeVisible();
    await expect(contact.name).toHaveValue('');
    await expect(contact.message).toHaveValue('');
  });
});
