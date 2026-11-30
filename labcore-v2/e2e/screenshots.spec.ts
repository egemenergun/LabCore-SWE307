import { expect, test, type Page } from '@playwright/test';
import { dialog, login, nav, openEquipment, resetData, rowOf, toast } from './helpers';

/**
 * Report screenshots (section 5.12.1). Run alone with:  npx playwright test e2e/screenshots.spec.ts
 * Every shot starts from the freshly seeded demo data and is captured at 1280x800 with deviceScaleFactor 2.
 */
const OUT = 'docs/screenshots';

test.use({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 2 });

/** Waits until no skeleton is on screen and no toast is still animating or visible, then saves the PNG. */
async function shot(page: Page, name: string, opts: { keepToasts?: boolean } = {}): Promise<void> {
  await expect(page.locator('[role="status"][aria-label="Loading"], .animate-pulse')).toHaveCount(0);
  if (!opts.keepToasts) await expect(page.locator('[data-sonner-toast]')).toHaveCount(0, { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${OUT}/${name}.png` });
}

test.describe('@screenshots Report screenshots', () => {
  test.describe.configure({ mode: 'serial' });
  test.beforeAll(() => resetData());

  test('01 login', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Sign in to LabCore' })).toBeVisible();
    await shot(page, '01-login');
  });

  test('02 dashboard staff', async ({ page }) => {
    await login(page, 'staff');
    await expect(page.getByText('Raspberry Pi 5 8GB Starter Kit')).toBeVisible();
    await expect(page.getByText('Canon EOS R50 Mirrorless Camera').first()).toBeVisible();
    await shot(page, '02-dashboard-staff');
  });

  test('03 equipment catalogue student', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await expect(page.getByText('Showing 1–10 of 12')).toBeVisible();
    await shot(page, '03-equipment-catalogue-student');
  });

  test('04 request dialog and 05 my reservations', async ({ page }) => {
    await login(page, 'student');
    await openEquipment(page);
    await rowOf(page, 'LAB-102').getByRole('button', { name: 'Request' }).click();
    const dlg = dialog(page, 'Request equipment');
    await dlg.getByLabel('Purpose').fill('Powering the sensor prototype for the SWE307 term project');
    await expect(dlg.getByText(/you currently have/)).toBeVisible();
    await shot(page, '04-request-dialog');

    await dlg.getByRole('button', { name: 'Send request' }).click();
    await expect(toast(page, 'Request sent for')).toBeVisible();
    await nav(page, 'My reservations');
    await expect(rowOf(page, 'Rigol DP832').getByText('Pending')).toBeVisible();
    await expect(rowOf(page, 'Meta Quest 3')).toBeVisible();
    await shot(page, '05-my-reservations');
  });

  test('06 reservations desk and 07/08 faulty return', async ({ page }) => {
    await login(page, 'staff');
    await nav(page, 'Reservations desk');
    await expect(rowOf(page, 'Raspberry Pi 5')).toBeVisible();
    await expect(rowOf(page, 'Rigol DP832')).toBeVisible();
    await shot(page, '06-reservations-desk-pending');

    await page.getByRole('tab', { name: 'Checked out' }).click();
    await rowOf(page, 'Canon EOS R50').getByRole('button', { name: 'Return' }).click();
    const dlg = dialog(page, 'Return inspection');
    await dlg.getByLabel('Faulty').check();
    await dlg.getByLabel('Issue description').fill('Lens motor makes a grinding noise and autofocus fails');
    await dlg.getByLabel('Priority').selectOption('high');
    await shot(page, '07-return-dialog-faulty');

    await dlg.getByRole('button', { name: 'Report fault & return' }).click();
    const t = toast(page, /Fault ticket #\d+ created and assigned to Can Öztürk/);
    await expect(t).toBeVisible();
    await expect(t).toHaveAttribute('data-mounted', 'true');
    // Wait for the slide-in animation to finish: the toast must be fully inside the viewport and stop moving.
    await expect
      .poll(async () => {
        const a = await t.boundingBox();
        await page.waitForTimeout(150);
        const b = await t.boundingBox();
        return !!a && !!b && a.y >= 0 && a.y === b.y;
      })
      .toBe(true);
    await expect(page.getByText('No overdue loans').or(page.getByRole('row').first())).toBeVisible();
    await shot(page, '08-faulty-return-toast', { keepToasts: true });
  });

  test('09 tickets and 10 resolve dialog and 14 technician dashboard', async ({ page }) => {
    await login(page, 'tech2'); // Can Öztürk received the automatic assignment
    await nav(page, 'Fault tickets');
    await expect(page.getByLabel('Assigned to me')).toBeChecked();
    const row = rowOf(page, 'Canon EOS R50');
    await expect(row.getByRole('button', { name: 'Start' })).toBeVisible();
    await shot(page, '09-tickets-technician');

    await row.getByRole('button', { name: 'Start' }).click();
    await expect(toast(page, /Ticket #\d+ started\./)).toBeVisible();
    await row.getByRole('button', { name: 'Resolve' }).click();
    const dlg = dialog(page, /Resolve ticket #\d+/);
    await dlg.getByLabel('Resolution note').fill('Replaced the lens focus motor and recalibrated autofocus');
    await shot(page, '10-resolve-dialog');
    await dlg.getByRole('button', { name: 'Back' }).click();
    await expect(dlg).toBeHidden();

    await nav(page, 'Dashboard');
    await expect(page.getByRole('listitem').filter({ hasText: 'Canon EOS R50' }).first()).toBeVisible();
    await shot(page, '14-dashboard-technician');
  });

  test('11 equipment detail history and 12 audit log', async ({ page }) => {
    await login(page, 'staff');
    await openEquipment(page);
    await page.getByRole('link', { name: 'Prusa MK4S 3D Printer' }).click();
    await expect(page.getByRole('heading', { name: 'Prusa MK4S 3D Printer' })).toBeVisible();
    await expect(page.getByText('Extruder clogs after a few minutes').first()).toBeVisible();
    await shot(page, '11-equipment-detail-history');

    await nav(page, 'Audit log');
    await expect(page.getByText(/Showing 1–15 of \d+/)).toBeVisible();
    await expect(rowOf(page, 'Fault ticket started').first()).toBeVisible();
    await shot(page, '12-audit-log');
  });

  test('13 users admin', async ({ page }) => {
    await login(page, 'admin');
    await nav(page, 'Users');
    await expect(page.getByRole('row')).toHaveCount(7);
    await shot(page, '13-users-admin');
  });

  test('15 mobile dashboard', async ({ browser }) => {
    const context = await browser.newContext({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const page = await context.newPage();
    await login(page, 'student');
    await expect(page.getByText('Needs your attention')).toBeVisible();
    await shot(page, '15-mobile-dashboard');
    await context.close();
  });

  test.afterAll(() => resetData());
});
