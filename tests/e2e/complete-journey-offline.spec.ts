import { expect, test, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

async function reachDocuments(page: Page) {
  await page.getByRole('button', { name: '检查旅行条件' }).click();
  await page.getByRole('button', { name: '使用米粒完整演示资料' }).click();
  await page.getByRole('button', { name: '重新检查' }).click();
  await page.getByRole('button', { name: '生成准备时间线' }).click();
  await page.getByRole('button', { name: '进入感官预演' }).click();
  await page.getByRole('button', { name: '检查演示材料' }).click();
}

test('completes all six stages and reopens the departure card offline', async ({ context, page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/prototype');

  await reachDocuments(page);

  await page.getByRole('button', { name: /芯片记录/ }).click();
  await expect(page.getByText('已识别')).toBeVisible();
  await page.getByRole('button', { name: /疫苗记录/ }).click();
  await expect(page.getByText('需要重新拍摄')).toBeVisible();
  await page.getByRole('button', { name: /健康证明/ }).click();
  await expect(page.getByText('需要人工复核')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole('button', { name: '生成离线出发卡' }).click();

  await expect(page.getByRole('heading', { name: '离线出发卡' })).toBeVisible();
  await expect(page.getByText('Shanghai → Frankfurt')).toBeVisible();
  await expect(page.getByText('2027-02-18')).toBeVisible();
  await expect(page.locator('.departure-card__sync')).toContainText('最后同步');
  await expect(page.getByText('随身原件')).toBeVisible();
  await expect(page.getByLabel('未解决事项')).toHaveText('未解决事项2 项');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  const storedState = await page.evaluate(() => {
    const value = JSON.parse(localStorage.getItem('petway-departure-card-v1') ?? '{}');
    return { keys: Object.keys(value).sort(), storageLength: localStorage.length };
  });
  expect(storedState.storageLength).toBe(1);
  expect(storedState.keys).toEqual([
    'departureDate',
    'lastSyncedAt',
    'originalDocuments',
    'route',
    'sourceIds',
    'unresolvedCount',
  ]);

  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await page.reload();
  await expect(page.getByText('Shanghai → Frankfurt')).toBeVisible();
  await expect(page.getByRole('status')).toContainText('可离线查看');

  await context.setOffline(true);
  await expect(page.getByRole('status')).toContainText('当前离线');
  await page.reload();

  await expect(page.getByRole('heading', { name: '离线出发卡' })).toBeVisible();
  await expect(page.getByText('Shanghai → Frankfurt')).toBeVisible();
  await expect(page.getByText('2027-02-18')).toBeVisible();
  await expect(page.locator('.departure-card__sync')).toContainText('最后同步');
  await expect(page.getByText('随身原件')).toBeVisible();
  await expect(page.getByText('当前离线，正在显示最后同步的出发卡。')).toBeVisible();
  await expect(page.getByLabel('未解决事项')).toHaveText('未解决事项2 项');
  await context.setOffline(false);
  await expect(page.getByRole('status')).toContainText('可离线查看');
});

test('recovers a failed save and preserves the prior card through restart until replacement saves', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/prototype');
  await reachDocuments(page);
  await page.getByRole('button', { name: /疫苗记录/ }).click();
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      Storage.prototype.setItem = original;
      if (key === 'petway-departure-card-v1') throw new DOMException('Storage full', 'QuotaExceededError');
      return original.call(this, key, value);
    };
  });
  await page.getByRole('button', { name: '生成离线出发卡' }).click();
  await expect(page.getByRole('alert')).toContainText('存储空间不足');
  await expect(page.getByText('需要重新拍摄')).toBeVisible();
  await expect(page.getByRole('heading', { name: '离线出发卡' })).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.evaluate(() => { (document.activeElement as HTMLElement)?.blur(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  await page.screenshot({ path: 'test-results/task7-save-recovery-320.png', fullPage: true });
  await page.getByRole('button', { name: '重试保存出发卡' }).click();
  await expect(page.getByLabel('未解决事项')).toHaveText('未解决事项1 项');
  const priorCard = await page.evaluate(() => localStorage.getItem('petway-departure-card-v1'));
  await page.reload();
  await page.getByRole('button', { name: '修改旅行资料' }).click();
  await expect(page.getByRole('button', { name: '检查旅行条件' })).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('petway-departure-card-v1'))).toBe(priorCard);
  await reachDocuments(page);
  await page.evaluate(() => {
    const original = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      Storage.prototype.setItem = original;
      throw new Error('Storage unavailable');
    };
  });
  await page.getByRole('button', { name: '生成离线出发卡' }).click();
  await expect(page.getByRole('alert')).toContainText('浏览器未能保存');
  expect(await page.evaluate(() => localStorage.getItem('petway-departure-card-v1'))).toBe(priorCard);
  await page.getByRole('button', { name: '重试保存出发卡' }).click();
  await expect(page.getByLabel('未解决事项')).toHaveText('未解决事项0 项');
  expect(await page.evaluate(() => localStorage.length)).toBe(1);
  expect(await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('petway-departure-card-v1')!)).length)).toBe(6);
  await page.evaluate(() => { (document.activeElement as HTMLElement)?.blur(); window.scrollTo({ top: 0, behavior: 'instant' }); });
  await page.screenshot({ path: 'test-results/task7-restarted-card-320.png', fullPage: true });
});

test('rejects a corrupt six-field card and returns to the initial stage', async ({ page }) => {
  await page.goto('/prototype');
  await page.evaluate(() => localStorage.setItem('petway-departure-card-v1', JSON.stringify({
    route: ' ', departureDate: '2027-02-30', unresolvedCount: -1,
    originalDocuments: [], lastSyncedAt: 'yesterday', sourceIds: [''],
  })));
  await page.reload();
  await expect(page.getByRole('button', { name: '检查旅行条件' })).toBeVisible();
  await expect(page.getByRole('heading', { name: '离线出发卡' })).toHaveCount(0);
});
