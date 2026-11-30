import { expect, type Locator, type Page } from '@playwright/test';
import { resetDemoData } from './global-setup';

export const PASSWORD = 'LabCore!2026';

export const ACCOUNTS = {
  student: { email: 'student@labcore.test', name: 'Ali Demir', first: 'Ali', roleLabel: 'Student' },
  student2: { email: 'student2@labcore.test', name: 'Zeynep Arslan', first: 'Zeynep', roleLabel: 'Student' },
  staff: { email: 'staff@labcore.test', name: 'Ayşe Yılmaz', first: 'Ayşe', roleLabel: 'Lab Staff' },
  tech: { email: 'tech@labcore.test', name: 'Mehmet Kaya', first: 'Mehmet', roleLabel: 'Technician' },
  tech2: { email: 'tech2@labcore.test', name: 'Can Öztürk', first: 'Can', roleLabel: 'Technician' },
  admin: { email: 'admin@labcore.test', name: 'System Admin', first: 'System', roleLabel: 'Administrator' },
} as const;
export type AccountKey = keyof typeof ACCOUNTS;

/** Reseeds the database (call from `test.beforeAll` of every spec file that mutates data). */
export function resetData(): void {
  resetDemoData();
}

/** Signs in through the real login form and waits for the dashboard. */
export async function login(page: Page, key: AccountKey, password: string = PASSWORD): Promise<void> {
  await page.goto('/login');
  await page.getByLabel('E-mail').fill(ACCOUNTS[key].email);
  await page.getByLabel('Password').fill(password);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: `Welcome back, ${ACCOUNTS[key].first}` })).toBeVisible();
}

export async function logout(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Sign out' }).click();
  await expect(page.getByRole('heading', { name: 'Sign in to LabCore' })).toBeVisible();
}

export async function nav(page: Page, name: string): Promise<void> {
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click();
}

/** The table row (or list item) that contains the given text. */
export function rowOf(page: Page, text: string | RegExp): Locator {
  return page.getByRole('row').filter({ hasText: text });
}

export function dialog(page: Page, name: string | RegExp): Locator {
  return page.getByRole('dialog', { name });
}

/** Toast message locator (sonner renders each toast as a list item). */
export function toast(page: Page, text: string | RegExp): Locator {
  return page.locator('[data-sonner-toast]').filter({ hasText: text });
}

/** Reads a KPI card number by its label, e.g. kpi(page, 'Available'). */
export function kpi(page: Page, label: string): Locator {
  return page
    .getByRole('region', { name: 'Key figures' })
    .locator('div')
    .filter({ has: page.getByText(label, { exact: true }) })
    .last()
    .locator('p')
    .nth(1);
}

export async function openEquipment(page: Page): Promise<void> {
  await nav(page, 'Equipment');
  await expect(page.getByRole('heading', { name: 'Equipment', exact: true })).toBeVisible();
  await expect(rowOf(page, 'LAB-101')).toBeVisible();
}

/** Signs in as a student, requests the item with the default due date, and signs out again. */
export async function requestAs(page: Page, key: AccountKey, assetCode: string, purpose: string): Promise<void> {
  await login(page, key);
  await openEquipment(page);
  await rowOf(page, assetCode).getByRole('button', { name: 'Request' }).click();
  const dlg = dialog(page, 'Request equipment');
  await dlg.getByLabel('Purpose').fill(purpose);
  await dlg.getByRole('button', { name: 'Send request' }).click();
  await expect(toast(page, 'Request sent for')).toBeVisible();
  await expect(dlg).toBeHidden();
  await logout(page);
}
