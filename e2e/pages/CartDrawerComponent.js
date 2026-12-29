export class CartDrawerComponent {
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Your Cart' });
    this.checkoutBtn = page.getByRole('button', { name: 'Proceed to Checkout →' });
    this.continueShoppingBtn = page.getByRole('button', { name: 'Continue Shopping' });
  }
}
