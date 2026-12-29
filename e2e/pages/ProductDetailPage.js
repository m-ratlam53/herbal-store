import { NavbarComponent } from './NavbarComponent.js';

export class ProductDetailPage {
  constructor(page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
    this.title = page.locator('h1');
    this.variantOptions = page.getByRole('radio');
    this.addToCartBtn = page.getByTestId('add-to-cart-primary');
    this.buyNowBtn = page.getByRole('button', { name: 'Buy Now' });
    this.priceBlock = page.locator('.product-card, h1').first();
    this.galleryImages = page.locator('img');
    this.stickyAddToCart = page.getByRole('complementary', { name: 'Quick add to cart' }).getByRole('button', { name: 'ADD TO CART' });
  }

  async goto(slug) {
    await this.page.goto(`/product/${slug}`);
  }

  variant(weight) {
    return this.page.getByRole('radiogroup', { name: 'Select variant' }).getByRole('radio', { name: weight });
  }

  qtyDisplay() {
    return this.page.locator('input[type="number"], [aria-label*="uantity" i]').first();
  }
}
