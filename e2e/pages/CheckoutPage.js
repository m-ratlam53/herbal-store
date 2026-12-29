export class CheckoutPage {
  constructor(page) {
    this.page = page;
    this.fullName = page.locator('input[name="fullName"]');
    this.email = page.locator('input[name="email"]');
    this.phone = page.locator('input[name="phone"]');
    this.line1 = page.locator('input[name="line1"]');
    this.line2 = page.locator('input[name="line2"]');
    this.city = page.locator('input[name="city"]');
    this.state = page.locator('select[name="state"]');
    this.pincode = page.locator('input[name="pincode"]');
    this.standardDelivery = page.getByLabel('Standard Shipping');
    this.expressDelivery = page.getByLabel('Express Delivery');
    this.paymentMethod = (label) => this.page.getByRole('radio', { name: label, exact: true });
    this.placeOrderBtn = page.getByRole('button', { name: /place order/i });
    this.couponInput = page.getByPlaceholder('Coupon code');
    this.couponApplyBtn = page.getByRole('button', { name: 'Apply' });
  }

  async goto() {
    await this.page.goto('/checkout');
  }

  async fillShipping(address) {
    await this.fullName.fill(address.fullName);
    if (address.email) await this.email.fill(address.email);
    await this.phone.fill(address.phone);
    await this.line1.fill(address.line1);
    if (address.line2) await this.line2.fill(address.line2);
    await this.city.fill(address.city);
    await this.state.selectOption({ label: address.state });
    await this.pincode.fill(address.pincode);
  }
}
