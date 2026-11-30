import { expect, test } from '@playwright/test';
import { dialog, kpi, login, nav, resetData, toast } from './helpers';

test.describe('Dashboard KPIs per role (fresh seed)', () => {
  test.beforeAll(() => resetData());

  const SEED_KPIS: [string, string][] = [
    ['Available', '8'],
    ['Checked out', '2'],
    ['Under maintenance', '1'],
    ['Open tickets', '1'],
    ['Overdue loans', '1'],
    ['Avg. resolution time', '26.5 h'],
  ];

  test('E2E-42 student dashboard: KPIs, own active loans with overdue highlighting, most fault-prone list', async ({ page }) => {
    await login(page, 'student');
    for (const [label, value] of SEED_KPIS) await expect(kpi(page, label)).toHaveText(value);
    await expect(page.getByText('of 12 items')).toBeVisible();
    await expect(page.getByText('1 reserved')).toBeVisible();
    await expect(page.getByText('1 resolved in 30 days')).toBeVisible();

    const attention = page.getByRole('listitem').filter({ hasText: 'Due ' });
    await expect(attention).toHaveCount(2);
    await expect(attention.filter({ hasText: 'Meta Quest 3' })).toBeVisible();
    await expect(attention.filter({ hasText: 'Raspberry Pi 5' })).toBeVisible();
    await expect(page.getByText('Overdue', { exact: true })).toHaveCount(0);
    await expect(attention.filter({ hasText: 'Raspberry Pi 5' }).getByRole('button', { name: 'Cancel' })).toBeVisible();

    const faulty = page.getByRole('listitem').filter({ hasText: /ticket/ });
    await expect(faulty).toHaveCount(2);
    await expect(faulty.filter({ hasText: 'Prusa MK4S' })).toContainText('1 ticket');
    await expect(faulty.filter({ hasText: 'Arduino Uno R4' })).toContainText('1 ticket');
  });

  test('E2E-43 second student dashboard highlights the overdue loan', async ({ page }) => {
    await login(page, 'student2');
    const overdue = page.getByRole('listitem').filter({ hasText: 'Canon EOS R50' });
    await expect(overdue).toHaveClass(/bg-rose-50/);
    await expect(overdue.getByText('Overdue', { exact: true })).toBeVisible();
    await expect(overdue.getByRole('button')).toHaveCount(0); // students cannot return items
    await expect(kpi(page, 'Overdue loans')).toHaveText('1');
  });

  test('E2E-44 technician dashboard: same KPIs, own ticket with actions', async ({ page }) => {
    await login(page, 'tech');
    for (const [label, value] of SEED_KPIS) await expect(kpi(page, label)).toHaveText(value);
    await expect(page.getByText('0 open · 1 in progress')).toBeVisible();
    await expect(page.getByText('Your open and in-progress tickets')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Resolve' })).toBeVisible();
  });

  test('E2E-45 staff dashboard: pending and overdue panels; approving updates the KPIs', async ({ page }) => {
    await login(page, 'staff');
    for (const [label, value] of SEED_KPIS) await expect(kpi(page, label)).toHaveText(value);
    await expect(page.getByText('1 request pending')).toBeVisible();

    const pending = page.getByRole('listitem').filter({ hasText: 'Raspberry Pi 5' });
    await expect(pending).toContainText('Ali Demir');
    const overdue = page.getByRole('listitem').filter({ hasText: 'Canon EOS R50' });
    await expect(overdue).toContainText('Zeynep Arslan');
    await expect(overdue).toHaveClass(/bg-rose-50/);
    await expect(overdue.getByRole('button', { name: 'Return' })).toBeVisible();

    await pending.getByRole('button', { name: 'Approve' }).click();
    await dialog(page, 'Approve and hand over?').getByRole('button', { name: 'Approve' }).click();
    await expect(toast(page, 'Approved — Raspberry Pi 5 8GB Starter Kit is checked out to Ali Demir.')).toBeVisible();
    await expect(kpi(page, 'Checked out')).toHaveText('3');
    await expect(page.getByText('0 reserved')).toBeVisible();
    await expect(page.getByText('0 requests pending')).toBeVisible();
    await expect(page.getByText('Nothing needs your attention right now.')).toBeVisible(); // pending panel is empty now
  });

  test('E2E-46 admin dashboard shows the staff panels and a KPI total that matches the catalogue', async ({ page }) => {
    await login(page, 'admin');
    await expect(page.getByText('Pending requests', { exact: true })).toBeVisible();
    await expect(page.getByText('Overdue loans', { exact: true }).first()).toBeVisible();
    await expect(kpi(page, 'Checked out')).toHaveText('3'); // state left by E2E-45
    await nav(page, 'Equipment');
    await page.getByLabel('Status').selectOption({ label: 'Checked out' });
    await expect(page.getByRole('row')).toHaveCount(4); // header + 3 checked-out items
  });
});
