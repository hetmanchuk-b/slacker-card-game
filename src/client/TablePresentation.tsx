import { useEffect, useRef, useState } from 'react';
import type { GameSnapshot } from './game-stream.ts';
import { createTableScene } from './table-scene.ts';
import type { TableSeat } from './table-scene.ts';
import { cardLabel } from './DealingView.tsx';

/** Decorative current-state view. All gameplay remains in the existing HTML controls. */
export function TablePresentation({
  view,
  seatId,
}: Readonly<{ view: GameSnapshot; seatId: string }>) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const latest = useRef({ view, seatId });
  const refresh = useRef<() => void>(() => {});
  const [status, setStatus] = useState('Preparing table');
  const [seats, setSeats] = useState<readonly TableSeat[]>([]);
  const [generation, setGeneration] = useState(0);
  useEffect(() => {
    const element = canvas.current!;
    const container = host.current!;
    let current: ReturnType<typeof createTableScene> | null = null;
    let pending: ReturnType<typeof setTimeout> | null = null;
    let active = true;
    let failed = false;
    let visible = false;
    const unavailable = () => {
      if (!active || failed) return;
      failed = true;
      current?.dispose();
      current = null;
      setSeats([]);
      setStatus('Table unavailable — use the HTML card controls below.');
      observer.disconnect();
    };
    const draw = () => {
      if (!active || failed || document.hidden || !visible) return;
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
          setStatus('Table ready');
        } catch {
          unavailable();
        }
      }, 0);
    };
    const observer = new ResizeObserver(draw);
    // Lazy initialization follows exact viewport visibility; HTML gameplay and
    // receipts remain live. Entering the viewport uses only the latest view.
    const visibility = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting);
      if (visible) draw();
      else if (pending !== null) {
        clearTimeout(pending);
        pending = null;
      }
    });
    const lost = (event: Event) => {
      event.preventDefault();
      unavailable();
    };
    element.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', draw);
    observer.observe(container);
    visibility.observe(container);
    refresh.current = draw;
    draw();
    return () => {
      active = false;
      refresh.current = () => {};
      if (pending !== null) clearTimeout(pending);
      observer.disconnect();
      visibility.disconnect();
      element.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', draw);
      current?.dispose();
      current = null;
    };
  }, [generation]);
  useEffect(() => {
    latest.current = { view, seatId };
    refresh.current();
  }, [view, seatId, generation]);
  const state = view.state;
  const unavailable = status.startsWith('Table unavailable');
  return (
    <section
      className="table-presentation"
      data-testid="table-presentation"
      aria-label="Table overview"
    >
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
      <div className="table-field" ref={host} hidden={unavailable}>
        <canvas key={generation} ref={canvas} aria-hidden="true" />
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
        {state?.discardCount ?? 0}. Overview only; use the HTML card controls below.
      </p>
      {!unavailable && state ? (
        <div
          className="table-private-hand"
          data-testid="table-private-hand"
          data-fan={state.own.hand.length <= 8}
          aria-hidden="true"
        >
          {state.own.hand.map((card) => (
            <div className="table-hand-card" key={card.id} title={cardLabel(card)}>
              {cardLabel(card)}
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
