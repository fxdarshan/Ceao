import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.impact}: ${v.id}`)).toEqual([]);
}

test('A8 the empty app talks to the server and is accessible', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Ceao is awake' })).toBeVisible();
  await expect(page.getByText('Working', { exact: true })).toHaveCount(3);
  await expectAccessible(page);
});

test('A8 the missing page is accessible and leads home', async ({ page }) => {
  await page.goto('/nowhere');
  await expect(page.getByRole('heading', { name: 'This page isn’t here' })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole('link', { name: 'Go to the start' }).click();
  await expect(page.getByRole('heading', { name: 'Ceao is awake' })).toBeVisible();
});

test('it says when the server is gone, and recovers with the keyboard', async ({ page }) => {
  await page.route('**/api/**', (route) => route.abort());
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'We can’t reach Ceao' })).toBeVisible();
  await expectAccessible(page);
  await page.unroute('**/api/**');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByText('Working', { exact: true })).toHaveCount(3);
});

test('text at 200% still fits', async ({ page }) => {
  await page.goto('/');
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  await expect(page.getByText('Working', { exact: true })).toHaveCount(3);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
