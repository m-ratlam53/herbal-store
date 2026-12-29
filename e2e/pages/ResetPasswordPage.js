export class ResetPasswordPage {
  constructor(page) {
    this.page = page;
    this.newPassword = page.getByTestId('reset-password-new');
    this.confirmPassword = page.getByTestId('reset-password-confirm');
    this.submit = page.getByTestId('reset-password-submit');
  }

  async goto(token) {
    await this.page.goto(`/reset-password/${token}`);
  }

  async resetPassword(password) {
    await this.newPassword.fill(password);
    await this.confirmPassword.fill(password);
    await this.submit.click();
  }
}
