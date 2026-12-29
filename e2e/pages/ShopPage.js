import { NavbarComponent } from './NavbarComponent.js';

export class ShopPage {
  constructor(page) {
    this.page = page;
    this.navbar = new NavbarComponent(page);
    this.sortSelect = page.locator('#shop-sort');
    this.productCards = page.locator('.product-card');
    this.categoryFilterGroup = page.getByRole('complementary', { name: 'Product filters' });
    this.filtersToggle = page.getByRole('button', { name: 'Filters', exact: true });
    this.filtersDialog = page.getByRole('dialog', { name: 'Filters', exact: true });
    this.emptyStateHeading = page.getByRole('heading', { name: /No results for|No products in this category/ });
  }

  async goto(query = '') {
    await this.page.goto(`/shop${query}`);
  }

  async openFiltersPanel() {
    if (await this.filtersToggle.isVisible().catch(() => false)) {
      await this.filtersToggle.click();
      await this.filtersDialog.waitFor({ state: 'visible' });
    }
  }

  categoryPill(label) {
    return this.categoryFilterGroup.getByRole('button', { name: label })
      .or(this.filtersDialog.getByRole('button', { name: label }));
  }

  productCardByName(name) {
    return this.page.locator('.product-card', { hasText: name });
  }
}
