import { NavbarComponent } from './NavbarComponent.js';

export class CartPage {
  constructor(page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
    this.emptyHeading = page.getByRole('heading', { name: 'Your basket is empty' });
    this.checkoutLink = page.getByRole('link', { name: 'SECURE CHECKOUT' });
    this.couponInput = page.getByPlaceholder('Coupon code');
    this.couponApplyBtn = page.getByRole('button', { name: 'Apply' });
    this.cartItems = page.locator('.cart-item');
  }

  async goto() {
    await this.page.goto('/cart');
  }

  cartItemByName(name) {
    return this.page.locator('.cart-item', { hasText: name });
  }

  itemIncrementBtn(name) {
    return this.cartItemByName(name).getByRole('button', { name: `Increase ${name} quantity` });
  }

  itemDecrementBtn(name) {
    return this.cartItemByName(name).getByRole('button', { name: `Decrease ${name} quantity` });
  }

  itemRemoveBtn(name) {
    return this.cartItemByName(name).getByRole('button', { name: `Remove ${name} from cart` });
  }
}
