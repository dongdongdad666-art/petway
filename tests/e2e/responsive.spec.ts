import { expect, test } from '@playwright/test';

const routes = [
  { id: 'case-study', path: '/case-study', landmark: 'main' },
  { id: 'prototype', path: '/prototype', landmark: 'main' },
  { id: 'admin-exceptions', path: '/admin?view=exceptions', landmark: 'main' },
] as const;

for (const width of [320, 390, 768, 1440]) {
  for (const route of routes) {
    test(`${route.id} has no page overflow at ${width}px`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route.path);
      await expect(page.getByRole(route.landmark)).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
      expect(overflow).toBe(false);
      if (width === 390 || width === 1440) {
        await page.screenshot({ path: testInfo.outputPath(`${route.id}-${width}.png`), fullPage: true });
      }
    });
  }
}
