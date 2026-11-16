import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const titles = ['开场命题', '真实复杂性', '研究与边界', '业务系统', '核心闭环', 'AI 能力', '视觉系统', '可运行原型', '验证与迭代', '商业落点'];

test('case-study evidence anchor respects reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/case-study');

  await expect.poll(() => page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  await page.getByRole('link', { name: '查看项目证据', exact: true }).click();

  const scrollState = await page.evaluate(async () => {
    const target = document.querySelector('#evidence')!;
    const firstFrame = await new Promise<number>((resolve) => requestAnimationFrame(() => resolve(scrollY)));
    const targetTop = target.getBoundingClientRect().top;
    const secondFrame = await new Promise<number>((resolve) => requestAnimationFrame(() => resolve(scrollY)));
    return { firstFrame, secondFrame, targetTop };
  });

  expect(Math.abs(scrollState.secondFrame - scrollState.firstFrame)).toBeLessThanOrEqual(1);
  expect(scrollState.targetTop).toBeGreaterThanOrEqual(0);
  expect(scrollState.targetTop).toBeLessThan(80);
});

test('case-study data tables center headers and values within each column', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/case-study');

  const alignments = await page.locator('.case-table-wrap table').evaluateAll((tables) => tables.map((table) => ({
    headers: [...table.querySelectorAll('thead th')].map((cell) => getComputedStyle(cell).textAlign),
    firstRow: [...table.querySelectorAll('tbody tr:first-child > *')].map((cell) => getComputedStyle(cell).textAlign),
  })));

  expect(alignments).toEqual([
    { headers: ['center', 'center', 'center'], firstRow: ['center', 'center', 'center'] },
    {
      headers: ['center', 'center', 'center', 'center', 'center', 'center'],
      firstRow: ['center', 'center', 'center', 'center', 'center', 'center'],
    },
  ]);
});

for (const width of [320, 768, 1440]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`case study ${width}px ${colorScheme}: narrative, geometry, evidence and accessibility`, async ({ page }, testInfo) => {
      await page.setViewportSize({ width, height: 900 });
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto('/case-study');
      await expect(page.locator('[data-chapter] h2')).toHaveText(titles);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      await expect(page.getByRole('link', { name: '打开完整原型', exact: true })).toBeInViewport();
      await page.screenshot({ path: testInfo.outputPath(`fold-${width}-${colorScheme}.png`) });
      const geometry = await page.locator('.case-hero-media img').evaluate((element) => {
        const bounds = element.getBoundingClientRect();
        return { x: bounds.x, width: bounds.width, top: bounds.top, height: bounds.height, visibleFraction: (Math.min(bounds.bottom, innerHeight) - Math.max(bounds.top, 0)) / innerHeight };
      });
      if (width === 1440) {
        expect(geometry.visibleFraction).toBeGreaterThanOrEqual(.55);
        expect(geometry.visibleFraction).toBeLessThanOrEqual(.7);
        expect(geometry.x).toBe(0);
        const lines = await page.locator('h1').evaluate((element) => element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight));
        expect(lines).toBeLessThanOrEqual(2);
      }
      await testInfo.attach('fold-geometry', { body: JSON.stringify(geometry), contentType: 'application/json' });
      await page.keyboard.press('Tab');
      await expect(page.getByRole('link', { name: '跳到主要内容' })).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(page.locator('#case-main')).toBeFocused();
      const anchors = await page.locator('a[href^="#"]').evaluateAll((links) => links.map((link) => link.getAttribute('href')!));
      for (const hash of new Set(anchors)) await expect(page.locator(hash)).toHaveCount(1);
      const disclosureBeforeClaim = await page.evaluate(() => Boolean(document.querySelector('.case-disclosure')!.compareDocumentPosition(document.querySelector('[data-commercial-claim]')!) & Node.DOCUMENT_POSITION_FOLLOWING));
      expect(disclosureBeforeClaim).toBe(true);
      await page.locator('#evidence').scrollIntoViewIfNeeded();
      await expect(page.locator('[data-rejected]')).toHaveCount(2);
      await page.locator('#evidence-rejected').scrollIntoViewIfNeeded();
      for (const image of await page.locator('[data-rejected] img').all()) {
        await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0);
      }
      for (const detail of await page.locator('#evidence-sources details').all()) {
        if (!(await detail.evaluate((element) => element.hasAttribute('open')))) await detail.locator('summary').click();
      }
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
      await page.screenshot({ path: testInfo.outputPath(`page-${width}-${colorScheme}.png`), fullPage: true });
      const assets = await page.locator('img, a[href^="/media/"]').evaluateAll((nodes) => nodes.map((node) => node.getAttribute(node.tagName === 'IMG' ? 'src' : 'href')!));
      for (const asset of new Set(assets)) {
        const response = await page.request.get(asset);
        expect(response.ok(), asset).toBe(true);
        expect(response.headers()['content-type'], asset).not.toContain('text/html');
      }
      await page.getByRole('link', { name: '查看异常队列', exact: true }).click();
      await expect(page).toHaveURL(/\/admin\?view=exceptions/);
      await expect(page.getByRole('tab', { selected: true })).toHaveText('异常队列');
    });
  }
}
