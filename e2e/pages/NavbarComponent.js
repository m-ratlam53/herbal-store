export class NavbarComponent {
  constructor(page) {
    this.page = page;
    this.shopMenuTrigger = page.locator('header[class*="site-navbar"] a[href="/shop"]');
    this.aboutLink = page.getByRole('link', { name: 'ABOUT', exact: true });
    this.blogLink = page.getByRole('link', { name: 'BLOG', exact: true });
    this.contactLink = page.getByRole('link', { name: 'CONTACT', exact: true });
    this.megaMenu = page.getByRole('region', { name: 'Shop categories' });
    this.searchTrigger = page.getByTestId('nav-search-trigger');
    this.searchOverlay = page.getByRole('dialog', { name: 'Search' });
    this.searchInput = page.locator('#site-search');
    this.searchSubmit = page.getByRole('button', { name: 'Submit search' });
    this.accountLink = page.getByTestId('nav-account-link');
    this.cartTrigger = page.getByTestId('nav-cart-trigger');
    this.mobileMenuToggle = page.getByRole('button', { name: 'Menu' });
    this.mobileMenuPanel = page.getByRole('dialog', { name: 'Navigation menu' });
  }

  async openMegaMenu() {
    await this.shopMenuTrigger.hover();
    await this.megaMenu.waitFor({ state: 'visible' });
  }

  async search(term) {
    await this.searchTrigger.click();
    await this.searchInput.fill(term);
    await this.searchInput.press('Enter');
  }

  async openCartDrawer() {
    await this.cartTrigger.click();
  }

  async openMobileMenu() {
    await this.mobileMenuToggle.click();
    await this.mobileMenuPanel.waitFor({ state: 'visible' });
  }
}
