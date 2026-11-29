import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';
import { TableClick } from './table-click.ts';
import type { TableAction } from './table-click.ts';
import type { TableHit } from './table-scene.ts';

export function useTableClick(
  pick: (x: number, y: number, minimum: number) => TableHit | null,
  onAction: (action: TableAction) => void,
  cancelRef: RefObject<() => void>,
  enabled: boolean,
  hold: (pointerId: number) => boolean,
) {
  const [press] = useState(() => new TableClick());
  const [hover, setHover] = useState<TableHit | null>(null);
  const capture = useRef<{ element: HTMLCanvasElement; pointerId: number } | null>(null);
  const release = useCallback(() => {
    const held = capture.current;
    capture.current = null;
    if (held?.element.hasPointerCapture(held.pointerId))
      held.element.releasePointerCapture(held.pointerId);
  }, []);
  const cancel = useCallback(() => {
    press.cancel();
    release();
    setHover(null);
  }, [press, release]);
  useLayoutEffect(() => {
    cancelRef.current = cancel;
    return () => {
      cancelRef.current = () => {};
      cancel();
    };
  }, [cancelRef, cancel]);
  useLayoutEffect(() => {
    if (!enabled) cancel();
  }, [enabled, cancel]);
  useEffect(() => {
    const down = (e: globalThis.PointerEvent) => {
      press.press(e.pointerId);
      if (!press.active) release();
    };
    const end = (e: globalThis.PointerEvent) => {
      if (e.type === 'pointercancel') cancel();
      press.end(e.pointerId);
    };
    const hidden = () => {
      if (document.hidden) cancel();
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && press.active) {
        e.preventDefault();
        cancel();
      }
    };
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('pointerup', end, true);
    document.addEventListener('pointercancel', end, true);
    document.addEventListener('visibilitychange', hidden);
    document.addEventListener('keydown', key);
    window.addEventListener('blur', cancel);
    window.addEventListener('resize', cancel);
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('pointerup', end, true);
      document.removeEventListener('pointercancel', end, true);
      document.removeEventListener('visibilitychange', hidden);
      document.removeEventListener('keydown', key);
      window.removeEventListener('blur', cancel);
      window.removeEventListener('resize', cancel);
      cancel();
      press.reset();
    };
  }, [press, release, cancel]);
  const point = (e: PointerEvent<HTMLCanvasElement>) => ({
    pointerId: e.pointerId,
    x: e.clientX,
    y: e.clientY,
  });
  const hit = (e: PointerEvent<HTMLCanvasElement>) =>
    enabled && !press.blocked
      ? pick(e.clientX, e.clientY, e.pointerType === 'touch' ? 44 : 24)
      : null;
  return {
    cancel,
    hover,
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLCanvasElement>) => {
        const target = hit(e);
        if (
          !target ||
          !press.begin(target.action, { ...point(e), button: e.button, isPrimary: e.isPrimary })
        )
          return;
        if (!hold(e.pointerId)) {
          cancel();
          return;
        }
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
          capture.current = { element: e.currentTarget, pointerId: e.pointerId };
        } catch {
          cancel();
        }
      },
      onPointerMove: (e: PointerEvent<HTMLCanvasElement>) => {
        press.move(point(e));
        if (!press.active) release();
        setHover(hit(e));
      },
      onPointerUp: (e: PointerEvent<HTMLCanvasElement>) => {
        const action = press.finish(point(e), hit(e)?.action ?? null);
        release();
        setHover(null);
        if (action) onAction(action);
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onPointerLeave: () => setHover(null),
      // No click listener: the native trailing pointer click can never dispatch twice.
    },
  };
}
