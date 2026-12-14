import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('enters the keepsake from the case and explores its stories without changing the trip', async ({page}) => {
  await page.goto('/case-study');
  await page.getByRole('link', {name:'同行留念', exact:true}).click();
  await expect(page).toHaveURL(/\/pawmemo$/);
  for (const name of ['一枚爪印', '一缕绒毛', '一本相册']) {
    const pin = page.getByRole('button', {name});
    await pin.click();
    await expect(page.locator('#pm-story')).toContainText(name);
    await pin.press('Escape');
    await expect(pin).toHaveAttribute('aria-pressed', 'false');
  }
  for (const [phase, title] of [['归来','旅行小袋'], ['想念','声纹小灯'], ['告别','新芽纪念盒'], ['出门','随行名牌']]) {
    await page.getByRole('button', {name: new RegExp(phase)}).click();
    await expect(page.locator('.pm-feature h3')).toHaveText(title);
    await expect.poll(() => page.locator('.pm-feature img').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  }
  expect((await new AxeBuilder({page}).analyze()).violations).toEqual([]);
  await page.getByRole('link', {name: /返回 PETWAY 案例/}).click();
  await expect(page).toHaveURL(/\/case-study$/);
});

test('letter modes preserve separate drafts, print the chosen card and leave no storage', async ({page}) => {
  await page.goto('/pawmemo/');
  await page.getByRole('link', {name: '写一张同行笺'}).click();
  await page.getByLabel('想说的话').fill('我们第一次一起看海。');
  await page.getByRole('button', {name: '声纹', exact:true}).click();
  await page.getByRole('button', {name:'写给离开的它'}).click();
  await page.getByLabel('写给', {exact:true}).fill('小宝');
  await page.getByLabel('想说的话').fill('  ');
  await expect(page.getByRole('button',{name:/打印/})).toBeDisabled();
  await page.getByLabel('想说的话').fill('记得你爱睡的那张椅子。');
  await page.getByRole('button', {name:'记下旅途'}).click();
  await expect(page.locator('.pm-card')).toContainText('一起看海');
  await expect(page.locator('.pm-card img')).toHaveAttribute('src', /17\.png/);
  await page.getByRole('button', {name:'写给离开的它'}).click();
  await expect(page.locator('.pm-card img')).toHaveAttribute('src', /18\.png/);
  await expect(page.locator('.pm-card')).toContainText('致 小宝');
  for (const width of [320,390,768,1024,1440]) {
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.emulateMedia({media:'print'});
  await expect(page.locator('.pm-editor')).toBeHidden();
  await expect(page.locator('.pm-card')).toBeVisible();
  await expect(page.locator('.pm-card')).toContainText('那张椅子');
  expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
  await page.reload();
  await expect(page.locator('.pm-card')).not.toContainText('小宝');
});
