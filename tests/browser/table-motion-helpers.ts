import { expect } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';

/** Check against actual visible physical-card bounds, not the full-field input layer. */
export async function expectPhysicalHandEndpoint(page: Page, overlay: Locator, end: boolean) {
  const cards = await page.getByTestId('table-private-hand').evaluate((hand) => {
    const field = hand
      .closest('.table-presentation')!
      .querySelector('.table-field')!
      .getBoundingClientRect();
    return [...hand.querySelectorAll('.table-hand-card')]
      .map((node) => {
        const r = node.getBoundingClientRect();
        return {
          left: Math.max(r.left, field.left, 0),
          right: Math.min(r.right, field.right, innerWidth),
          top: Math.max(r.top, field.top, 0),
          bottom: Math.min(r.bottom, field.bottom, innerHeight),
        };
      })
      .filter((r) => r.right > r.left && r.bottom > r.top);
  });
  expect(cards.length).toBeGreaterThan(0);
  const point = await overlay.evaluate((node, atEnd) => {
    const animation = node.getAnimations()[0]!;
    const time = animation.currentTime;
    animation.currentTime = atEnd ? Number(animation.effect!.getTiming().duration) : 0;
    const r = node.getBoundingClientRect();
    animation.currentTime = time;
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, end);
  expect(point.x).toBeGreaterThanOrEqual(Math.min(...cards.map((r) => r.left)) - 1);
  expect(point.x).toBeLessThanOrEqual(Math.max(...cards.map((r) => r.right)) + 1);
  expect(point.y).toBeGreaterThanOrEqual(Math.min(...cards.map((r) => r.top)) - 1);
  expect(point.y).toBeLessThanOrEqual(Math.max(...cards.map((r) => r.bottom)) + 1);
}
