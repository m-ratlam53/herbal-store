export class BlogPostPage {
  constructor(page) {
    this.page = page;
    this.title = page.locator('article h1');
  }

  async goto(slug) {
    await this.page.goto(`/blog/${slug}`);
  }
}
