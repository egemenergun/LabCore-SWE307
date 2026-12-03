import { expect, test } from '@playwright/test';
import { ACCOUNTS, login, logout, nav, resetData, toast, type AccountKey } from './helpers';

const BASE = (process.env.E2E_WEB_URL ?? 'http://localhost:5180').replace(/[.]/g, '\\.');

test.describe('Authentication and role-based access', () => {
  test.beforeAll(() => resetData());

  test('E2E-01 login succeeds for every role and shows the role-specific navigation', async ({ page }) => {
    const expected: Record<AccountKey, string[]> = {
      student: ['Dashboard', 'Equipment', 'My reservations'],
      student2: ['Dashboard', 'Equipment', 'My reservations'],
      staff: ['Dashboard', 'Equipment', 'Reservations desk', 'Fault tickets', 'Audit log'],
      tech: ['Dashboard', 'Equipment', 'Fault tickets'],
      tech2: ['Dashboard', 'Equipment', 'Fault tickets'],
      admin: ['Dashboard', 'Equipment', 'Reservations desk', 'Fault tickets', 'Audit log', 'Users'],
    };
    for (const key of Object.keys(ACCOUNTS) as AccountKey[]) {
      await login(page, key);
      const main = page.getByRole('navigation', { name: 'Main' });
      await expect(main.getByRole('link')).toHaveText(expected[key]);
      await expect(page.getByText(ACCOUNTS[key].email).first()).toBeVisible();
      await logout(page);
    }
  });

  test('E2E-02 login fails with a wrong password and an unknown e-mail (generic message)', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel('E-mail').fill('student@labcore.test');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(toast(page, 'Invalid e-mail or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel('E-mail').fill('nobody@labcore.test');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(toast(page, 'Invalid e-mail or password').first()).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Sign in to LabCore' })).toBeVisible();
  });

  test('E2E-03 login form validates empty and malformed input', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Password is required' })).toBeVisible();
    await page.getByLabel('E-mail').fill('not-an-email');
    await page.getByLabel('Password').fill('x');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('alert')).not.toHaveCount(0);
    await expect(page).toHaveURL(/\/login$/);
  });

  test('E2E-04 demo account buttons fill the form and sign in', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: /Ayşe Yılmaz/ }).click();
    await expect(page.getByLabel('E-mail')).toHaveValue('staff@labcore.test');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { name: 'Welcome back, Ayşe' })).toBeVisible();
  });

  test('E2E-05 logout ends the session and protected pages redirect to login', async ({ page }) => {
    await login(page, 'student');
    await logout(page);
    await page.goto('/equipment');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('heading', { name: 'Sign in to LabCore' })).toBeVisible();
  });

  test('E2E-06 unauthenticated visit is sent to login and returns to the requested page afterwards', async ({ page }) => {
    await page.goto('/equipment');
    await expect(page).toHaveURL(/\/login$/);
    await page.getByLabel('E-mail').fill(ACCOUNTS.student.email);
    await page.getByLabel('Password').fill('LabCore!2026');
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page).toHaveURL(/\/equipment$/);
    await expect(page.getByRole('heading', { name: 'Equipment', exact: true })).toBeVisible();
  });

  test('E2E-07 a student cannot open the desk, users or audit pages (redirected to the dashboard)', async ({ page }) => {
    await login(page, 'student');
    for (const path of ['/reservations', '/users', '/audit', '/tickets']) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${BASE}/$`));
      await expect(page.getByRole('heading', { name: 'Welcome back, Ali' })).toBeVisible();
    }
    const main = page.getByRole('navigation', { name: 'Main' });
    await expect(main.getByRole('link', { name: 'Users' })).toHaveCount(0);
    await expect(main.getByRole('link', { name: 'Audit log' })).toHaveCount(0);
  });

  test('E2E-08 a technician cannot open the desk, users, audit or my-reservations pages', async ({ page }) => {
    await login(page, 'tech');
    for (const path of ['/reservations', '/users', '/audit', '/my-reservations']) {
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${BASE}/$`));
    }
    await nav(page, 'Fault tickets');
    await expect(page.getByRole('heading', { name: 'Fault tickets' })).toBeVisible();
  });

  test('E2E-09 staff cannot open the users page but can open the audit log; admin can open all', async ({ page }) => {
    await login(page, 'staff');
    await page.goto('/users');
    await expect(page).toHaveURL(new RegExp(`${BASE}/$`));
    await page.goto('/my-reservations');
    await expect(page).toHaveURL(new RegExp(`${BASE}/$`));
    await nav(page, 'Audit log');
    await expect(page.getByRole('heading', { name: 'Audit log' })).toBeVisible();
    await logout(page);

    await login(page, 'admin');
    for (const [path, heading] of [
      ['/users', 'Users'],
      ['/audit', 'Audit log'],
      ['/reservations', 'Reservations desk'],
      ['/tickets', 'Fault tickets'],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    }
  });

  test('E2E-10 an unknown route falls back to the dashboard and the session survives a reload', async ({ page }) => {
    await login(page, 'student');
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { name: 'Welcome back, Ali' })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'Welcome back, Ali' })).toBeVisible();
  });
});
