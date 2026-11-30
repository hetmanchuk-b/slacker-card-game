import type { ConnectionState } from './game-connection.ts';
import { cardLabel } from './DealingView.tsx';
import type { CardDragUI } from './use-card-drag.ts';

export function PlayView({
  drag,
  connection,
  busy,
  seatId,
  onTake,
  dropTargets = true,
}: Readonly<{
  drag: CardDragUI;
  connection: ConnectionState;
  busy: boolean;
  seatId: string;
  onTake: () => void;
  dropTargets?: boolean;
}>) {
  const view = connection.view;
  const state = view?.state;
  const ordinary = state?.phase === 'round' || state?.phase === 'between-rounds';
  const seat = (id: string) => `Seat ${(state?.players.findIndex((p) => p.id === id) ?? -1) + 1}`;
  return (
    <section className="play">
      <h4>Table and play</h4>
      {state ? (
        <>
          {state.round ? (
            <p data-testid="round-context">
              Round {state.round.number}; fixed target: {state.round.targetSize}; turn:{' '}
              {seat(state.round.turnSeatId)}.
            </p>
          ) : null}
          {state.leaderId ? (
            <p data-testid="round-leader">Next lead: {seat(state.leaderId)}.</p>
          ) : null}
          <p>Public table, bottom to top:</p>
          <ol
            ref={dropTargets ? drag.tableTarget : undefined}
            className="drag-area"
            data-drop-active={drag.dragging?.type === 'play-card'}
            data-testid="public-table"
          >
            {state.table.map((card, index) => (
              <li key={card.id}>
                {cardLabel(card)}
                {index === 0 ? ' — bottom' : ''}
                {index === state.table.length - 1 ? ' — top' : ''}
              </li>
            ))}
          </ol>
          {ordinary ? (
            <button
              type="button"
              disabled={
                busy ||
                connection.status !== 'observing' ||
                view!.paused ||
                view!.hasProcedure ||
                !state.players.some((p) => p.id === seatId && p.status === 'active')
              }
              onClick={onTake}
            >
              Take bottom card
            </button>
          ) : null}
          <p className="quiet">
            Hand clicks attempt a play; taking removes only the bottom card. The same own-stump
            click may legally open or cause a punishable private peek. There are no turn, beat or
            opening-right hints disabling attempts.
          </p>
        </>
      ) : null}
    </section>
  );
}
