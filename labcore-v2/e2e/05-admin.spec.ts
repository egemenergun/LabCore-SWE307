import { expect, test, type Page } from '@playwright/test';
import { dialog, login, logout, nav, resetData, rowOf, toast } from './helpers';

const NEW_USER = { name: 'Selin Tekin', email: 'selin.tekin@labcore.test', password: 'Selin!2026pw' };

async function loginAs(page: Page, email: string, password: string): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
}

test.describe('Administrator: user management', () => {
  test.beforeAll(() => resetData());

  test('E2E-37 admin sees all users; own row cannot be changed or deactivated', async ({ page }) => {
    await login(page, 'admin');
    await nav(page, 'Users');
    await expect(page.getByRole('heading', { name: 'Users', exact: true })).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(7); // header + 6 seeded accounts
    await expect(rowOf(page, 'Ali Demir').getByText('2309110001')).toBeVisible();
    await expect(rowOf(page, 'Ali Demir').getByLabel('Role of Ali Demir')).toHaveValue('student');
    await expect(rowOf(page, 'Mehmet Kaya').getByLabel('Role of Mehmet Kaya')).toHaveValue('technician');

    const me = rowOf(page, 'System Admin');
    await expect(me.getByText('(you)')).toBeVisible();
    await expect(me.getByLabel('Role of System Admin')).toBeDisabled();
    const deactivate = me.getByRole('button', { name: 'Deactivate' });
    await expect(deactivate).toBeDisabled();
    await expect(deactivate).toHaveAttribute('title', 'You cannot deactivate your own account');
  });

  test('E2E-38 create user: validation, duplicate e-mail, and switching role away from Student', async ({ page }) => {
    await login(page, 'admin');
    await nav(page, 'Users');
    await page.getByRole('button', { name: 'Create user' }).click();
    const dlg = dialog(page, 'Create user');
    await expect(dlg.getByLabel('Student number')).toBeVisible(); // default role is Student
    await dlg.getByRole('button', { name: 'Create user' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Password must be at least 8 characters' })).toBeVisible();
    await expect(dlg.getByRole('alert').first()).toBeVisible();

    await dlg.getByLabel('Full name').fill(NEW_USER.name);
    await dlg.getByLabel('E-mail').fill(NEW_USER.email);
    await dlg.getByLabel('Initial password').fill('short');
    await dlg.getByLabel('Student number').fill('12345');
    await dlg.getByRole('button', { name: 'Create user' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Student number must be 10 digits' })).toBeVisible();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Password must be at least 8 characters' })).toBeVisible();

    // Switching away from Student hides the student-number field and discards its invalid value.
    await dlg.getByLabel('Role').selectOption('technician');
    await expect(dlg.getByLabel('Student number')).toHaveCount(0);
    await expect(dlg.getByRole('alert').filter({ hasText: 'Student number' })).toHaveCount(0);

    await dlg.getByLabel('E-mail').fill('staff@labcore.test');
    await dlg.getByLabel('Initial password').fill(NEW_USER.password);
    await dlg.getByRole('button', { name: 'Create user' }).click();
    await expect(toast(page, 'A user with this e-mail or student number already exists')).toBeVisible();
    await expect(dlg).toBeVisible();

    await dlg.getByLabel('E-mail').fill(NEW_USER.email);
    await dlg.getByRole('button', { name: 'Create user' }).click();
    await expect(toast(page, `${NEW_USER.name} was created as Technician.`)).toBeVisible();
    await expect(dlg).toBeHidden();
    const row = rowOf(page, NEW_USER.name);
    await expect(row.getByText(NEW_USER.email)).toBeVisible();
    await expect(row.getByLabel(`Role of ${NEW_USER.name}`)).toHaveValue('technician');
    await expect(row.getByText('Active', { exact: true })).toBeVisible();
    await expect(row.getByText('—', { exact: true })).toBeVisible(); // no student number
    await expect(page.getByRole('row')).toHaveCount(8);
  });

  test('E2E-39 the new user can sign in; admin changes the role and the navigation follows', async ({ page }) => {
    await loginAs(page, NEW_USER.email, NEW_USER.password);
    await expect(page.getByRole('heading', { name: 'Welcome back, Selin' })).toBeVisible();
    const main = page.getByRole('navigation', { name: 'Main' });
    await expect(main.getByRole('link')).toHaveText(['Dashboard', 'Equipment', 'Fault tickets']);
    await logout(page);

    await login(page, 'admin');
    await nav(page, 'Users');
    await rowOf(page, NEW_USER.name).getByLabel(`Role of ${NEW_USER.name}`).selectOption({ label: 'Lab Staff' });
    await expect(toast(page, `${NEW_USER.name} is now Lab Staff.`)).toBeVisible();
    await expect(rowOf(page, NEW_USER.name).getByLabel(`Role of ${NEW_USER.name}`)).toHaveValue('staff');
    await logout(page);

    await loginAs(page, NEW_USER.email, NEW_USER.password);
    await expect(page.getByRole('heading', { name: 'Welcome back, Selin' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Reservations desk' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Audit log' })).toBeVisible();
    await expect(main.getByRole('link', { name: 'Users' })).toHaveCount(0);
  });

  test('E2E-40 admin deactivates and reactivates a user; a deactivated user cannot sign in', async ({ page }) => {
    await login(page, 'admin');
    await nav(page, 'Users');
    const row = rowOf(page, NEW_USER.name);
    await row.getByRole('button', { name: 'Deactivate' }).click();
    let dlg = dialog(page, 'Deactivate user?');
    await expect(dlg).toContainText(NEW_USER.name);
    await dlg.getByRole('button', { name: 'Keep as is' }).click();
    await expect(row.getByText('Active', { exact: true })).toBeVisible();

    await row.getByRole('button', { name: 'Deactivate' }).click();
    await dialog(page, 'Deactivate user?').getByRole('button', { name: 'Deactivate' }).click();
    await expect(toast(page, `${NEW_USER.name} deactivated.`)).toBeVisible();
    await expect(row.getByText('Deactivated')).toBeVisible();
    await logout(page);

    await loginAs(page, NEW_USER.email, NEW_USER.password);
    await expect(toast(page, 'Invalid e-mail or password')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);

    await login(page, 'admin');
    await nav(page, 'Users');
    await row.getByRole('button', { name: 'Activate' }).click();
    dlg = dialog(page, 'Activate user?');
    await expect(dlg).toContainText('will be able to sign in again');
    await dlg.getByRole('button', { name: 'Activate' }).click();
    await expect(toast(page, `${NEW_USER.name} activated.`)).toBeVisible();
    await expect(row.getByText('Active', { exact: true })).toBeVisible();
    await logout(page);

    await loginAs(page, NEW_USER.email, NEW_USER.password);
    await expect(page.getByRole('heading', { name: 'Welcome back, Selin' })).toBeVisible();
  });

  test('E2E-41 user changes are written to the audit log; admin keeps staff abilities', async ({ page }) => {
    await login(page, 'admin');
    await nav(page, 'Audit log');
    await page.getByLabel('Entity').selectOption({ label: 'User' });
    await expect(rowOf(page, 'User created')).toBeVisible();
    await expect(rowOf(page, 'User updated').first()).toBeVisible();
    await expect(rowOf(page, 'User created').getByText('System Admin')).toBeVisible();

    await nav(page, 'Equipment');
    await expect(page.getByRole('button', { name: 'Add equipment' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Edit Tektronix TBS1052C Digital Oscilloscope' })).toBeVisible();
    await nav(page, 'Reservations desk');
    await expect(rowOf(page, 'Raspberry Pi 5').getByRole('button', { name: 'Approve' })).toBeVisible();
    await nav(page, 'Fault tickets');
    await expect(rowOf(page, 'Prusa MK4S').getByRole('button', { name: 'Reassign' })).toBeVisible();
  });
});
