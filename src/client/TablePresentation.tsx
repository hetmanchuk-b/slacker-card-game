import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useTableClick } from './use-table-click.ts';
import type { TableHit } from './table-scene.ts';
import type { GameSnapshot } from './game-stream.ts';
import { createTableScene } from './table-scene.ts';
import type { TableSeat } from './table-scene.ts';
import { cardLabel } from './DealingView.tsx';
import type { CardDragUI } from './use-card-drag.ts';
import type { TableMotion, TableMove, PickupMove } from './table-motion.ts';

/** Authorized current-state view; mesh input reuses existing client commands. */
export function TablePresentation({
  view,
  seatId,
  motion,
  drawEnabled,
  moveEnabled,
  onDraw,
  onStump,
  onPlay,
  drag,
  cancelRef,
}: Readonly<{
  view: GameSnapshot;
  seatId: string;
  motion: TableMotion;
  drawEnabled: boolean;
  moveEnabled: boolean;
  onDraw: () => void;
  onStump: (id: string) => void;
  onPlay: (id: string) => void;
  drag: CardDragUI;
  cancelRef: RefObject<() => void>;
}>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const effects = useRef<HTMLDivElement>(null);
  const latest = useRef({ view, seatId, drawEnabled, moveEnabled });
  const pick = useRef<(x: number, y: number, minimum: number) => TableHit | null>(() => null);
  const input = useTableClick(
    (x, y, minimum) => pick.current(x, y, minimum),
    (action) => (action.type === 'draw-card' ? onDraw() : onStump(action.cardId)),
    cancelRef,
    drawEnabled || moveEnabled,
    drag,
  );
  const refresh = useRef<() => void>(() => {});
  const [status, setStatus] = useState('Preparing table');
  const [seats, setSeats] = useState<readonly TableSeat[]>([]);
  const [paintedView, setPaintedView] = useState<GameSnapshot | null>(null);
  const [deckTarget, setDeckTarget] = useState<TableHit | null>(null);
  const [generation, setGeneration] = useState(0);
  useEffect(() => {
    const element = canvas.current!;
    const container = host.current!;
    let current: ReturnType<typeof createTableScene> | null = null;
    let pending: ReturnType<typeof setTimeout> | null = null;
    let active = true;
    let failed = false;
    let visible = false;
    let visibilityKnown = false;
    let painted: GameSnapshot | null = null;
    let paintedWidth = 0;
    let paintedHeight = 0;
    let animations: Animation[] = [];
    let motionKey: string | null = null;
    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const stopMotion = () => {
      for (const animation of animations) {
        animation.onfinish = null;
        animation.cancel();
      }
      animations = [];
      if (motionKey !== null) motion.consume(motionKey);
      motionKey = null;
      effects.current?.replaceChildren();
    };
    const cancelMotion = () => {
      // A retiring table can become nonvisible during an action/state gap.
      // Consume its current overlay, not the next baseline's pending draw.
      const move = motion.current;
      const head = latest.current.view.head;
      if (
        move &&
        move.head.gameId === head.gameId &&
        move.head.branchId === head.branchId &&
        move.head.version === head.version
      )
        motion.consume(move.key);
      stopMotion();
    };
    const animateEffect = (move: TableMove | PickupMove) => {
      const layer = effects.current;
      const path =
        move.type === 'draw'
          ? current?.dealingPath(move.seatId, move.destination)
          : move.type === 'pickup'
            ? current?.pickupPath(move.seatId, move.tableSize)
            : move.type === 'open'
              ? current?.openingPath(move.seatId, move.stumpCount, move.index)
              : move.type === 'transfer'
                ? current?.transferPath(move.fromSeatId, move.seatId)
                : move.type === 'discard'
                  ? current?.discardPath()
                  : current?.playPath(move.seatId, move.card.id);
      if (!layer || !path) return;
      if (
        move.type === 'transfer' &&
        move.seatId !== latest.current.seatId &&
        move.fromSeatId !== latest.current.seatId
      )
        return;
      const field = container.getBoundingClientRect();
      const box = layer.getBoundingClientRect();
      const from = { ...path.from };
      const to = { ...path.to };
      if (
        move.type !== 'discard' &&
        (move.seatId === latest.current.seatId ||
          (move.type === 'transfer' && move.fromSeatId === latest.current.seatId)) &&
        (move.type !== 'draw' || move.destination === 'hand')
      ) {
        const tray = layer.parentElement
          ?.querySelector('.table-private-hand')
          ?.getBoundingClientRect();
        if (!tray) return;
        const point =
          move.type === 'draw' ||
          move.type === 'pickup' ||
          move.type === 'open' ||
          (move.type === 'transfer' && move.seatId === latest.current.seatId)
            ? to
            : from;
        point.x = tray.left + tray.width / 2 - field.left;
        point.y = tray.top + Math.min(tray.height / 2, 50) - field.top;
      }
      let width = path.width,
        height = path.height;
      if (move.type === 'return') {
        const slot = layer.parentElement
          ?.querySelectorAll('.table-hand-card')
          .item(move.index)
          ?.getBoundingClientRect();
        if (
          !slot ||
          latest.current.view.state?.own.hand[move.index]?.id !== move.card.id ||
          slot.right <= 0 ||
          slot.left >= innerWidth ||
          slot.bottom <= 0 ||
          slot.top >= innerHeight
        ) {
          return;
        }
        from.x = to.x = slot.left + slot.width / 2 - field.left;
        from.y = to.y = slot.top + slot.height / 2 - field.top;
        width = slot.width;
        height = slot.height;
      }
      const card = document.createElement('div');
      const kind = move.type === 'draw' ? 'dealing' : move.type;
      card.className = `table-motion-card table-${kind}-card`;
      card.dataset.testid = `table-${kind}-card`;
      const back =
        move.type === 'draw' ||
        move.type === 'discard' ||
        ((move.type === 'pickup' || move.type === 'open') &&
          move.seatId !== latest.current.seatId) ||
        (move.type === 'open' && move.card === null);
      card.dataset.face = back ? 'back' : 'front';
      if (move.type === 'draw') card.dataset.destination = move.destination;
      else if (move.type === 'discard') card.dataset.count = String(move.count);
      else if (!back && move.card) {
        card.textContent = cardLabel(move.card);
        card.dataset.suit = move.card.face.suit;
      }
      if (path.seat !== null) card.dataset.seat = String(path.seat);
      card.setAttribute('aria-hidden', 'true');
      card.style.left = `${field.left - box.left + from.x}px`;
      card.style.top = `${field.top - box.top + from.y}px`;
      card.style.width = `${width}px`;
      card.style.height = `${height}px`;
      if (!back) {
        card.style.fontSize = `${width * 0.2}px`;
        card.style.padding = `${width * 0.03}px`;
        card.style.borderWidth = `${width * 0.03}px`;
      }
      if (typeof card.animate !== 'function') return;
      layer.append(card);
      const animation = card.animate(
        move.type === 'return'
          ? [
              { transform: 'translate(-50%, -50%)' },
              { transform: 'translate(-50%, calc(-50% - 6px))', offset: 0.35 },
              { transform: 'translate(-50%, -50%)' },
            ]
          : [
              { transform: 'translate(-50%, -50%)' },
              {
                transform: `translate(calc(-50% + ${to.x - from.x}px), calc(-50% + ${to.y - from.y}px))`,
              },
            ],
        {
          duration: move.type === 'return' ? 120 : move.type === 'discard' ? 180 : 220,
          easing: 'ease-out',
          fill: 'both',
        },
      );
      animations.push(animation);
      animation.onfinish = () => {
        if (animations.every((running) => running.playState === 'finished')) stopMotion();
      };
    };
    const animateMove = () => {
      const move = motion.current;
      if (!move || motionKey === move.key) return;
      stopMotion();
      motionKey = move.key;
      if (!motionPreference.matches) {
        animateEffect(move);
        for (const pickup of move.pickups ?? []) animateEffect(pickup);
        if (move.discard)
          animateEffect({
            type: 'discard',
            count: move.discard,
            key: move.key,
            head: move.head,
            seatId: move.seatId,
          });
        for (const transfer of move.transfers ?? [])
          animateEffect({
            type: 'transfer',
            key: move.key,
            head: transfer.head,
            seatId: transfer.toSeatId,
            fromSeatId: transfer.fromSeatId,
            card: transfer.card,
          });
      }
      if (animations.length === 0) stopMotion();
    };
    pick.current = (x, y, minimum) => {
      if (
        !active ||
        failed ||
        !visible ||
        document.hidden ||
        !current ||
        painted !== latest.current.view
      )
        return null;
      const box = element.getBoundingClientRect();
      if (box.width !== paintedWidth || box.height !== paintedHeight) return null;
      for (const label of container.querySelectorAll('.table-seat, .table-zone')) {
        const r = label.getBoundingClientRect();
        if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return null;
      }
      const hit = current.pick(x - box.left, y - box.top, minimum);
      if (
        !hit ||
        !(hit.action.type === 'draw-card' ? latest.current.drawEnabled : latest.current.moveEnabled)
      )
        return null;
      return hit;
    };
    const unavailable = () => {
      if (!active || failed) return;
      failed = true;
      motion.setAvailable(latest.current.view, false);
      cancelMotion();
      // Graphics failure removes the native tray as well as canvas sources.
      drag.cancel();
      input.cancel();
      pick.current = () => null;
      current?.dispose();
      current = null;
      setSeats([]);
      setStatus('Table unavailable — use the HTML card controls below.');
      observer.disconnect();
    };
    const draw = () => {
      if (
        motionKey !== null &&
        (motion.current?.key !== motionKey ||
          latest.current.view.paused ||
          latest.current.view.hasProcedure)
      )
        stopMotion();
      if (!active) return;
      if (failed || document.hidden || (visibilityKnown && !visible)) {
        motion.setAvailable(latest.current.view, false);
        cancelMotion();
        return;
      }
      if (!visible) return;
      if (pending !== null) clearTimeout(pending);
      // Coalesce publications outside React's layout/receipt work. StrictMode's
      // first setup is canceled before it can allocate a second WebGL renderer.
      pending = setTimeout(() => {
        pending = null;
        if (!active || failed || document.hidden || !visible) return;
        try {
          current ??= createTableScene(element);
          const box = container.getBoundingClientRect();
          current.resize(box.width, box.height);
          setSeats(current.update(latest.current.view, latest.current.seatId));
          setDeckTarget(current.deckTarget());
          painted = latest.current.view;
          setPaintedView(painted);
          paintedWidth = box.width;
          paintedHeight = box.height;
          setStatus('Table ready');
          motion.setAvailable(latest.current.view, true);
          animateMove();
        } catch {
          unavailable();
        }
      }, 0);
    };
    const observer = new ResizeObserver(() => {
      if (!active) return;
      input.cancel();
      if (paintedWidth > 0) cancelMotion();
      painted = null;
      draw();
    });
    // Lazy initialization follows exact viewport visibility; HTML gameplay and
    // receipts remain live. Entering the viewport uses only the latest view.
    const visibility = new IntersectionObserver((entries) => {
      if (!active) return;
      visibilityKnown = true;
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) draw();
      else {
        input.cancel();
        motion.setAvailable(latest.current.view, false);
        cancelMotion();
        if (pending !== null) {
          clearTimeout(pending);
          pending = null;
        }
      }
    });
    const lost = (event: Event) => {
      event.preventDefault();
      unavailable();
    };
    const hidden = () => {
      if (document.hidden) cancelMotion();
      else draw();
    };
    element.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', hidden);
    window.addEventListener('resize', cancelMotion);
    motionPreference.addEventListener('change', cancelMotion);
    observer.observe(container);
    visibility.observe(container);
    refresh.current = draw;
    draw();
    return () => {
      active = false;
      pick.current = () => null;
      input.cancel();
      stopMotion();
      refresh.current = () => {};
      if (pending !== null) clearTimeout(pending);
      observer.disconnect();
      visibility.disconnect();
      element.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', hidden);
      window.removeEventListener('resize', cancelMotion);
      motionPreference.removeEventListener('change', cancelMotion);
      current?.dispose();
      current = null;
    };
  }, [generation, input.cancel, drag.cancel, motion]);
  useLayoutEffect(() => {
    latest.current = { view, seatId, drawEnabled, moveEnabled };
    refresh.current();
  }, [view, seatId, drawEnabled, moveEnabled, generation]);
  const state = view.state;
  const ordinary = state?.phase === 'round' || state?.phase === 'between-rounds';
  const unavailable = status.startsWith('Table unavailable');
  return (
    <section
      className="table-presentation"
      data-testid="table-presentation"
      aria-label="Table overview"
    >
      <div ref={effects} className="table-motion-effects" aria-hidden="true" />
      <h4>At the table</h4>
      <p data-testid="table-render-status">{status}</p>
      {unavailable ? (
        <button
          type="button"
          onClick={() => {
            setStatus('Preparing table');
            setGeneration((n) => n + 1);
          }}
        >
          Restore table graphics
        </button>
      ) : null}
      <div className="table-field" ref={host} hidden={unavailable} aria-busy={paintedView !== view}>
        <canvas
          key={generation}
          ref={canvas}
          aria-hidden="true"
          {...input.handlers}
          style={{ cursor: input.hover ? 'pointer' : 'auto' }}
        />
        {drawEnabled &&
        paintedView === view &&
        deckTarget &&
        deckTarget.width >= 24 &&
        deckTarget.height >= 24 ? (
          <div
            className="table-deck-source"
            aria-hidden="true"
            data-testid="table-deck-source"
            data-touch-safe={deckTarget.width >= 44 && deckTarget.height >= 44}
            {...input.handlers}
            style={{
              left: deckTarget.left,
              top: deckTarget.top,
              width: deckTarget.width,
              height: deckTarget.height,
            }}
          />
        ) : null}
        {input.hover ? (
          <div
            className="table-hover"
            aria-hidden="true"
            style={{
              left: input.hover.left,
              top: input.hover.top,
              width: input.hover.width,
              height: input.hover.height,
            }}
          />
        ) : null}
        <div className="table-seat-labels" aria-hidden="true">
          {seats.map((seat) => (
            <div
              key={seat.number}
              className="table-seat"
              data-testid="table-seat"
              data-position={seat.position}
              data-indicator={seat.indicator || undefined}
              title={seat.presence}
              style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
            >
              <strong>
                Seat {seat.number}
                {seat.own ? ' (you)' : ''}
              </strong>
              <span>{seat.indicator || seat.status}</span>
            </div>
          ))}
          <span className="table-zone table-zone-deck">Deck</span>
          <span className="table-zone table-zone-stack">Table · bottom → top</span>
          <span className="table-zone table-zone-discard">Discard</span>
        </div>
      </div>
      <p data-testid="table-zones">
        Deck: {state?.deckCount ?? 0}; table: {state?.tableCount ?? 0}; discard:{' '}
        {state?.discardCount ?? 0}. Click the deck or your stumps where targets are large enough, or
        use the HTML card controls below.
      </p>
      {!unavailable && state ? (
        <div
          className="table-private-hand"
          data-testid="table-private-hand"
          data-fan={state.own.hand.length <= 8}
          role="group"
          aria-label="Your table hand"
        >
          {state.own.hand.map((card) => (
            <div className="table-hand-card" key={card.id} title={cardLabel(card)}>
              {ordinary ? (
                <button
                  type="button"
                  aria-label={`Play ${cardLabel(card)} from table hand`}
                  disabled={!moveEnabled}
                  {...drag.source({ type: 'play-card', cardId: card.id }, !moveEnabled, () =>
                    onPlay(card.id),
                  )}
                >
                  Play {cardLabel(card)}
                </button>
              ) : (
                <span aria-hidden="true">{cardLabel(card)}</span>
              )}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
