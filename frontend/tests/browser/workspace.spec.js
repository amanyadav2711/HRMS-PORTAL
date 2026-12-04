import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('attendance writes require confirmation and use exact gateway methods', async ({ page }) => {
  const writes = [];
  await page.route('**/v1/attendance/**', (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    if (request.method() !== 'GET') {
      writes.push([request.method(), path]);
      return route.fulfill({ json: { attendanceId: 1 } });
    }
    return route.fulfill({ json: path.includes('/count/') ? 0 : [] });
  });
  await page.goto('/attendance');
  await page.getByLabel('Attendance employee ID').fill('12');
  await page.getByRole('button', { name: 'Review attendance action' }).click();
  expect(writes).toEqual([]);
  await page.getByRole('button', { name: 'Record attendance', exact: true }).click();
  await expect(page.getByText('Check-in recorded.', { exact: true })).toBeVisible();
  expect(writes).toEqual([['POST', '/v1/attendance/checkin/12']]);
  await page.getByLabel('Operation', { exact: true }).selectOption('checkOut');
  await page.getByRole('button', { name: 'Review attendance action' }).click();
  await page.getByRole('button', { name: 'Record attendance', exact: true }).click();
  await expect(page.getByText('Check-out recorded.', { exact: true })).toBeVisible();
  expect(writes[1]).toEqual(['PUT', '/v1/attendance/checkout/12']);
});

// Synthetic records used only by intercepted test requests. Never product seed data.
const records = Array.from({ length: 23 }, (_, index) => ({
  attendanceId: index + 1,
  employee: {
    id: index + 1,
    name: `Test Person ${index + 1}`,
    email: `person${index + 1}@example.invalid`,
    designation: 'Test role',
    stack: 'Test stack',
  },
  attendancedate: `2026-12-${String(index + 1).padStart(2, '0')}`,
  inTime: `2026-12-${String(index + 1).padStart(2, '0')}T09:30:00`,
  outTime: null,
  comment: 'Present',
}));

