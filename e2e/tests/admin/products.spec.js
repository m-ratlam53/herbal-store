import { test, expect } from '../../fixtures/base.js';
import { BACKEND_URL } from '../../fixtures/base.js';
import { seed } from '../../fixtures/seed-data.js';

async function createProductViaApi(context, overrides = {}) {
  const res = await context.request.post(`${BACKEND_URL}/api/products`, {
    data: {
      name: `E2E Test Product ${Date.now()}`,
      description: 'Created by the E2E test suite for admin UI validation.',
      categories: ['herbal-teas'],
      price: 399,
      mrp: 499,
      stock: 20,
      status: 'draft',
      ...overrides,
    },
  });
  if (!res.ok()) throw new Error(`Create product via API failed: ${res.status()}`);
  return res.json();
}

test.describe('Admin products', () => {
  test('products page loads with the "Botanical Collection" heading and lists seeded products', async ({ adminPage }) => {
    await adminPage.goto('/admin/products');
    await expect(adminPage.getByRole('heading', { name: 'Botanical Collection' })).toBeVisible();
    await expect(adminPage.getByText('Blue Pea Serenity Blend')).toBeVisible({ timeout: 12000 });
  });

  test('draft products are visible in the admin product table (status:all)', async ({ adminPage }) => {
    await adminPage.goto('/admin/products');
    await expect(adminPage.getByText('Draft Unreleased Tonic')).toBeVisible({ timeout: 12000 });
  });

  test('Add Product button opens the product form modal', async ({ adminPage }) => {
    await adminPage.goto('/admin/products');
    await adminPage.getByRole('button', { name: '+ Add Product' }).click();
    await expect(adminPage.getByRole('dialog')).toBeVisible();
    await expect(adminPage.getByRole('dialog').getByText('Add New Product')).toBeVisible();
  });

  test('an admin can edit a product via the API', async ({ adminPage }) => {
    const product = await createProductViaApi(adminPage.context());
    const updatedName = `Updated Name E2E ${product._id}`;
    const res = await adminPage.context().request.put(
      `${BACKEND_URL}/api/products/${product._id}`,
      { data: { name: updatedName, description: product.description, categories: product.categories, price: product.price, mrp: product.mrp, stock: product.stock } }
    );
    expect(res.status()).toBe(200);
    expect((await res.json()).name).toBe(updatedName);
    await adminPage.context().request.delete(`${BACKEND_URL}/api/products/${product._id}`);
  });

  test('admin can add size variants to a product via the UI, and price/stock auto-sync', async ({ adminPage }) => {
    const product = await createProductViaApi(adminPage.context(), {
      name: 'Variant UI Test Product',
      images: [{ url: 'https://picsum.photos/seed/varianttest/400/400' }],
    });
    await adminPage.goto('/admin/products');
    await expect(adminPage.getByText('Variant UI Test Product')).toBeVisible({ timeout: 12000 });

    const productRow = adminPage.locator('tr', { hasText: 'Variant UI Test Product' });
    await productRow.locator('button', { hasText: 'Edit' }).click();
    const dialog = adminPage.getByRole('dialog');
    await expect(dialog).toBeVisible();

    await dialog.getByRole('button', { name: '+ 20g' }).click();
    await dialog.getByRole('button', { name: '+ 50g' }).click();
    await dialog.getByTestId('variant-price-0').fill('99');
    await dialog.getByTestId('variant-stock-0').fill('25');
    await dialog.getByTestId('variant-price-1').fill('179');
    await dialog.getByTestId('variant-stock-1').fill('15');

    await expect(dialog.locator('input[name="price"]')).toHaveValue('99');
    await expect(dialog.locator('input[name="stock"]')).toHaveValue('40');

    await dialog.getByRole('button', { name: 'Update Product' }).click();
    await expect(dialog).toBeHidden({ timeout: 10000 });

    const res = await adminPage.context().request.get(`${BACKEND_URL}/api/products?status=all&limit=100`);
    const { products } = await res.json();
    const updated = products.find((p) => p._id === product._id);
    expect(updated.variants).toHaveLength(2);
    expect(updated.price).toBe(99);
    expect(updated.stock).toBe(40);

    await adminPage.context().request.delete(`${BACKEND_URL}/api/products/${product._id}`);
  });

  test('admin can delete a product — DELETE API returns 200, product no longer accessible', async ({ adminPage }) => {
    const product = await createProductViaApi(adminPage.context(), { name: 'Delete Me E2E Test' });
    const deleteRes = await adminPage.context().request.delete(`${BACKEND_URL}/api/products/${product._id}`);
    expect(deleteRes.status()).toBe(200);
    const verifyRes = await adminPage.context().request.get(`${BACKEND_URL}/api/products/${product.slug}`);
    expect(verifyRes.status()).toBe(404);
  });

  test('admin can delete a product via the UI (Edit button → delete flow)', async ({ adminPage }) => {
    const product = await createProductViaApi(adminPage.context(), { name: 'UI Delete Me E2E Test' });
    await adminPage.goto('/admin/products');
    await expect(adminPage.getByText('UI Delete Me E2E Test')).toBeVisible({ timeout: 12000 });

    adminPage.on('dialog', (d) => d.accept());

    const productRow = adminPage.locator('tr', { hasText: 'UI Delete Me E2E Test' });
    await productRow.locator('button', { hasText: '🗑' }).click();

    await expect(adminPage.getByText('UI Delete Me E2E Test')).toHaveCount(0, { timeout: 10000 });
  });
});
