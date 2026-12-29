export class ForgotPasswordPage {
  constructor(page) {
    this.page = page;
    this.email = page.getByTestId('forgot-password-email');
    this.submit = page.getByTestId('forgot-password-submit');
    this.confirmation = page.getByText('Email Sent!');
  }

  async goto() {
    await this.page.goto('/forgot-password');
  }

  async submitEmail(email) {
    await this.email.fill(email);
    await this.submit.click();
  }
}
