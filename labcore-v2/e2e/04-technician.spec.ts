import { expect, test } from '@playwright/test';
import { dialog, kpi, login, logout, nav, resetData, rowOf, toast } from './helpers';

test.describe('Technician: fault tickets', () => {
  test.beforeAll(() => resetData());

  test('E2E-33 technician dashboard shows own open tickets and no catalogue actions', async ({ page }) => {
    await login(page, 'tech');
    await expect(page.getByText('Needs your attention')).toBeVisible();
    const item = page.getByRole('listitem').filter({ hasText: 'Extruder clogs' });
    await expect(item).toContainText('Extruder clogs after a few minutes');
    await expect(item.getByText('High')).toBeVisible();
    await expect(item.getByRole('button', { name: 'Resolve' })).toBeVisible();
    await expect(page.getByText('USB-C connector is loose')).toHaveCount(0); // Can's resolved ticket is not listed

    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-101')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Actions' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Request' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Add equipment' })).toHaveCount(0);
  });

  test('E2E-34 tickets page defaults to "Assigned to me" and can show all tickets', async ({ page }) => {
    await login(page, 'tech');
    await nav(page, 'Fault tickets');
    await expect(page.getByLabel('Assigned to me')).toBeChecked();
    await expect(rowOf(page, 'Prusa MK4S').getByText('Mehmet Kaya')).toBeVisible();
    await expect(rowOf(page, 'Arduino Uno R4')).toHaveCount(0);

    await page.getByLabel('Assigned to me').uncheck();
    await expect(rowOf(page, 'Arduino Uno R4').getByText('Can Öztürk')).toBeVisible();
    await expect(rowOf(page, 'Arduino Uno R4').getByText('Resolved', { exact: true })).toBeVisible();
    // Technicians cannot reassign, and cannot act on resolved tickets.
    await expect(page.getByRole('button', { name: /Reassign|Assign/ })).toHaveCount(0);
    await expect(rowOf(page, 'Arduino Uno R4').getByRole('button')).toHaveCount(0);

    await page.getByLabel('Assigned to me').check();
    await page.getByLabel('Status').selectOption({ label: 'Resolved' });
    await expect(page.getByText('No tickets match your filters')).toBeVisible();
  });

  test('E2E-35 technician resolves a ticket with a note: validation, equipment available, KPIs change', async ({ page }) => {
    await login(page, 'tech');
    await expect(kpi(page, 'Under maintenance')).toHaveText('1');
    await expect(kpi(page, 'Open tickets')).toHaveText('1');
    await nav(page, 'Fault tickets');
    const row = rowOf(page, 'Prusa MK4S');
    await expect(row.getByRole('button', { name: 'Start' })).toHaveCount(0); // already in progress
    await row.getByRole('button', { name: 'Resolve' }).click();
    const dlg = dialog(page, /Resolve ticket #\d+/);
    await expect(dlg).toContainText('Extruder clogs');
    await dlg.getByRole('button', { name: 'Mark as resolved' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Describe what was fixed' })).toBeVisible();
    await dlg.getByLabel('Resolution note').fill('fix');
    await dlg.getByRole('button', { name: 'Mark as resolved' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'min. 5 characters' })).toBeVisible();

    await dlg.getByLabel('Resolution note').fill('Replaced the hotend nozzle and re-levelled the bed');
    await dlg.getByRole('button', { name: 'Mark as resolved' }).click();
    await expect(toast(page, /resolved — Prusa MK4S 3D Printer is available again\./)).toBeVisible();
    await expect(dlg).toBeHidden();
    await page.getByLabel('Assigned to me').uncheck();
    await expect(rowOf(page, 'Prusa MK4S').getByText('Fix: Replaced the hotend nozzle')).toBeVisible();
    await expect(rowOf(page, 'Prusa MK4S').getByText('Resolved', { exact: true })).toBeVisible();

    await nav(page, 'Dashboard');
    await expect(kpi(page, 'Under maintenance')).toHaveText('0');
    await expect(kpi(page, 'Open tickets')).toHaveText('0');
    await expect(page.getByText('All clear')).toBeVisible();
    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-108').getByText('Available')).toBeVisible();
  });

  test('E2E-36 a new faulty return reaches the least-loaded technician, who starts and resolves it', async ({ page }) => {
    // Staff reports the overdue camera as faulty. Mehmet has no open ticket now (E2E-35) and the lower id wins ties.
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    await page.getByRole('tab', { name: 'Checked out' }).click();
    await rowOf(page, 'Canon EOS R50').getByRole('button', { name: 'Return' }).click();
    const ret = dialog(page, 'Return inspection');
    await ret.getByLabel('Faulty').check();
    await ret.getByLabel('Issue description').fill('Sensor shows dead pixels in every shot');
    await ret.getByRole('button', { name: 'Report fault & return' }).click();
    await expect(toast(page, /Fault ticket #\d+ created and assigned to Mehmet Kaya\./)).toBeVisible();
    await logout(page);

    await login(page, 'tech2');
    await expect(page.getByText('Sensor shows dead pixels')).toHaveCount(0); // Mehmet's ticket is not on Can's dashboard
    await nav(page, 'Fault tickets');
    await expect(rowOf(page, 'Arduino Uno R4')).toBeVisible(); // only Can's own (resolved) ticket
    await expect(rowOf(page, 'Canon EOS R50')).toHaveCount(0);
    await page.getByLabel('Assigned to me').uncheck();
    const other = rowOf(page, 'Canon EOS R50');
    await expect(other.getByText('Mehmet Kaya')).toBeVisible();
    await expect(other.getByRole('button')).toHaveCount(0); // cannot start or resolve a colleague's ticket
    await logout(page);

    await login(page, 'tech');
    await expect(kpi(page, 'Under maintenance')).toHaveText('1');
    await nav(page, 'Fault tickets');
    const row = rowOf(page, 'Canon EOS R50');
    await expect(row.getByText('Open', { exact: true })).toBeVisible();
    await expect(row.getByRole('button', { name: 'Resolve' })).toHaveCount(0); // must be started first
    await row.getByRole('button', { name: 'Start' }).click();
    await expect(toast(page, /Ticket #\d+ started\./)).toBeVisible();
    await expect(row.getByText('In progress')).toBeVisible();
    await expect(row.getByText(/Started /)).toBeVisible();
    await expect(row.getByRole('button', { name: 'Start' })).toHaveCount(0);

    await row.getByRole('button', { name: 'Resolve' }).click();
    const dlg = dialog(page, /Resolve ticket #\d+/);
    await dlg.getByLabel('Resolution note').fill('Replaced the image sensor module');
    await dlg.getByRole('button', { name: 'Mark as resolved' }).click();
    await expect(toast(page, /Canon EOS R50 Mirrorless Camera is available again\./)).toBeVisible();
    await expect(kpi(page, 'Under maintenance')).toHaveCount(0); // KPI lives on the dashboard
    await nav(page, 'Dashboard');
    await expect(kpi(page, 'Under maintenance')).toHaveText('0');
    await expect(kpi(page, 'Open tickets')).toHaveText('0');
    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-106').getByText('Available')).toBeVisible();
  });
});