for (const width of [1920, 1440, 1024, 768, 390]) {
  test(`all routes fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    for (const [path, title] of [
      ['/', 'Workspace overview'],
      ['/employees', 'Employees'],
      ['/attendance', 'Attendance'],
      ['/monthly-attendance', 'Monthly attendance'],
      ['/payroll', 'Payroll'],
      ['/payroll/generate', 'Generate payroll'],
      ['/service-status', 'Service status'],
    ]) {
      await page.goto(path);
      await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible();
      const dimensions = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        viewport: innerWidth,
      }));
      expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.viewport);
    }
  });
}

test('theme preference persists and desktop sidebar collapses', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Collapse sidebar' }).click();
  await expect(page.getByRole('button', { name: 'Expand sidebar' })).toBeVisible();
  await page.getByRole('link', { name: 'Employees', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Employees', exact: true })).toBeVisible();
  await expect(page.locator('#main-content')).toBeFocused();
});

test('mobile drawer traps focus, closes on Escape and restores trigger focus', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open navigation' });
  await trigger.click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    expect(
      await dialog.evaluate((element) => element.contains(document.activeElement)),
    ).toBeTruthy();
  }
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await dialog.getByRole('link', { name: 'Attendance', exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.getByRole('heading', { name: 'Attendance', exact: true })).toBeVisible();
});

test('dashboard has no automatic business calls or fabricated metrics, then loads real-path records', async ({
  page,
}) => {
  let calls = 0;
  await page.route('**/v1/**', (route) => {
    calls++;
    return route.fulfill({ json: records });
  });
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Workspace overview' })).toBeVisible();
  expect(calls).toBe(0);
  await expect(page.locator('.stats-grid').first().locator('.stat-value')).toHaveText(['—', '—']);
  await page.getByRole('button', { name: 'Load attendance', exact: true }).click();
  await expect(page.locator('.stats-grid').first().locator('.stat-value')).toHaveText(['23', '23']);
  await expect(page.getByRole('table')).toBeVisible();
  expect(calls).toBe(1);
});

test('attendance failure, retry, filtering, client pagination and loading', async ({ page }) => {
  let fail = true;
  await page.route('**/v1/attendance/all', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 200));
    return fail
      ? route.fulfill({ status: 503, json: { message: 'Private internal failure' } })
      : route.fulfill({ json: records });
  });
  await page.goto('/attendance');
  await page.getByRole('button', { name: 'Load attendance', exact: true }).click();
  await expect(page.getByRole('status', { name: 'Loading records' })).toBeVisible();
  await expect(page.getByRole('alert')).toContainText('The service is unavailable');
  await expect(page.getByRole('alert')).not.toContainText('Private');
  fail = false;
  await page.getByRole('button', { name: 'Try again' }).click();
  await expect(page.getByRole('table')).toBeVisible();
  await expect(page.getByText('1–10 of 23')).toBeVisible();
  await page.getByRole('button', { name: 'Next page' }).click();
  await expect(page.getByText('11–20 of 23')).toBeVisible();
  await page.getByRole('searchbox').fill('Test Person 23');
  await expect(page.getByText('1–1 of 1')).toBeVisible();
  await expect(page.getByRole('cell', { name: /Test Person 23/ })).toBeVisible();
  await page.getByRole('searchbox').fill('No such person');
  await expect(page.getByText('No matching records')).toBeVisible();
});

test('monthly summary sends source-defined query, shows a legitimate zero and handles 404', async ({
  page,
}) => {
  await page.route('**/v1/attendance/summary/**', (route) => {
    const url = new URL(route.request().url());
    expect(url.pathname).toBe('/v1/attendance/summary/12');
    expect(url.searchParams.get('month')).toBe('12');
    expect(url.searchParams.get('year')).toBe('2026');
    return route.fulfill({ json: { employeeId: 12, month: 12, year: 2026, presentDays: 0 } });
  });
  await page.goto('/monthly-attendance');
  await page.getByLabel('Employee ID').fill('12');
  await page.getByLabel('Month', { exact: true }).fill('2026-12');
  await page.getByRole('button', { name: 'View summary' }).click();
  await expect(page.locator('.stat-value')).toHaveText('0');
  await page.unroute('**/v1/attendance/summary/**');
  await page.route('**/v1/attendance/summary/**', (route) =>
    route.fulfill({ status: 404, body: '' }),
  );
  await page.getByRole('button', { name: 'View summary' }).click();
  await expect(page.getByRole('alert')).toContainText('record or gateway route');
  await expect(page.getByText(/Previous result/)).toBeVisible();
});

test('gateway health is explicit and does not claim downstream health; dialog keyboard works', async ({
  page,
}) => {
  await page.route('**/actuator/health', (route) => route.fulfill({ json: { status: 'UP' } }));
  await page.goto('/service-status');
  await page.getByRole('button', { name: 'Check gateway' }).click();
  await expect(page.locator('.service-card').first()).toContainText('UP');
  await expect(page.locator('.service-card').nth(1)).toContainText('Not checked');
  const trigger = page.getByRole('button', { name: 'Review integration details' });
  await trigger.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('network failure is actionable and unknown routes recover', async ({ page }) => {
  await page.route('**/v1/attendance/all', (route) => route.abort('failed'));
  await page.goto('/attendance');
  await page.getByRole('button', { name: 'Load attendance', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('Cannot reach the API gateway');
  await page.goto('/missing-page');
  await page.getByRole('link', { name: 'Back to dashboard' }).click();
  await expect(page.getByRole('heading', { name: 'Workspace overview' })).toBeVisible();
});

test('light, dark and mobile surfaces pass automated WCAG checks', async ({ page }) => {
  for (const [width, theme] of [
    [1440, 'light'],
    [1440, 'dark'],
    [390, 'light'],
  ]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto('/');
    if (theme === 'dark') await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    if (theme === 'light' && (await page.locator('html').getAttribute('data-theme')) === 'dark')
      await page.getByRole('button', { name: 'Switch to light theme' }).click();
    await expect(page.getByRole('heading', { name: 'Workspace overview' })).toBeVisible();
    const result = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(result.violations).toEqual([]);
  }
  await page.goto('/monthly-attendance');
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});
