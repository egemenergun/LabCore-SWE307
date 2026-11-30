import { expect, test, type Page } from '@playwright/test';
import { dialog, login, logout, nav, openEquipment, resetData, rowOf, toast } from './helpers';

function isoDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

async function openRequest(page: Page, assetCode: string) {
  await rowOf(page, assetCode).getByRole('button', { name: 'Request' }).click();
  const dlg = dialog(page, 'Request equipment');
  await expect(dlg).toBeVisible();
  return dlg;
}

test.describe('Student journeys', () => {
  test.beforeAll(() => resetData());

  test('E2E-11 student browses the paginated catalogue and sees statuses', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await expect(page.getByText('Showing 1–10 of 12')).toBeVisible();
    await expect(rowOf(page, 'LAB-104').getByText('Checked out')).toBeVisible();
    await expect(rowOf(page, 'LAB-105').getByText('Reserved')).toBeVisible();
    await expect(rowOf(page, 'LAB-108').getByText('Under maintenance')).toBeVisible();
    await page.getByRole('button', { name: 'Next page' }).click();
    await expect(page.getByText('Showing 11–12 of 12')).toBeVisible();
    await expect(rowOf(page, 'LAB-111')).toBeVisible();
    await expect(rowOf(page, 'LAB-112')).toBeVisible();
    await page.getByRole('button', { name: 'Previous page' }).click();
    await expect(rowOf(page, 'LAB-101')).toBeVisible();
  });

  test('E2E-12 student searches by name and sees an empty state that can be cleared', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await page.getByLabel('Search').fill('oscilloscope');
    await expect(rowOf(page, 'LAB-101')).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(2); // header + one match
    await page.getByLabel('Search').fill('LAB-110');
    await expect(rowOf(page, 'ESP32-S3')).toBeVisible();
    await page.getByLabel('Search').fill('zzz-no-such-device');
    await expect(page.getByText('No equipment matches your filters')).toBeVisible();
    await page.getByRole('button', { name: 'Clear filters' }).click();
    await expect(page.getByText('Showing 1–10 of 12')).toBeVisible();
    await expect(page.getByLabel('Search')).toHaveValue('');
  });

  test('E2E-13 student filters by status and by category', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await page.getByLabel('Status').selectOption({ label: 'Under maintenance' });
    await expect(page.getByRole('row')).toHaveCount(2);
    await expect(rowOf(page, 'LAB-108')).toBeVisible();
    await page.getByLabel('Status').selectOption({ label: 'All statuses' });
    await page.getByLabel('Category').selectOption('Microcontrollers');
    await expect(rowOf(page, 'LAB-107')).toBeVisible();
    await expect(rowOf(page, 'LAB-110')).toBeVisible();
    await expect(page.getByRole('row')).toHaveCount(3);
    await page.getByLabel('Status').selectOption({ label: 'Reserved' });
    await expect(page.getByText('No equipment matches your filters')).toBeVisible();
  });

  test('E2E-14 student sees Request only on available items and no staff actions', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await expect(rowOf(page, 'LAB-101').getByRole('button', { name: 'Request' })).toBeVisible();
    await expect(rowOf(page, 'LAB-104').getByRole('button', { name: 'Request' })).toHaveCount(0);
    await expect(rowOf(page, 'LAB-108').getByRole('button', { name: 'Request' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Add equipment' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Edit / })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Retire / })).toHaveCount(0);
  });

  test('E2E-15 request dialog validates purpose and due date', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    const dlg = await openRequest(page, 'LAB-101');
    await expect(dlg.getByText('LAB-101 · Tektronix TBS1052C Digital Oscilloscope')).toBeVisible();
    await expect(dlg.getByText(/at most 3 active reservations/)).toBeVisible();

    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Please describe the purpose' })).toBeVisible();

    await dlg.getByLabel('Purpose').fill('ab');
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'min. 3 characters' })).toBeVisible();

    await dlg.getByLabel('Purpose').fill('Valid purpose for validation test');
    await dlg.getByLabel('Due date').fill(isoDate(-1));
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Due date cannot be in the past' })).toBeVisible();

    await dlg.getByLabel('Due date').fill(isoDate(30));
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Loans are limited to 14 days' })).toBeVisible();

    await dlg.getByRole('button', { name: 'Cancel' }).click();
    await expect(dlg).toBeHidden();
    await expect(rowOf(page, 'LAB-101').getByText('Available')).toBeVisible();
  });

  test('E2E-16 student requests an item, sees it reserved and in My reservations', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    const dlg = await openRequest(page, 'LAB-102');
    await dlg.getByLabel('Purpose').fill('Powering the sensor prototype for SWE307');
    await dlg.getByLabel('Due date').fill(isoDate(5));
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(toast(page, 'Request sent for Rigol DP832 Programmable Power Supply')).toBeVisible();
    await expect(dlg).toBeHidden();
    await expect(rowOf(page, 'LAB-102').getByText('Reserved')).toBeVisible();
    await expect(rowOf(page, 'LAB-102').getByRole('button', { name: 'Request' })).toHaveCount(0);

    await nav(page, 'My reservations');
    await expect(page.getByRole('heading', { name: 'My reservations' })).toBeVisible();
    const row = rowOf(page, 'Rigol DP832');
    await expect(row.getByText('Pending')).toBeVisible();
    await expect(row.getByText('Powering the sensor prototype for SWE307')).toBeVisible();
    await expect(rowOf(page, 'Meta Quest 3').getByText('Checked out')).toBeVisible();
    await expect(rowOf(page, 'Raspberry Pi 5').getByText('Pending')).toBeVisible();
  });

  test('E2E-17 student cancels a pending reservation and the item is available again', async ({ page }) => {
    await login(page, 'student');
    await nav(page, 'My reservations');
    const row = rowOf(page, 'Rigol DP832');
    await row.getByRole('button', { name: 'Cancel' }).click();
    const dlg = dialog(page, 'Cancel this request?');
    await expect(dlg).toBeVisible();
    await dlg.getByRole('button', { name: 'Keep as is' }).click();
    await expect(dlg).toBeHidden();
    await expect(row.getByText('Pending')).toBeVisible();

    await row.getByRole('button', { name: 'Cancel' }).click();
    await dialog(page, 'Cancel this request?').getByRole('button', { name: 'Cancel request' }).click();
    await expect(toast(page, 'Reservation cancelled.')).toBeVisible();
    await expect(row.getByText('Cancelled')).toBeVisible();
    await expect(row.getByRole('button', { name: 'Cancel' })).toHaveCount(0);

    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-102').getByText('Available')).toBeVisible();
  });

  test('E2E-18 student hits the limit of three active reservations (business rule message)', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    // Ali already has two active reservations (one pending, one checked out): a third is allowed, a fourth is not.
    let dlg = await openRequest(page, 'LAB-101');
    await dlg.getByLabel('Purpose').fill('Third active reservation');
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(toast(page, 'Request sent for')).toBeVisible();
    await expect(dlg).toBeHidden();

    dlg = await openRequest(page, 'LAB-103');
    await dlg.getByLabel('Purpose').fill('Fourth active reservation');
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(toast(page, 'Maximum of 3 active reservations reached')).toBeVisible();
    await expect(dlg).toBeVisible(); // dialog stays open so the student can read the error
    await dlg.getByRole('button', { name: 'Cancel' }).click();
    await expect(rowOf(page, 'LAB-103').getByText('Available')).toBeVisible();
  });

  test('E2E-19 student with an overdue loan is blocked from requesting (eligibility message)', async ({ page }) => {
    await login(page, 'student2');
    await openEquipment(page);
    const dlg = await openRequest(page, 'LAB-109');
    await dlg.getByLabel('Purpose').fill('Network lab exercise');
    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(toast(page, 'You have overdue equipment; return it first')).toBeVisible();
    await expect(dlg).toBeVisible();
    await dlg.getByRole('button', { name: 'Cancel' }).click();
    await expect(rowOf(page, 'LAB-109').getByText('Available')).toBeVisible();
  });

  test('E2E-20 overdue loans are highlighted on My reservations and on the dashboard', async ({ page }) => {
    await login(page, 'student2');
    await expect(page.getByText('Canon EOS R50 Mirrorless Camera')).toBeVisible();
    await expect(page.getByText('Overdue', { exact: true }).first()).toBeVisible();
    await expect(page.getByRole('listitem').filter({ hasText: 'Canon EOS R50' })).toHaveClass(/bg-rose-50/);

    await nav(page, 'My reservations');
    const row = rowOf(page, 'Canon EOS R50');
    await expect(row.getByText('Overdue')).toBeVisible();
    await expect(row).toHaveClass(/bg-rose-50/);
    await expect(rowOf(page, 'Prusa MK4S').getByText('Returned (faulty)')).toBeVisible();
    await expect(rowOf(page, 'Fluke 117').getByText('Returned', { exact: true })).toBeVisible();
  });

  test('E2E-21 equipment detail shows the info and only the student own reservation history', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await page.getByRole('link', { name: 'Tektronix TBS1052C Digital Oscilloscope' }).click();
    await expect(page.getByRole('heading', { name: 'Tektronix TBS1052C Digital Oscilloscope' })).toBeVisible();
    await expect(page.getByText('LAB-101').first()).toBeVisible();
    await expect(page.getByText('B-Block Electronics Lab')).toBeVisible();
    const history = rowOf(page, 'Signal analysis for the Electronics II lab report');
    await expect(history.getByText('Ali Demir')).toBeVisible();
    await expect(page.getByText('This equipment has never been reported faulty.')).toBeVisible();
    await page.getByRole('link', { name: 'Back to equipment' }).click();
    await expect(page.getByRole('heading', { name: 'Equipment', exact: true })).toBeVisible();
    await logout(page);

    // Zeynep never borrowed LAB-101, so she must not see Ali's loan.
    await login(page, 'student2');
    await openEquipment(page);
    await rowOf(page, 'LAB-101').click();
    await expect(page.getByRole('heading', { name: 'Tektronix TBS1052C Digital Oscilloscope' })).toBeVisible();
    await expect(page.getByText('No reservations yet')).toBeVisible();
    await expect(page.getByText('Signal analysis for the Electronics II lab report')).toHaveCount(0);
  });
});
