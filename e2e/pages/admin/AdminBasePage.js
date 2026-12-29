
export class AdminBasePage {
  constructor(page) {
    this.page = page;
    this.sidebar = page.locator('.admin-sidebar');
    this.logoutBtn = page.getByRole('button', { name: 'Logout' });
    this.sidebarLinks = page.locator('.admin-sidebar a');
  }

  sidebarLink(label) {
    return this.sidebar.getByRole('link', { name: label });
  }

  async goto(path) {
    await this.page.goto(path);
  }

  async logout() {
    await this.logoutBtn.click();
    await this.page.waitForURL(/\/login$/);
  }
}
