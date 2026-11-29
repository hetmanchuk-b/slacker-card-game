import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { PointerEvent, RefObject } from 'react';
import { TableClick } from './table-click.ts';
import type { TableAction } from './table-click.ts';
import type { TableHit } from './table-scene.ts';
import type { CardDragUI } from './use-card-drag.ts';

export function useTableClick(
  pick: (x: number, y: number, minimum: number) => TableHit | null,
  onAction: (action: TableAction) => void,
  cancelRef: RefObject<() => void>,
  enabled: boolean,
  drag: CardDragUI,
) {
  const [press] = useState(() => new TableClick());
  const [hover, setHover] = useState<TableHit | null>(null);
  const capture = useRef<{ element: HTMLElement; pointerId: number } | null>(null);
  const deckPointer = useRef<number | null>(null);
  const release = useCallback(() => {
    const held = capture.current;
    capture.current = null;
    if (held?.element.hasPointerCapture(held.pointerId))
      held.element.releasePointerCapture(held.pointerId);
  }, []);
  const cancel = useCallback(() => {
    press.cancel();
    if (deckPointer.current !== null) drag.cancel();
    deckPointer.current = null;
    release();
    setHover(null);
  }, [press, release, drag.cancel]);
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
      if (e.key === 'Escape' && (press.active || deckPointer.current !== null)) {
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
  const point = (e: PointerEvent<HTMLElement>) => ({
    pointerId: e.pointerId,
    x: e.clientX,
    y: e.clientY,
  });
  const hit = (e: PointerEvent<HTMLElement>) =>
    enabled && !press.blocked
      ? pick(e.clientX, e.clientY, e.pointerType === 'touch' ? 44 : 24)
      : null;
  const deck = drag.source<HTMLElement>(
    { type: 'draw-card' },
    !enabled,
    () => onAction({ type: 'draw-card' }),
    (x, y) => pick(x, y, 24)?.action.type === 'draw-card',
  );
  return {
    cancel,
    hover,
    handlers: {
      onPointerDown: (e: PointerEvent<HTMLElement>) => {
        const target = hit(e);
        if (!target) return;
        if (target.action.type === 'draw-card') {
          deckPointer.current = e.pointerId;
          deck.onPointerDown?.(e);
          return;
        }
        if (!press.begin(target.action, { ...point(e), button: e.button, isPrimary: e.isPrimary }))
          return;
        if (!drag.hold(e.pointerId)) {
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
      onPointerMove: (e: PointerEvent<HTMLElement>) => {
        if (deckPointer.current === e.pointerId) deck.onPointerMove?.(e);
        else {
          press.move(point(e));
          if (!press.active) release();
        }
        setHover(hit(e));
      },
      onPointerUp: (e: PointerEvent<HTMLElement>) => {
        if (deckPointer.current === e.pointerId) {
          deckPointer.current = null;
          deck.onPointerUp?.(e);
          setHover(null);
          return;
        }
        const action = press.finish(point(e), hit(e)?.action ?? null);
        release();
        setHover(null);
        if (action) onAction(action);
      },
      onPointerCancel: cancel,
      onLostPointerCapture: cancel,
      onPointerLeave: () => setHover(null),
      // No click command listener: the native trailing click can never dispatch twice.
    },
  };
}
