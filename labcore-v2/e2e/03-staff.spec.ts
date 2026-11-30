import { expect, test } from '@playwright/test';
import { dialog, login, logout, nav, openEquipment, requestAs, resetData, rowOf, toast } from './helpers';

test.describe('Lab staff: reservations desk, returns and equipment management', () => {
  test.beforeAll(() => resetData());

  test('E2E-22 desk tabs show pending, checked-out, overdue and history reservations', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    await expect(page.getByRole('heading', { name: 'Reservations desk' })).toBeVisible();

    await expect(page.getByRole('tab', { name: 'Pending' })).toHaveAttribute('aria-selected', 'true');
    const pending = rowOf(page, 'Raspberry Pi 5');
    await expect(pending.getByText('Ali Demir')).toBeVisible();
    await expect(pending.getByText('2309110001')).toBeVisible();
    await expect(pending.getByRole('button', { name: 'Approve' })).toBeVisible();
    await expect(pending.getByRole('button', { name: 'Reject' })).toBeVisible();

    await page.getByRole('tab', { name: 'Checked out' }).click();
    await expect(rowOf(page, 'Meta Quest 3')).toBeVisible();
    await expect(rowOf(page, 'Canon EOS R50')).toBeVisible();
    await expect(rowOf(page, 'Meta Quest 3').getByRole('button', { name: 'Return' })).toBeVisible();

    await page.getByRole('tab', { name: 'Overdue' }).click();
    await expect(page.getByRole('row')).toHaveCount(2);
    const overdue = rowOf(page, 'Canon EOS R50');
    await expect(overdue.getByText('Overdue', { exact: true })).toBeVisible();
    await expect(overdue).toHaveClass(/bg-rose-50/);

    await page.getByRole('tab', { name: 'History' }).click();
    await expect(rowOf(page, 'Tektronix')).toBeVisible();
    await expect(rowOf(page, 'Prusa MK4S').getByText('Returned (faulty)')).toBeVisible();
    await expect(page.getByRole('columnheader', { name: 'Actions' })).toHaveCount(0);
  });

  test('E2E-23 staff approves a pending request (confirmation dialog, then checked out)', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    const row = rowOf(page, 'Raspberry Pi 5');
    await row.getByRole('button', { name: 'Approve' }).click();
    const dlg = dialog(page, 'Approve and hand over?');
    await expect(dlg).toContainText('Ali Demir');
    await dlg.getByRole('button', { name: 'Keep as is' }).click();
    await expect(dlg).toBeHidden();
    await expect(row).toBeVisible();

    await row.getByRole('button', { name: 'Approve' }).click();
    await dialog(page, 'Approve and hand over?').getByRole('button', { name: 'Approve' }).click();
    await expect(toast(page, 'Approved — Raspberry Pi 5 8GB Starter Kit is checked out to Ali Demir.')).toBeVisible();
    await expect(page.getByText('No pending requests')).toBeVisible();

    await page.getByRole('tab', { name: 'Checked out' }).click();
    await expect(rowOf(page, 'Raspberry Pi 5').getByRole('button', { name: 'Return' })).toBeVisible();
    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-105').getByText('Checked out')).toBeVisible();
  });

  test('E2E-24 staff rejects a request: the reason is required, then the item is available again', async ({ page }) => {
    await requestAs(page, 'student', 'LAB-109', 'Switch configuration practice for the networking lab');
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    const row = rowOf(page, 'Cisco Catalyst');
    await row.getByRole('button', { name: 'Reject' }).click();
    const dlg = dialog(page, 'Reject request');
    await dlg.getByRole('button', { name: 'Reject request' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Please give a reason' })).toBeVisible();
    await dlg.getByLabel(/Reason/).fill('no');
    await dlg.getByRole('button', { name: 'Reject request' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Please give a reason' })).toBeVisible();

    await dlg.getByLabel(/Reason/).fill('Switch is reserved for the exam week');
    await dlg.getByRole('button', { name: 'Reject request' }).click();
    await expect(toast(page, 'Request rejected.')).toBeVisible();
    await expect(dlg).toBeHidden();
    await expect(page.getByText('No pending requests')).toBeVisible();

    await page.getByRole('tab', { name: 'History' }).click();
    await expect(rowOf(page, 'Cisco Catalyst').getByText('Rejected')).toBeVisible();
    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-109').getByText('Available')).toBeVisible();
  });

  test('E2E-25 staff records a return in good condition', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    await page.getByRole('tab', { name: 'Checked out' }).click();
    await rowOf(page, 'Meta Quest 3').getByRole('button', { name: 'Return' }).click();
    const dlg = dialog(page, 'Return inspection');
    await expect(dlg.getByLabel('Returned OK')).toBeChecked();
    await expect(dlg.getByLabel('Issue description')).toHaveCount(0);
    await dlg.getByRole('button', { name: 'Confirm return' }).click();
    await expect(toast(page, 'Meta Quest 3 VR Headset returned in good condition and is available again.')).toBeVisible();
    await expect(rowOf(page, 'Meta Quest 3')).toHaveCount(0);
    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-104').getByText('Available')).toBeVisible();
  });

  test('E2E-26 faulty return validates the description, then opens an auto-assigned ticket', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    await page.getByRole('tab', { name: 'Checked out' }).click();
    await rowOf(page, 'Canon EOS R50').getByRole('button', { name: 'Return' }).click();
    const dlg = dialog(page, 'Return inspection');
    await dlg.getByLabel('Faulty').check();
    await expect(dlg.getByText('assigned automatically to the technician with the fewest open tickets')).toBeVisible();
    await dlg.getByRole('button', { name: 'Report fault & return' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Describe the fault' })).toBeVisible();

    await dlg.getByLabel('Issue description').fill('Lens motor makes a grinding noise and autofocus fails');
    await dlg.getByLabel('Priority').selectOption('high');
    await dlg.getByRole('button', { name: 'Report fault & return' }).click();
    // Mehmet already has one in-progress ticket and Can none, so the least-loaded strategy picks Can.
    await expect(toast(page, /Fault ticket #\d+ created and assigned to Can Öztürk\. Canon EOS R50 Mirrorless Camera is now under maintenance\./)).toBeVisible();
    await expect(dlg).toBeHidden();

    await page.getByRole('tab', { name: 'Overdue' }).click();
    await expect(page.getByText('No overdue loans')).toBeVisible();

    await nav(page, 'Equipment');
    await expect(rowOf(page, 'LAB-106').getByText('Under maintenance')).toBeVisible();
    await nav(page, 'Fault tickets');
    const ticket = rowOf(page, 'Canon EOS R50');
    await expect(ticket.getByText('Lens motor makes a grinding noise')).toBeVisible();
    await expect(ticket.getByText('Can Öztürk')).toBeVisible();
    await expect(ticket.getByText('High')).toBeVisible();
    await expect(ticket.getByText('Open', { exact: true })).toBeVisible();
  });

  test('E2E-27 equipment detail shows the reservation and fault-ticket history', async ({ page }) => {
    await login(page, 'staff');
    await openEquipment(page);
    await rowOf(page, 'LAB-106').getByRole('link', { name: 'Canon EOS R50 Mirrorless Camera' }).click();
    await expect(page.getByRole('heading', { name: 'Canon EOS R50 Mirrorless Camera' })).toBeVisible();
    await expect(page.getByText('Under maintenance').first()).toBeVisible();
    const res = rowOf(page, 'Filming the documentary project');
    await expect(res.getByText('Zeynep Arslan')).toBeVisible();
    await expect(res.getByText('Returned (faulty)')).toBeVisible();
    const ticket = rowOf(page, 'Lens motor makes a grinding noise');
    await expect(ticket.getByText('Can Öztürk')).toBeVisible();
    await expect(ticket.getByText('High')).toBeVisible();
  });

  test('E2E-28 staff adds equipment: field validation and duplicate asset code', async ({ page }) => {
    await login(page, 'staff');
    await openEquipment(page);
    await page.getByRole('button', { name: 'Add equipment' }).click();
    const dlg = dialog(page, 'Add equipment');
    await dlg.getByRole('button', { name: 'Add equipment' }).click();
    await expect(dlg.getByRole('alert').filter({ hasText: 'Asset code must look like LAB-101' })).toBeVisible();
    await expect(dlg.getByRole('alert')).not.toHaveCount(1);

    await dlg.getByLabel('Asset code').fill('LAB-101');
    await dlg.getByLabel('Name', { exact: true }).fill('Duplicate Oscilloscope');
    await dlg.getByLabel('Category').fill('Electronics');
    await dlg.getByLabel('Lab location').fill('B-Block Electronics Lab');
    await dlg.getByRole('button', { name: 'Add equipment' }).click();
    await expect(toast(page, 'An equipment item with this asset code already exists')).toBeVisible();
    await expect(dlg).toBeVisible();

    await dlg.getByLabel('Asset code').fill('LAB-113');
    await dlg.getByLabel('Name', { exact: true }).fill('Logic Analyzer Saleae 8');
    await dlg.getByLabel('Description (optional)').fill('8-channel USB logic analyzer');
    await dlg.getByRole('button', { name: 'Add equipment' }).click();
    await expect(toast(page, 'Logic Analyzer Saleae 8 added to the catalogue.')).toBeVisible();
    await expect(dlg).toBeHidden();

    await page.getByLabel('Search').fill('LAB-113');
    const row = rowOf(page, 'LAB-113');
    await expect(row.getByText('Logic Analyzer Saleae 8')).toBeVisible();
    await expect(row.getByText('Available')).toBeVisible();
  });

  test('E2E-29 staff edits equipment and the change shows in the catalogue', async ({ page }) => {
    await login(page, 'staff');
    await openEquipment(page);
    await page.getByLabel('Search').fill('LAB-113');
    await page.getByRole('button', { name: 'Edit Logic Analyzer Saleae 8' }).click();
    const dlg = dialog(page, 'Edit equipment');
    await expect(dlg.getByLabel('Asset code')).toHaveValue('LAB-113');
    await dlg.getByLabel('Name', { exact: true }).fill('Saleae Logic Pro 16');
    await dlg.getByLabel('Lab location').fill('A-Block IoT Lab');
    await dlg.getByRole('button', { name: 'Save changes' }).click();
    await expect(toast(page, 'Saleae Logic Pro 16 updated.')).toBeVisible();
    await expect(dlg).toBeHidden();
    const row = rowOf(page, 'LAB-113');
    await expect(row.getByText('Saleae Logic Pro 16')).toBeVisible();
    await expect(row.getByText('A-Block IoT Lab')).toBeVisible();
  });

  test('E2E-30 staff retires an available item; busy items offer no Retire action', async ({ page }) => {
    await login(page, 'staff');
    await openEquipment(page);
    await expect(rowOf(page, 'LAB-108').getByRole('button', { name: /^Retire/ })).toHaveCount(0);
    await expect(rowOf(page, 'LAB-108').getByRole('button', { name: /^Edit/ })).toBeVisible();

    await page.getByLabel('Search').fill('LAB-113');
    await page.getByRole('button', { name: 'Retire Saleae Logic Pro 16' }).click();
    const dlg = dialog(page, 'Retire equipment?');
    await expect(dlg).toContainText('This cannot be undone');
    await dlg.getByRole('button', { name: 'Keep as is' }).click();
    await expect(dlg).toBeHidden();
    await expect(rowOf(page, 'LAB-113').getByText('Available')).toBeVisible();

    await page.getByRole('button', { name: 'Retire Saleae Logic Pro 16' }).click();
    await dialog(page, 'Retire equipment?').getByRole('button', { name: 'Retire' }).click();
    await expect(toast(page, 'Saleae Logic Pro 16 retired.')).toBeVisible();
    const row = rowOf(page, 'LAB-113');
    await expect(row.getByText('Retired')).toBeVisible();
    await expect(row.getByRole('button')).toHaveCount(0);
  });

  test('E2E-31 staff filters tickets and reassigns one to another technician', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Fault tickets');
    await expect(page.getByLabel('Assigned to me')).not.toBeChecked();
    await expect(rowOf(page, 'Prusa MK4S')).toBeVisible();
    await expect(rowOf(page, 'Arduino Uno R4')).toBeVisible();
    await expect(rowOf(page, 'Canon EOS R50')).toBeVisible();

    await page.getByLabel('Status').selectOption({ label: 'Resolved' });
    await expect(rowOf(page, 'Arduino Uno R4').getByText('Fix: Re-soldered the USB-C connector')).toBeVisible();
    await expect(rowOf(page, 'Prusa MK4S')).toHaveCount(0);
    await page.getByLabel('Status').selectOption({ label: 'All statuses' });
    await page.getByLabel('Priority').selectOption('high');
    await expect(rowOf(page, 'Prusa MK4S')).toBeVisible();
    await expect(rowOf(page, 'Arduino Uno R4')).toHaveCount(0);
    await page.getByLabel('Priority').selectOption({ label: 'All priorities' });

    const prusa = rowOf(page, 'Prusa MK4S');
    await expect(prusa.getByText('Mehmet Kaya')).toBeVisible();
    await prusa.getByRole('button', { name: 'Reassign' }).click();
    const dlg = dialog(page, /Reassign ticket #\d+/);
    await expect(dlg.getByRole('button', { name: 'Assign' })).toBeDisabled(); // same technician selected
    await dlg.getByLabel('Technician').selectOption({ label: 'Can Öztürk' });
    await dlg.getByRole('button', { name: 'Assign' }).click();
    await expect(toast(page, /Ticket #\d+ assigned to Can Öztürk\./)).toBeVisible();
    await expect(dlg).toBeHidden();
    await expect(prusa.getByText('Can Öztürk')).toBeVisible();
    await expect(prusa.getByText('In progress')).toBeVisible(); // reassignment does not change the status

    // Staff cannot start or resolve tickets, and resolved tickets offer no actions.
    await expect(prusa.getByRole('button', { name: 'Start' })).toHaveCount(0);
    await expect(prusa.getByRole('button', { name: 'Resolve' })).toHaveCount(0);
    await expect(rowOf(page, 'Arduino Uno R4').getByRole('button')).toHaveCount(0);
  });

  test('E2E-32 audit log lists the events from this session and filters by entity', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Audit log');
    await expect(page.getByRole('heading', { name: 'Audit log' })).toBeVisible();
    await expect(page.getByText(/Showing 1–15 of \d+/)).toBeVisible();
    await expect(rowOf(page, 'Equipment retired')).toBeVisible();
    await expect(rowOf(page, 'Equipment returned faulty').first()).toBeVisible();
    await expect(rowOf(page, 'Fault ticket created').first()).toBeVisible();

    await page.getByLabel('Entity').selectOption({ label: 'Fault ticket' });
    await expect(rowOf(page, 'Fault ticket assigned').first()).toBeVisible();
    await expect(page.getByRole('row').filter({ hasText: /Reservation #/ })).toHaveCount(0);
    await page.getByLabel('Entity').selectOption({ label: 'Reservation' });
    await expect(rowOf(page, 'Reservation rejected')).toBeVisible();
    await expect(rowOf(page, 'Reservation approved').first()).toBeVisible();
    const rejected = rowOf(page, 'Reservation rejected');
    await expect(rejected.getByText('Ayşe Yılmaz')).toBeVisible();
    await expect(rejected.getByText('Pending', { exact: true })).toBeVisible();
    await expect(rejected.getByText('Rejected', { exact: true })).toBeVisible();
    await page.getByLabel('Entity').selectOption({ label: 'Equipment' });
    await expect(rowOf(page, 'Equipment created')).toBeVisible();
    await expect(rowOf(page, 'Equipment updated')).toBeVisible();
    await logout(page);
  });
});
