import { test as base, expect } from '@playwright/test';
import { seed } from './seed-data.js';

export const BACKEND_URL = process.env.E2E_BACKEND_URL || 'http://localhost:5050';

export async function loginAs(context, email, password) {
  const res = await context.request.post(`${BACKEND_URL}/api/auth/login`, {
    data: { email, password },
  });
  if (!res.ok()) {
    throw new Error(`loginAs(${email}) failed: ${res.status()} ${await res.text()}`);
  }
  return res.json();
}

export const test = base.extend({
  shopperPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    await loginAs(context, seed.shopper.email, seed.shopper.password);
    const page = await context.newPage();
    await use(page);
    await context.close();
  },

  adminPage: async ({ browser }, use) => {
    const context = await browser.newContext();
    await loginAs(context, seed.admin.email, seed.admin.password);
    const page = await context.newPage();
    await use(page);
    await context.close();
  },
});

export { expect, seed };
