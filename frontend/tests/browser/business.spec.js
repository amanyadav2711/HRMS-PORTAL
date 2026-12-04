import { test, expect } from '@playwright/test';
const employee = {
  id: 12,
  name: 'Fixture Employee',
  email: 'fixture@example.invalid',
  designation: 'Engineer',
  stack: 'Java',
};
const payroll = {
  id: 7,
  employeeId: 12,
  salaryMonth: 11,
  salaryYear: 2026,
  basicSalary: 30000,
  totalWorkingDays: 30,
  presentDays: 28,
  absentDays: 2,
  allowances: 1000,
  deductions: 500,
  absenceDeduction: 2000,
  grossSalary: 31000,
  netSalary: 28500,
  status: 'PENDING',
  generatedAt: '2026-11-30T18:00:00',
};
test('employee create and edit omit stored password and use source fields', async ({ page }) => {
  const writes = [];
  await page.route('**/v1/user/**', (route) => {
    const req = route.request();
    if (req.method() !== 'GET') writes.push({ method: req.method(), body: req.postDataJSON() });
    return route.fulfill({
      status: req.method() === 'POST' ? 201 : 200,
      json: req.method() === 'GET' ? [employee] : employee,
    });
  });
  await page.goto('/employees');
  await page.getByRole('button', { name: 'Add employee', exact: true }).click();
  for (const [label, value] of [
    ['Name', 'Fixture Employee'],
    ['Email', 'fixture@example.invalid'],
    ['Password', 'fixture-only-password'],
  ])
    await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole('button', { name: 'Save employee', exact: true }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(writes[0].body).not.toHaveProperty('id');
  await page.getByRole('button', { name: 'Actions for Fixture Employee' }).click();
  await page.getByRole('button', { name: 'Edit employee', exact: true }).click();
  await page.getByLabel('Designation', { exact: true }).fill('Lead');
  await page.getByRole('button', { name: 'Save employee', exact: true }).click();
  await expect(page.getByRole('dialog')).not.toBeVisible();
  expect(writes[1].method).toBe('PUT');
  expect(writes[1].body).not.toHaveProperty('password');
});
test('generation sends no presentDays and renders authoritative breakdown', async ({ page }) => {
  let sent;
  await page.route('**/v1/payroll', (route) => {
    sent = route.request().postDataJSON();
    return route.fulfill({ status: 201, json: payroll });
  });
  await page.goto('/payroll/generate');
  await page.getByLabel('Employee ID', { exact: true }).fill('12');
  for (const [label, value] of [
    ['Month', '11'],
    ['Year', '2026'],
    ['Total working days', '30'],
    ['Basic salary (INR)', '30000'],
    ['Allowances (INR)', '1000'],
    ['Other deductions (INR)', '500'],
  ])
    await page.getByLabel(label, { exact: true }).fill(value);
  await page.getByRole('button', { name: 'Generate payroll', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Payroll saved', exact: true })).toBeVisible();
  expect(sent).not.toHaveProperty('presentDays');
  expect(sent.employeeId).toBe(12);
  await expect(page.getByText('₹28,500.00', { exact: true })).toBeVisible();
});
test('paid status requires confirmation and removes all mutation controls', async ({ page }) => {
  let record = { ...payroll };
  let payments = 0;
  await page.route('**/v1/payroll**', (route) => {
    if (route.request().method() === 'PATCH') {
      payments++;
      record = { ...record, status: 'PAID' };
      return route.fulfill({ json: record });
    }
    return route.fulfill({ json: [record] });
  });
  await page.goto('/payroll');
  await page.getByRole('button', { name: 'Load payroll', exact: true }).click();
  await page.getByRole('button', { name: 'Mark paid #7', exact: true }).click();
  expect(payments).toBe(0);
  await page.getByRole('button', { name: 'Confirm paid status', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Mark paid #7', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Delete #7', exact: true })).toHaveCount(0);
  expect(payments).toBe(1);
});
test('payroll dependency failure does not fabricate a successful calculation', async ({ page }) => {
  await page.route('**/v1/payroll', (route) =>
    route.fulfill({ status: 503, json: { message: 'Attendance unavailable' } }),
  );
  await page.goto('/payroll/generate');
  await page.getByLabel('Employee ID', { exact: true }).fill('12');
  await page.getByLabel('Basic salary (INR)').fill('30000');
  await page.getByLabel('Total working days').fill('30');
  await page.getByRole('button', { name: 'Generate payroll', exact: true }).click();
  await expect(page.getByRole('alert')).toContainText('service is unavailable');
  await expect(page.getByRole('heading', { name: 'Payroll saved', exact: true })).toHaveCount(0);
});
