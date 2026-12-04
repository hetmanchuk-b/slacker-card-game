import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useTableClick } from './use-table-click.ts';
import type { TableHit, HandTarget } from './table-scene.ts';
import type { GameSnapshot } from './game-stream.ts';
import { createTableScene } from './table-scene.ts';
import type { TableSeat } from './table-scene.ts';
import { cardLabel } from './DealingView.tsx';
import { cardFaceArt } from './card-face-art.ts';
import type { CardDragUI } from './use-card-drag.ts';
import type { TableMotion, TableMove, PickupMove } from './table-motion.ts';

/** Authorized current-state view; mesh input reuses existing client commands. */
export function TablePresentation({
  view,
  updating,
  seatId,
  motion,
  drawEnabled,
  moveEnabled,
  handEnabled = moveEnabled,
  handContribution = false,
  onDraw,
  onStump,
  onPlay,
  drag,
  cancelRef,
  blocked,
  recoveryRef,
  onUnavailable,
}: Readonly<{
  view: GameSnapshot | null;
  updating: boolean;
  seatId: string;
  motion: TableMotion;
  drawEnabled: boolean;
  moveEnabled: boolean;
  handEnabled?: boolean;
  handContribution?: boolean;
  onDraw: () => void;
  onStump: (id: string) => void;
  onPlay: (id: string) => void;
  drag: CardDragUI;
  cancelRef: RefObject<() => void>;
  blocked: boolean;
  recoveryRef: RefObject<() => void>;
  onUnavailable: () => void;
}>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const effects = useRef<HTMLDivElement>(null);
  const latest = useRef({
    view,
    updating,
    seatId,
    drawEnabled,
    moveEnabled,
    handEnabled,
    onUnavailable,
  });
  const [handTargets, setHandTargets] = useState<readonly HandTarget[]>([]);
  const [scrollable, setScrollable] = useState(false);
  const [tablePoint, setTablePoint] = useState({ x: 0, y: 0 });
  const [tableLabel, setTableLabel] = useState({ x: 0, y: 0 });
  const handPick = useRef<(id: string, x: number, y: number) => boolean>(() => false);
  const scrollHand = useRef<(delta: number, index?: number) => void>(() => {});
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
  const [stumpTargets, setStumpTargets] = useState<readonly TableHit[]>([]);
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
      const head = latest.current.view?.head;
      if (
        move &&
        head &&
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
        const anchor = current?.handAnchor();
        if (!anchor) return;
        const point =
          move.type === 'draw' ||
          move.type === 'pickup' ||
          move.type === 'open' ||
          (move.type === 'transfer' && move.seatId === latest.current.seatId)
            ? to
            : from;
        point.x = anchor.x;
        point.y = anchor.y;
      }
      let width = path.width,
        height = path.height;
      if (move.type === 'return') {
        const slot = current?.handTarget(move.card.id);
        if (!slot?.safe || latest.current.view?.state?.own.hand[move.index]?.id !== move.card.id) {
          return;
        }
        from.x = to.x = slot.left + slot.width / 2;
        from.y = to.y = slot.top + slot.height / 2;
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
        const source = cardFaceArt(move.card);
        if (source) {
          const image = new Image();
          image.className = 'card-face-art';
          image.alt = '';
          image.onload = () => {
            image.style.opacity = '1';
          };
          image.onerror = () => {
            image.style.opacity = '0';
          };
          image.src = source;
          card.append(image);
        }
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
      const fromTransform = 'fromTransform' in path ? path.fromTransform : '';
      const toTransform = 'toTransform' in path ? path.toTransform : '';
      const animation = card.animate(
        move.type === 'return'
          ? [
              { transform: 'translate(-50%, -50%)' },
              { transform: 'translate(-50%, calc(-50% - 6px))', offset: 0.35 },
              { transform: 'translate(-50%, -50%)' },
            ]
          : [
              { transform: `translate(-50%, -50%) ${fromTransform}` },
              {
                transform: `translate(calc(-50% + ${to.x - from.x}px), calc(-50% + ${to.y - from.y}px)) ${toTransform}`,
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
      if (latest.current.view) motion.setAvailable(latest.current.view, false);
      cancelMotion();
      // Graphics failure removes the native tray as well as canvas sources.
      drag.cancel();
      input.cancel();
      pick.current = () => null;
      current?.dispose();
      current = null;
      setSeats([]);
      setHandTargets([]);
      setStatus('Table unavailable — use the HTML controls.');
      latest.current.onUnavailable();
      observer.disconnect();
    };
    const draw = () => {
      if (!active) return;
      if (latest.current.updating) stopMotion();
      if (!latest.current.view) {
        // No safe committed display is available (reset or nonordinary source).
        // Clear synchronously rather than retaining a private frame across it.
        if (pending !== null) clearTimeout(pending);
        pending = null;
        stopMotion();
        setSeats(current?.update(null, latest.current.seatId) ?? []);
        setDeckTarget(null);
        setStumpTargets([]);
        setHandTargets([]);
        setScrollable(false);
        painted = null;
        setPaintedView(null);
        return;
      }
      if (
        motionKey !== null &&
        (motion.current?.key !== motionKey ||
          latest.current.view.paused ||
          latest.current.view.hasProcedure)
      )
        stopMotion();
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
        if (!active || failed || document.hidden || !visible || !latest.current.view) return;
        try {
          current ??= createTableScene(element);
          const box = container.getBoundingClientRect();
          current.resize(box.width, box.height);
          setSeats(current.update(latest.current.view, latest.current.seatId));
          setDeckTarget(current.deckTarget());
          setStumpTargets(current.stumpTargets());
          setHandTargets(current.handTargets());
          setScrollable(current.handScrollable());
          setTablePoint(current.tableAnchor());
          setTableLabel(current.tableLabel());
          painted = latest.current.view;
          setPaintedView(painted);
          paintedWidth = box.width;
          paintedHeight = box.height;
          setStatus('Table ready');
          if (!latest.current.updating) {
            motion.setAvailable(latest.current.view, true);
            animateMove();
          }
        } catch {
          unavailable();
        }
      }, 0);
    };
    handPick.current = (id, x, y) => {
      if (
        !active ||
        failed ||
        !visible ||
        document.hidden ||
        painted !== latest.current.view ||
        !current ||
        !latest.current.handEnabled
      )
        return false;
      const box = element.getBoundingClientRect();
      if (box.width !== paintedWidth || box.height !== paintedHeight) return false;
      return current.handAtPoint(id, x - box.left, y - box.top);
    };
    scrollHand.current = (delta, index) => {
      if (!current || failed || !visible) return;
      const id = index === undefined ? null : latest.current.view?.state?.own.hand[index]?.id;
      if (id && current.handTarget(id)?.safe) return;
      drag.cancel();
      input.cancel();
      cancelMotion();
      current.scrollHand(delta, index);
      setHandTargets(current.handTargets());
      setSeats(current.render());
    };
    recoveryRef.current = () => {
      setStatus('Preparing table');
      setGeneration((n) => n + 1);
    };
    const observer = new ResizeObserver(() => {
      if (!active) return;
      input.cancel();
      if (paintedWidth > 0) cancelMotion();
      painted = null;
      setPaintedView(null);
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
        if (latest.current.view) motion.setAvailable(latest.current.view, false);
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
      handPick.current = () => false;
      scrollHand.current = () => {};
      recoveryRef.current = () => {};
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
  }, [generation, input.cancel, drag.cancel, motion, recoveryRef]);
  useLayoutEffect(() => {
    latest.current = {
      view,
      updating,
      seatId,
      drawEnabled,
      moveEnabled,
      handEnabled,
      onUnavailable: latest.current.onUnavailable,
    };
    refresh.current();
  }, [view, updating, seatId, drawEnabled, moveEnabled, handEnabled, generation]);
  useLayoutEffect(() => {
    latest.current.onUnavailable = onUnavailable;
  }, [onUnavailable]);
  const state = view?.state;
  const ordinary = state?.phase === 'round' || state?.phase === 'between-rounds';
  const unavailable = status.startsWith('Table unavailable');
  return (
    <section
      className="table-presentation"
      data-testid="table-presentation"
      aria-label="Table overview"
      inert={blocked || updating}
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
        {!blocked && paintedView === view
          ? stumpTargets.map((target, index) =>
              target.action.type === 'open-stump' ? (
                <button
                  key={target.action.cardId}
                  type="button"
                  className="table-stump-source"
                  data-testid="table-stump-source"
                  aria-label={`Use closed stump ${index + 1}`}
                  disabled={!moveEnabled}
                  {...input.handlers}
                  onClick={(event) => {
                    if (event.detail === 0 && moveEnabled && target.action.type === 'open-stump') {
                      input.cancel();
                      drag.cancel();
                      onStump(target.action.cardId);
                    }
                  }}
                  style={{
                    left: target.left,
                    top: target.top,
                    width: target.width,
                    height: target.height,
                  }}
                >
                  Use closed stump {index + 1}
                </button>
              ) : null,
            )
          : null}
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
              title={
                seat.name ? `${seat.name} · Seat ${seat.number} · ${seat.presence}` : seat.presence
              }
              style={{ left: `${seat.x}%`, top: `${seat.y}%` }}
            >
              {seat.name ? <strong className="table-player-name">{seat.name}</strong> : null}
              <strong className="table-seat-number">
                Seat {seat.number}
                {seat.own ? ' (you)' : ''}
              </strong>
              <span>
                {seat.indicator
                  ? `${seat.indicator} · `
                  : seat.status !== 'active'
                    ? `${seat.status} · `
                    : ''}
                {seat.handCount} cards
              </span>
            </div>
          ))}
          <span className="table-zone table-zone-deck">Deck</span>
          <span
            className="table-zone table-zone-stack"
            style={{ left: tableLabel.x, top: tableLabel.y }}
          >
            Table · bottom→top
          </span>
          <span className="table-zone table-zone-discard">Discard</span>
        </div>
      </div>
      <p data-testid="table-zones">
        Deck: {state?.deckCount ?? 0}; table: {state?.tableCount ?? 0}; discard:{' '}
        {state?.discardCount ?? 0}. Click the deck or your stumps where targets are large enough, or
        use the HTML card controls below.
      </p>
      {!unavailable && state ? (
        <>
          <ol
            ref={!blocked ? drag.tableTarget : undefined}
            aria-hidden="true"
            className="scene-table-drop"
            data-drop-active={drag.dragging?.type === 'play-card'}
            style={{ left: tablePoint.x - 100, top: tablePoint.y - 80 }}
          />
          <ul
            ref={!blocked ? drag.handTarget : undefined}
            className="table-private-hand"
            hidden={blocked}
            data-testid="table-private-hand"
            data-fan={!scrollable}
            data-drop-active={drag.dragging?.type === 'draw-card'}
            aria-label="Your table hand"
          >
            {state.own.hand.map((card, index) => {
              const target = handTargets.find((t) => t.id === card.id);
              const disabled = !handEnabled || paintedView !== view || !target;
              const source = drag.source({ type: 'play-card', cardId: card.id }, disabled, () =>
                onPlay(card.id),
              );
              return (
                <li
                  className="table-hand-card"
                  key={card.id}
                  title={cardLabel(card)}
                  style={{
                    left: target?.left ?? -500,
                    top: target?.top ?? -500,
                    width: target?.width ?? 72,
                    height: target?.height ?? 101,
                    zIndex: index + 1,
                  }}
                >
                  {ordinary || handContribution ? (
                    <button
                      {...source}
                      type="button"
                      aria-label={`${handContribution ? 'Contribute' : 'Play'} ${cardLabel(card)} from table hand`}
                      // A paint-only fence must not evict native keyboard focus.
                      // CardDrag still rejects all dispatch while aria-disabled.
                      disabled={!handEnabled || !target}
                      aria-disabled={disabled || undefined}
                      style={{ clipPath: target?.clip }}
                      onFocus={() => scrollHand.current(0, index)}
                      onPointerDown={(event) => {
                        if (handPick.current(card.id, event.clientX, event.clientY))
                          source.onPointerDown?.(event);
                      }}
                      onClick={(event) => {
                        if (
                          event.detail !== 0 &&
                          !handPick.current(card.id, event.clientX, event.clientY)
                        ) {
                          event.preventDefault();
                          event.stopPropagation();
                          return;
                        }
                        source.onClick?.(event);
                      }}
                    >
                      {handContribution ? 'Contribute' : 'Play'} {cardLabel(card)}
                    </button>
                  ) : (
                    <span className="screen-reader-only">{cardLabel(card)}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {scrollable ? (
            <div className="scene-hand-scroll">
              <button type="button" onClick={() => scrollHand.current(-192)}>
                Earlier cards
              </button>
              <button type="button" onClick={() => scrollHand.current(192)}>
                Later cards
              </button>
            </div>
          ) : null}
        </>
      ) : null}
    </section>
  );
}
