import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Locate current public faces or the closed discard pile in browser pixels,
 * not renderer coordinates or hidden game-state instrumentation.
 */
async function cardBounds(page: Page, pile: 'public' | 'discard') {
  const canvas = page.locator('.table-field canvas');
  const field = (await canvas.boundingBox())!;
  const png = await canvas.screenshot();
  const bounds = await page.evaluate(
    async ({ base64, pile }) => {
      const image = new Image();
      image.src = 'data:image/png;base64,' + base64;
      await image.decode();
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      const context = canvas.getContext('2d')!;
      context.drawImage(image, 0, 0);
      const pixels = context.getImageData(0, 0, image.width, image.height).data;
      const seen = new Uint8Array(image.width * image.height);
      const candidates: { left: number; top: number; width: number; height: number }[] = [];
      const queue: number[] = [];
      const visit = (x: number, y: number) => {
        if (
          x < image.width * (pile === 'public' ? 0.2 : 0.55) ||
          x >= image.width * (pile === 'public' ? 0.8 : 0.85) ||
          y < image.height * 0.25 ||
          y >= image.height * 0.75
        )
          return;
        const index = y * image.width + x;
        if (seen[index]) return;
        seen[index] = 1;
        const i = index * 4;
        if (
          pile === 'public'
            ? pixels[i]! > 235 && pixels[i + 1]! > 230 && pixels[i + 2]! > 215
            : pixels[i + 2]! > pixels[i]! && pixels[i]! < 120 && pixels[i + 2]! < 160
        )
          queue.push(index);
      };
      for (let y = Math.ceil(image.height * 0.25); y < image.height * 0.75; y++) {
        for (
          let x = Math.ceil(image.width * (pile === 'public' ? 0.2 : 0.55));
          x < image.width * (pile === 'public' ? 0.8 : 0.85);
          x++
        ) {
          queue.length = 0;
          visit(x, y);
          let left = x,
            right = x,
            top = y,
            bottom = y;
          for (let next = 0; next < queue.length; next++) {
            const index = queue[next]!;
            const px = index % image.width,
              py = Math.floor(index / image.width);
            left = Math.min(left, px);
            right = Math.max(right, px);
            top = Math.min(top, py);
            bottom = Math.max(bottom, py);
            visit(px - 1, py);
            visit(px + 1, py);
            visit(px, py - 1);
            visit(px, py + 1);
          }
          if (right - left >= 8 && bottom - top >= 8)
            candidates.push({ left, top, width: right - left + 1, height: bottom - top + 1 });
        }
      }
      const distance = (r: (typeof candidates)[number]) =>
        Math.hypot(
          r.left + r.width / 2 - image.width * (pile === 'public' ? 0.5 : 0.68),
          r.top + r.height / 2 - image.height / 2,
        );
      candidates.sort((a, b) => distance(a) - distance(b));
      return { face: candidates[0] ?? null, width: image.width, height: image.height };
    },
    { base64: png.toString('base64'), pile },
  );
  expect(bounds.face, `A ${pile} card must be rendered in its table zone`).not.toBeNull();
  const face = bounds.face!;
  return {
    x: field.x + (face.left * field.width) / bounds.width,
    y: field.y + (face.top * field.height) / bounds.height,
    width: (face.width * field.width) / bounds.width,
    height: (face.height * field.height) / bounds.height,
  };
}
export const publicFaceBounds = (page: Page) => cardBounds(page, 'public');
export const discardPileBounds = (page: Page) => cardBounds(page, 'discard');
