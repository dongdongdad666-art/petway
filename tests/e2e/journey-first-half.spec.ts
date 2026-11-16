import { expect, test } from '@playwright/test';

test('traveler moves from missing information to a traceable timeline', async ({ page }) => {
  await page.goto('/prototype');

  await page.getByRole('button', { name: '检查旅行条件' }).click();
  await expect(page.getByText('需要补充信息')).toBeVisible();
  await expect(page.getByText(/运输包长、宽、高/)).toBeVisible();

  await page.getByRole('button', { name: '使用米粒完整演示资料' }).click();
  await page.getByRole('button', { name: '重新检查' }).click();
  await expect(page.getByText('初步符合')).toBeVisible();
  await expect(page.getByRole('complementary', { name: '政策来源' })).toBeVisible();

  await page.getByRole('button', { name: '生成准备时间线' }).click();
  await expect(page.getByText(/核验芯片/)).toBeVisible();
  await expect(page.getByText('整理原件文件')).toBeVisible();
  await expect(page.getByText('为何需要')).toHaveCount(4);
});

test('profile remains usable without horizontal overflow at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/prototype');

  await expect(page.getByRole('heading', { name: '先建立米粒的旅行条件' })).toBeVisible();
  await expect(page.getByLabel('出发地')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('unsupported carrier requires review without Lufthansa evidence', async ({ page }) => {
  await page.goto('/prototype');

  await page.getByLabel('承运航司').fill('Other Air');
  await page.getByRole('button', { name: '检查旅行条件' }).click();

  await expect(page.getByText('需要人工确认')).toBeVisible();
  await expect(page.getByText('初步符合')).toHaveCount(0);
  await expect(page.getByText('当前没有已审核规则覆盖 Other Air 的所选动物类型与运输方式。请联系 Other Air 确认运输条件。')).toBeVisible();
  await expect(page.getByText(/没有适用于当前选择的已审核政策来源/)).toBeVisible();
  await expect(page.getByRole('complementary', { name: '政策来源' })).toHaveCount(0);
  await expect(page.getByText(/lufthansa\.com/)).toHaveCount(0);
});
