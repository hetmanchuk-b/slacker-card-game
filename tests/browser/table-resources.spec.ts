import { expect } from '@playwright/test';
import { test } from './fixtures.ts';
import { setupGraphical as setup } from './dealing-helpers.ts';

test('partial graphics initialization releases renderer listeners and leaves HTML usable', async ({
  browser,
  origin,
  wall,
}) => {
  const { pages, contexts } = await setup(browser, origin, wall, 2, async (page) => {
    await page.addInitScript(() => {
      const originalContext = HTMLCanvasElement.prototype.getContext;
      Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
        value: function (kind: string, ...args: unknown[]) {
          return kind === '2d' ? null : Reflect.apply(originalContext, this, [kind, ...args]);
        },
      });
      // Observe the browser event-listener lifetime, without reaching into Three.js.
      const listeners = new Set<unknown>();
      Object.assign(window, { tableListenerCount: () => listeners.size });
      const add = HTMLCanvasElement.prototype.addEventListener;
      const remove = HTMLCanvasElement.prototype.removeEventListener;
      HTMLCanvasElement.prototype.addEventListener = function (
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | AddEventListenerOptions,
      ) {
        if (type === 'webglcontextlost') listeners.add(listener);
        return add.call(this, type, listener, options);
      };
      HTMLCanvasElement.prototype.removeEventListener = function (
        type: string,
        listener: EventListenerOrEventListenerObject,
        options?: boolean | EventListenerOptions,
      ) {
        if (type === 'webglcontextlost') listeners.delete(listener);
        return remove.call(this, type, listener, options);
      };
    });
  });
  try {
    const page = pages[0]!;
    await page.getByTestId('table-presentation').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('table-render-status')).toContainText('Table unavailable');
    const count = () =>
      page.evaluate(() =>
        (window as Window & { tableListenerCount?: () => number }).tableListenerCount!(),
      );
    expect(await count()).toBe(1); // Only the mounted fallback's recovery listener remains.
    await expect(page.getByRole('button', { name: 'Draw card', exact: true })).toBeEnabled();
    await page.getByRole('button', { name: 'Disconnect game', exact: true }).click();
    await expect.poll(count).toBe(0);
  } finally {
    await Promise.all(contexts.map((context) => context.close()));
  }
});
