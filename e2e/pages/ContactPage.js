export class ContactPage {
  constructor(page) {
    this.page = page;
    this.name = page.locator('input[name="name"]');
    this.email = page.locator('input[name="email"]');
    this.phone = page.locator('input[name="phone"]');
    this.subject = page.locator('input[name="subject"]');
    this.message = page.locator('textarea[name="message"]');
    this.submit = page.getByRole('button', { name: /Send Message|Sending/ });
  }

  async goto() {
    await this.page.goto('/contact');
  }

  async submitForm(data) {
    await this.name.fill(data.name);
    await this.email.fill(data.email);
    if (data.phone) await this.phone.fill(data.phone);
    await this.subject.fill(data.subject);
    await this.message.fill(data.message);
    await this.submit.click();
  }
}
