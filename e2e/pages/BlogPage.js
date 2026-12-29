import { NavbarComponent } from './NavbarComponent.js';

export class BlogPage {
  constructor(page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
    this.heading = page.getByRole('heading', { name: 'Journal', level: 1 });
    this.postCards = page.locator('a.card-surface');
  }

  async goto() {
    await this.page.goto('/blog');
  }

  postLink(title) {
    return this.page.getByRole('link', { name: new RegExp(title) });
  }
}
