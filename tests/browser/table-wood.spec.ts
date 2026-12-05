import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup } from './dealing-helpers.ts';
import { installScenario } from './play-fixture.ts';
import { scenario, heart, club, spade } from '../../src/game/testing/scenarios.ts';
import { publicFaceBounds } from './table-public-helpers.ts';

// Existing browser/framebuffer seam: no renderer internals or generated art imports.
test('wood has restrained upper-left warmth without tinting faces or changing on reset', async ({
  browser,
  origin,
  wall,
}, info) => {
  test.setTimeout(120000);
  const { pages, contexts } = await setup(browser, origin, wall, 4);
  try {
    const page = pages[0]!;
    const ranks = [6, 7, 8, 9] as const;
    const fixture = await installScenario(
      pages,
      scenario({
        hands: ranks.map((rank) => [heart(rank)]),
        stumps: ranks.map((rank) => [spade(rank)]),
        table: [club(6), club(7), club(8)],
      }),
    );
    await page.setViewportSize({ width: 1280, height: 1000 });
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    await page.screenshot({ path: info.outputPath('wood-1280.png') });
    const canvas = page.locator('.table-field canvas');
    const png = await canvas.screenshot();
    const sample = await page.evaluate(async (base64) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const c = canvas.getContext('2d')!;
      c.drawImage(image, 0, 0);
      // Symmetric bare-wood patches, away from the four seats, cards and labels.
      const patch = (x: number, y: number) => {
        const pixels = c.getImageData(
          Math.round(image.width * x),
          Math.round(image.height * y),
          Math.round(image.width * 0.07),
          Math.round(image.height * 0.025),
        ).data;
        const red: number[] = [];
        let green = 0,
          blue = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          red.push(pixels[i]!);
          green += pixels[i + 1]!;
          blue += pixels[i + 2]!;
        }
        const mean = red.reduce((a, b) => a + b, 0) / red.length;
        red.sort((a, b) => a - b);
        return {
          red: mean,
          green: green / red.length,
          blue: blue / red.length,
          spread: red[Math.floor(red.length * 0.9)]! - red[Math.floor(red.length * 0.1)]!,
        };
      };
      return { upper: patch(0.28, 0.32), lower: patch(0.65, 0.655) };
    }, png.toString('base64'));
    console.log('Wood framebuffer patches:', sample);
    // Broad finish on wood, not a global warm filter over cards/controls.
    expect(
      sample.upper.red - sample.lower.red,
      'Gentle upper-left wood illumination',
    ).toBeGreaterThan(10);
    for (const patch of [sample.upper, sample.lower]) {
      expect(patch.red).toBeGreaterThan(patch.green + 20);
      expect(patch.green).toBeGreaterThan(patch.blue + 15);
      expect(patch.spread, 'Subdued grain, not conspicuous light/dark bands').toBeLessThanOrEqual(
        14,
      );
    }
    const face = await publicFaceBounds(page); // Actual neutral ivory stock, not DOM labels.
    expect(face.width).toBeGreaterThanOrEqual(86);
    fixture.refresh(true);
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    expect(await canvas.screenshot(), 'Reset must not randomize the wood').toEqual(png);
    await page.setViewportSize({ width: 360, height: 800 });
    await expect(page.locator('.table-field')).toHaveAttribute('aria-busy', 'false');
    expect((await publicFaceBounds(page)).width).toBeGreaterThanOrEqual(76);
    await page.screenshot({ path: info.outputPath('wood-360.png') });
    expect(fixture.commands).toHaveLength(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});
