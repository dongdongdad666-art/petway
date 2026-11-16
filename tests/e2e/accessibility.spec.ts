import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function expectNoSeriousOrCriticalViolations(page: Page) {
  const results = await new AxeBuilder({ page }).analyze();
  const blocking = results.violations.filter((violation) => violation.impact === 'serious' || violation.impact === 'critical');
  expect(blocking).toEqual([]);
}

async function expectVisibleFocus(page: Page) {
  const focus = await page.evaluate(() => {
    const element = document.activeElement as HTMLElement | null;
    if (!element) return null;
    const style = getComputedStyle(element);
    return { tag: element.tagName, outlineStyle: style.outlineStyle, outlineWidth: parseFloat(style.outlineWidth) };
  });
  expect(focus).not.toBeNull();
  expect(focus?.outlineStyle).not.toBe('none');
  expect(focus?.outlineWidth).toBeGreaterThanOrEqual(2);
}

async function expectActiveJourneyStep(page: Page, name: string) {
  const active = page.locator('.progress-rail li[aria-current="step"]');
  await expect(active).toHaveCount(1);
  await expect(active).toContainText(name);
}

test('case study exposes visible keyboard focus and no serious accessibility violations', async ({ page }) => {
  await page.goto('/case-study');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '跳到主要内容' })).toBeFocused();
  await expectVisibleFocus(page);
  await expect(page.getByLabel('PETWAY 78 秒概念影片')).toHaveAttribute('controls');
  await expectNoSeriousOrCriticalViolations(page);
});

test('all six traveler stages expose the active step and pass the blocking axe gate', async ({ page }) => {
  await page.goto('/prototype');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '跳到主要内容' })).toBeFocused();
  await expectVisibleFocus(page);
  await expectActiveJourneyStep(page, '建立条件');
  await expectNoSeriousOrCriticalViolations(page);

  await page.getByRole('button', { name: '检查旅行条件' }).click();
  await expectActiveJourneyStep(page, '匹配资格');
  await expectNoSeriousOrCriticalViolations(page);
  await page.getByRole('button', { name: '使用米粒完整演示资料' }).click();
  await page.getByRole('button', { name: '重新检查' }).click();

  await page.getByRole('button', { name: '生成准备时间线' }).click();
  await expectActiveJourneyStep(page, '准备时间线');
  await expectNoSeriousOrCriticalViolations(page);

  await page.getByRole('button', { name: '进入感官预演' }).click();
  await expectActiveJourneyStep(page, '感官预演');
  await expect(page.getByText('情境预演 · 非现场事实影像').first()).toBeVisible();
  await expectNoSeriousOrCriticalViolations(page);

  await page.getByRole('button', { name: '检查演示材料' }).click();
  await expectActiveJourneyStep(page, '材料预检');
  await expectNoSeriousOrCriticalViolations(page);

  await page.getByRole('button', { name: '生成离线出发卡' }).click();
  await expectActiveJourneyStep(page, '离线出发卡');
  await expectNoSeriousOrCriticalViolations(page);
});

for (const [view, label] of [['policy', '政策更新'], ['aigc', 'AIGC 审核'], ['exceptions', '异常队列']] as const) {
  test(`admin ${view} workspace exposes its selected tab and blocking accessibility gate`, async ({ page }) => {
    await page.goto(`/admin?view=${view}`);
    const activeTab = page.getByRole('tab', { name: label });
    await expect(activeTab).toHaveAttribute('aria-selected', 'true');
    await activeTab.focus();
    await expect(activeTab).toBeFocused();
    await expectVisibleFocus(page);
    await expect(page.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', `admin-tab-${view}`);
    await expectNoSeriousOrCriticalViolations(page);
  });
}

