import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('operator triages six exceptions with a persistent evidence rail', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/admin?view=exceptions');

  await expect(page.getByRole('tab')).toHaveCount(3);
  await expect(page.getByRole('tab', { name: '异常队列' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('table', { name: '异常处理队列' }).getByRole('row')).toHaveCount(7);
  await page.getByRole('button', { name: '查看政策来源已过期' }).click();
  const rail = page.getByRole('complementary', { name: '异常证据与处置' });
  await expect(rail.getByRole('button', { name: '更新来源' })).toBeVisible();
  await expect(rail.getByRole('button', { name: '转专业人员' })).toBeVisible();
  await expect(page.getByText('忽略并通过')).toHaveCount(0);

  await page.getByRole('button', { name: '查看材料识别置信度低' }).click();
  await expect(rail.getByText('材料识别置信度低')).toBeVisible();
  await expect(rail.getByText('材料复核员')).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect(await page.locator('main').innerText()).not.toMatch(/[\u2013\u2014]/);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('tabs support the APG keyboard pattern and keep the query current', async ({ page }) => {
  await page.goto('/admin?view=policy');
  const policy = page.getByRole('tab', { name: '政策更新' });

  await policy.focus();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(/\/admin\?view=aigc$/);
  await expect(page.getByRole('tab', { name: 'AIGC 审核' })).toBeFocused();
  await page.keyboard.press('End');
  await expect(page).toHaveURL(/\/admin\?view=exceptions$/);
  await page.keyboard.press('Home');
  await expect(page).toHaveURL(/\/admin\?view=policy$/);
});

test('Back and Forward preserve skip-link history while restoring the matching workspace', async ({ page }) => {
  await page.goto('/admin?view=policy');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: '跳到主要内容' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/admin\?view=policy#admin-content$/);

  await page.getByRole('tab', { name: 'AIGC 审核' }).click();
  await expect(page).toHaveURL(/\/admin\?view=aigc#admin-content$/);
  await expect(page.getByRole('heading', { name: 'AIGC 资产审核' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/admin\?view=policy#admin-content$/);
  await expect(page.getByRole('tab', { name: '政策更新' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('table', { name: '政策版本比较' })).toBeVisible();

  await page.goBack();
  await expect(page).toHaveURL(/\/admin\?view=policy$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/admin\?view=policy#admin-content$/);
  await page.goForward();
  await expect(page).toHaveURL(/\/admin\?view=aigc#admin-content$/);
  await expect(page.getByRole('tab', { name: 'AIGC 审核' })).toHaveAttribute('aria-selected', 'true');
  await expect(page.getByRole('heading', { name: 'AIGC 资产审核' })).toBeVisible();
});

test('completed AIGC review remains keyboard reachable and axe-clean at 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await page.goto('/admin?view=aigc');

  for (const assetId of ['airport-candidate-02', 'hotel-candidate-04']) {
    const action = page.getByRole('button', { name: `允许 ${assetId} 进入案例页` });
    await action.click();
    await expect(action).toBeDisabled();
  }

  const rubricRegion = page.getByRole('region', { name: 'AIGC 五轴审核横向滚动区域' });
  await page.getByRole('tabpanel').focus();
  await page.keyboard.press('Tab');
  await expect(rubricRegion).toBeFocused();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});
