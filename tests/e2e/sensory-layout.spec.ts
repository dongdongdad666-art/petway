import { expect, test } from '@playwright/test';

const boundaryWidths = [768, 769, 799, 800, 801] as const;
const preservationWidths = [320, 1024, 1440] as const;
const colorSchemes = ['light', 'dark'] as const;

for (const colorScheme of colorSchemes) {
  for (const width of [...boundaryWidths, ...preservationWidths]) {
    test(`sensory overlays do not overlap at ${width}px in ${colorScheme} mode`, async ({ page }) => {
      await page.setViewportSize({ width, height: 1200 });
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      await page.locator('body').evaluate((body) => {
        body.innerHTML = `
          <main>
            <section class="journey-step sensory-step">
              <figure class="sensory-scene">
                <div class="sensory-scene__media">
                  <img src="/media/generated/millet-airport-preview.webp" alt="">
                  <ol class="sensory-overlays">
                    <li data-stimulus="noise"><strong>噪声较高</strong><span>67 dB · 示意值</span><small>不是实时测量</small></li>
                    <li data-stimulus="light"><strong>灯光变化</strong><span>玻璃反射与顶灯可能形成明暗切换</span></li>
                    <li data-stimulus="crowd"><strong>人流增加</strong><span>候机通道可能出现短时遮挡</span></li>
                  </ol>
                </div>
              </figure>
            </section>
          </main>
        `;
      });
      await expect(page.locator('.sensory-scene__media img')).toBeVisible();

      await expect(page.locator('.sensory-overlays')).toHaveCSS(
        'position',
        width <= 800 ? 'static' : 'absolute',
      );

      const layout = await page.locator('.sensory-overlays li').evaluateAll((cards) => ({
        boxes: cards.map((card) => {
          const box = card.getBoundingClientRect();
          return { top: box.top, right: box.right, bottom: box.bottom, left: box.left };
        }),
        scrollWidth: document.documentElement.scrollWidth,
        viewportWidth: document.documentElement.clientWidth,
      }));

      for (let first = 0; first < layout.boxes.length; first += 1) {
        for (let second = first + 1; second < layout.boxes.length; second += 1) {
          const a = layout.boxes[first];
          const b = layout.boxes[second];
          const overlaps = a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          expect(overlaps, `cards ${first + 1} and ${second + 1} overlap`).toBe(false);
        }
      }
      expect(layout.scrollWidth).toBeLessThanOrEqual(layout.viewportWidth);
    });
  }
}
