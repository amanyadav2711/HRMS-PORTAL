import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
test('architecture is keyboard-accessible and simulation never sends requests', async ({
  page,
}) => {
  let requests = 0;
  await page.route('**/v1/**', (route) => {
    requests++;
    return route.abort();
  });
  await page.goto('/service-status');
  await expect(page.getByRole('img', { name: /Architecture connections/ })).toBeVisible();
  await page
    .getByRole('navigation', { name: 'Select architecture service' })
    .getByRole('button', { name: 'Payroll Service', exact: true })
    .click();
  await expect(page.locator('.service-detail')).toContainText('OpenFeign');
  await expect(page.locator('.service-detail')).toContainText('Not monitored');
  await page.getByRole('button', { name: 'Simulate payroll request', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Payroll MySQL');
  expect(requests).toBe(0);
  expect(
    (
      await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
    ).violations,
  ).toEqual([]);
});
test('3D loads on demand with usable controls and static recovery', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/service-status');
  await expect(page.locator('canvas')).toHaveCount(0);
  await page.getByRole('button', { name: 'Explore in 3D', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Explore in 3D', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  await expect(page.locator('.architecture-stage canvas')).toBeVisible({ timeout: 30000 });
  await page.getByRole('button', { name: 'Zoom in', exact: true }).click();
  await page.getByRole('button', { name: 'Reset camera', exact: true }).click();
  await page.screenshot({ path: 'test-results/architecture-3d.png', fullPage: true });
  await page.getByRole('button', { name: '2D map', exact: true }).click();
  await expect(page.locator('canvas')).toHaveCount(0);
  expect(errors).toEqual([]);
});
test('every main page is accessible in dark mode and no JavaScript errors occur', async ({
  page,
}) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  for (const route of [
    '/employees',
    '/attendance',
    '/monthly-attendance',
    '/payroll',
    '/payroll/generate',
    '/service-status',
  ]) {
    await page.goto(route);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    expect(
      (
        await new AxeBuilder({ page })
          .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
          .analyze()
      ).violations,
    ).toEqual([]);
  }
  expect(errors).toEqual([]);
});
