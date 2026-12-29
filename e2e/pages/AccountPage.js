import { NavbarComponent } from './NavbarComponent.js';

export class AccountPage {
  constructor(page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
    this.ordersTabBtn = page.getByRole('button', { name: 'My Orders' });
    this.addressesTabBtn = page.getByRole('button', { name: 'Addresses' });
    this.logoutBtn = page.getByRole('button', { name: 'Log out' });
    this.addAddressBtn = page.getByRole('button', { name: /Add Address|Add Your First Address/ });
    this.noOrdersText = page.getByText('No orders yet.');
  }

  async goto() {
    await this.page.goto('/account');
  }
}
