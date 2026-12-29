import { test, expect } from '../../fixtures/base.js';
import { BACKEND_URL } from '../../fixtures/base.js';
import { randomContactMessage } from '../../fixtures/test-data-factory.js';

test.describe('Admin contact inbox', () => {
  test('contact messages page loads the inbox', async ({ adminPage }) => {
    await adminPage.goto('/admin/contact-messages');
    await expect(adminPage.getByRole('heading', { name: /Messages|Contact/i })).toBeVisible();
  });

  test('a submitted contact form appears in the admin inbox', async ({ adminPage }) => {
    const msg = randomContactMessage({ subject: 'E2E Unique Subject ' + Date.now() });
    await adminPage.context().request.post(`${BACKEND_URL}/api/contact`, { data: msg });

    await adminPage.goto('/admin/contact-messages');
    await expect(adminPage.getByText(msg.subject)).toBeVisible({ timeout: 12000 });
  });

  test('admin can mark a message as read', async ({ adminPage }) => {
    const msg = randomContactMessage();
    const createRes = await adminPage.context().request.post(`${BACKEND_URL}/api/contact`, { data: msg });
    const contact = await createRes.json();

    if (contact?._id) {
      const markRes = await adminPage.context().request.put(
        `${BACKEND_URL}/api/contact/${contact._id}/read`, {}
      );
      expect(markRes.status()).toBe(200);
    }
  });
});
