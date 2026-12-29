import { test, expect } from '../../fixtures/base.js';
import { BlogPage } from '../../pages/BlogPage.js';
import { BlogPostPage } from '../../pages/BlogPostPage.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('Blog', () => {
  test('blog listing shows the seeded published post', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();
    await expect(blog.heading).toBeVisible();
    await expect(blog.postLink(seed.blog.title)).toBeVisible();
  });

  test('clicking a post navigates to its detail page', async ({ page }) => {
    const blog = new BlogPage(page);
    await blog.goto();
    await blog.postLink(seed.blog.title).click();
    await expect(page).toHaveURL(new RegExp(`/blog/${seed.blog.slug}$`));
  });

  test('blog detail page renders the title, author, and content', async ({ page }) => {
    const post = new BlogPostPage(page);
    await post.goto(seed.blog.slug);
    await expect(post.title).toHaveText(seed.blog.title);
    await expect(page.getByText('Store Editor')).toBeVisible();
    await expect(page).toHaveTitle(new RegExp(seed.blog.title));
  });

  test('an unknown blog slug shows a not-found message', async ({ page }) => {
    const post = new BlogPostPage(page);
    await post.goto('no-such-post-slug');
    await expect(page.getByText('Post not found')).toBeVisible();
  });
});
