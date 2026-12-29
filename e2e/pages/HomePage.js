import { NavbarComponent } from './NavbarComponent.js';

export class HomePage {
  constructor(page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
    this.heroSection = page.getByRole('region', { name: 'Hero banner' });
    this.categoriesSection = page.getByTestId('categories-section');
    this.featuredProductsSection = page.getByTestId('featured-products-section');
    this.testimonialsSection = page.getByTestId('testimonials-section');
    this.footer = page.getByRole('contentinfo');
    this.newsletterEmail = page.getByTestId('newsletter-email');
    this.newsletterSubmit = page.getByTestId('newsletter-submit');
    this.productCards = page.locator('.product-card');
    this.categoryCards = page.locator('.cat-card');
  }

  async goto() {
    await this.page.goto('/');
  }
}
