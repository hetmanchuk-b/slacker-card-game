# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: table-stump.spec.ts >> projected off-turn legal opening uses the chosen old own slot, only owner face and immediate committed hand without replay
- Location: tests\browser\table-stump.spec.ts:29:1

# Error details

```
Error: expect(received).toBeGreaterThan(expected)

Expected: > 0
Received:   0
```

# Test source

```ts
  1  | import { expect } from '@playwright/test';
  2  | import type { Locator, Page } from '@playwright/test';
  3  | 
  4  | /** Check against actual visible physical-card bounds, not the full-field input layer. */
  5  | export async function expectPhysicalHandEndpoint(page: Page, overlay: Locator, end: boolean) {
  6  |   const cards = await page.getByTestId('table-private-hand').evaluate((hand) => {
  7  |     const field = hand
  8  |       .closest('.table-presentation')!
  9  |       .querySelector('.table-field')!
  10 |       .getBoundingClientRect();
  11 |     return [...hand.querySelectorAll('.table-hand-card')]
  12 |       .map((node) => {
  13 |         const r = node.getBoundingClientRect();
  14 |         return {
  15 |           left: Math.max(r.left, field.left, 0),
  16 |           right: Math.min(r.right, field.right, innerWidth),
  17 |           top: Math.max(r.top, field.top, 0),
  18 |           bottom: Math.min(r.bottom, field.bottom, innerHeight),
  19 |         };
  20 |       })
  21 |       .filter((r) => r.right > r.left && r.bottom > r.top);
  22 |   });
> 23 |   expect(cards.length).toBeGreaterThan(0);
     |                        ^ Error: expect(received).toBeGreaterThan(expected)
  24 |   const point = await overlay.evaluate((node, atEnd) => {
  25 |     const animation = node.getAnimations()[0]!;
  26 |     const time = animation.currentTime;
  27 |     animation.currentTime = atEnd ? Number(animation.effect!.getTiming().duration) : 0;
  28 |     const r = node.getBoundingClientRect();
  29 |     animation.currentTime = time;
  30 |     return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  31 |   }, end);
  32 |   expect(point.x).toBeGreaterThanOrEqual(Math.min(...cards.map((r) => r.left)) - 1);
  33 |   expect(point.x).toBeLessThanOrEqual(Math.max(...cards.map((r) => r.right)) + 1);
  34 |   expect(point.y).toBeGreaterThanOrEqual(Math.min(...cards.map((r) => r.top)) - 1);
  35 |   expect(point.y).toBeLessThanOrEqual(Math.max(...cards.map((r) => r.bottom)) + 1);
  36 | }
  37 | 
```