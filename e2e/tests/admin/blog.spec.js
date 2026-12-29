import { test, expect } from '../../fixtures/base.js';
import { BACKEND_URL } from '../../fixtures/base.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('Admin blog', () => {
  test('blog management page ("Journal Posts") loads and shows published posts', async ({ adminPage }) => {
    await adminPage.goto('/admin/blog');
    await expect(adminPage.getByRole('heading', { name: 'Journal Posts' })).toBeVisible();
    await expect(adminPage.getByText(seed.blog.title)).toBeVisible({ timeout: 12000 });
  });

  test('AdminBlog page has full CRUD controls — New Post button and per-row Delete', async ({ adminPage }) => {
    const vp = adminPage.viewportSize();
    test.skip(!!vp && vp.width < 768, 'Admin CRUD controls not visible at mobile viewport width');
    await adminPage.goto('/admin/blog');
    await expect(adminPage.getByRole('button', { name: /New Post/i })).toBeVisible();
    await expect(adminPage.getByText(seed.blog.title)).toBeVisible({ timeout: 12000 });
    await expect(adminPage.getByRole('button', { name: /Delete/i }).first()).toBeVisible();
  });

  test('admin can create a blog post via the API', async ({ adminPage }) => {
    const res = await adminPage.context().request.post(`${BACKEND_URL}/api/blog`, {
      data: {
        title: `Admin API Blog Post ${Date.now()}`,
        content: '<p>Test content from the E2E admin test. Long enough to pass zod validation. Extra padding here.</p>',
        author: 'E2E Admin',
        published: false,
      },
    });
    expect(res.status()).toBe(201);
    const post = await res.json();
    expect(post.slug).toBeDefined();
  });

  test('admin can delete a blog post via the API', async ({ adminPage }) => {
    const createRes = await adminPage.context().request.post(`${BACKEND_URL}/api/blog`, {
      data: { title: `Delete Me Blog ${Date.now()}`, content: '<p>Will be deleted — content long enough to pass validation here.</p>', author: 'E2E Bot' },
    });
    const post = await createRes.json();
    const deleteRes = await adminPage.context().request.delete(`${BACKEND_URL}/api/blog/${post._id}`);
    expect(deleteRes.status()).toBe(200);
    const verifyRes = await adminPage.context().request.get(`${BACKEND_URL}/api/blog/${post.slug}`);
    expect(verifyRes.status()).toBe(404);
  });
});
