import { test, expect } from '../../fixtures/base.js';
import { LoginPage } from '../../pages/LoginPage.js';
import { RegisterPage } from '../../pages/RegisterPage.js';
import { ForgotPasswordPage } from '../../pages/ForgotPasswordPage.js';
import { ResetPasswordPage } from '../../pages/ResetPasswordPage.js';
import { AccountPage } from '../../pages/AccountPage.js';
import { randomUser } from '../../fixtures/test-data-factory.js';
import { seed } from '../../fixtures/seed-data.js';

test.describe('Registration', () => {
  test('a new user can register and lands on the account page', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    const user = randomUser();
    await registerPage.goto();
    await registerPage.register(user);
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByText('Account created')).toBeVisible();
  });

  test('registering with an already-used email is rejected', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto();
    await registerPage.register({ name: 'Dup User', email: seed.shopper.email, password: 'Whatever123!' });
    await expect(page.getByText('User already exists')).toBeVisible();
    await expect(page).toHaveURL(/\/register$/);
  });
});

test.describe('Login', () => {
  test('an existing user can log in and is redirected to /account', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(seed.shopper.email, seed.shopper.password);
    await expect(page).toHaveURL(/\/account$/);
    await expect(page.getByRole('heading', { name: /Welcome back/ })).toBeVisible();
  });

  test('an admin user logging in is redirected to /admin', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(seed.admin.email, seed.admin.password);
    await expect(page).toHaveURL(/\/admin/);
  });

  test('invalid credentials show an error and keep the user on the login page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login(seed.shopper.email, 'wrong-password');
    await expect(page.getByText('Invalid email or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });

  test('browser-level required validation blocks submission of an empty form', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.submit.click();
    await expect(page).toHaveURL(/\/login$/);
  });
});

test.describe('Logout', () => {
  test('logging out clears the session and protects /account again', async ({ shopperPage }) => {
    const accountPage = new AccountPage(shopperPage);
    await accountPage.goto();
    await expect(shopperPage).toHaveURL(/\/account$/);
    await accountPage.logoutBtn.click();
    await shopperPage.waitForLoadState('networkidle');
    await accountPage.goto();
    await expect(shopperPage).toHaveURL(/\/login$/);
  });
});

test.describe('Password reset request flow', () => {
  test('submitting a registered email shows the "Email Sent" confirmation', async ({ page }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await forgotPasswordPage.goto();
    await forgotPasswordPage.submitEmail(seed.shopper.email);
    await expect(forgotPasswordPage.confirmation).toBeVisible();
  });

  test('submitting an unregistered email still shows success (no account enumeration)', async ({ page }) => {
    const forgotPasswordPage = new ForgotPasswordPage(page);
    await forgotPasswordPage.goto();
    await forgotPasswordPage.submitEmail('definitely-not-registered@example.com');
    await expect(forgotPasswordPage.confirmation).toBeVisible();
  });

  test('an invalid/expired reset token is rejected on submit', async ({ page }) => {
    const resetPasswordPage = new ResetPasswordPage(page);
    await resetPasswordPage.goto('not-a-real-token');
    await resetPasswordPage.resetPassword('NewPassword123!');
    await expect(page.getByText('Invalid or expired reset token')).toBeVisible();
  });

  test('mismatched password confirmation is rejected client-side', async ({ page }) => {
    const resetPasswordPage = new ResetPasswordPage(page);
    await resetPasswordPage.goto('not-a-real-token');
    await resetPasswordPage.newPassword.fill('Password123!');
    await resetPasswordPage.confirmPassword.fill('DifferentPassword456!');
    await resetPasswordPage.submit.click();
    await expect(page.getByText('Passwords do not match')).toBeVisible();
  });
});
