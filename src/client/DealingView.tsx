import type { ConnectionState } from './game-connection.ts';
import type { Card } from './game-stream.ts';
import type { CardDragUI } from './use-card-drag.ts';

export function cardLabel(card: Card) {
  const rank = card.face.rank;
  return `${rank === 11 ? 'Jack' : rank === 12 ? 'Queen' : rank === 13 ? 'King' : rank === 14 ? 'Ace' : rank} of ${card.face.suit}`;
}
export function DealingView({
  drag,
  connection,
  busy,
  onDraw,
  onPlay,
  onStump,
  seatId,
  dropTargets = true,
}: Readonly<{
  drag: CardDragUI;
  connection: ConnectionState;
  busy: boolean;
  onDraw: () => void;
  onPlay: (cardId: string) => void;
  onStump: (cardId: string) => void;
  seatId: string;
  dropTargets?: boolean;
}>) {
  const view = connection.view;
  const state = view?.state;
  const blocked =
    busy ||
    connection.status !== 'observing' ||
    !!view?.paused ||
    !!view?.hasProcedure ||
    !state?.players.some((p) => p.id === seatId && p.status === 'active') ||
    state.phase === 'finished';
  const ordinary = state?.phase === 'round' || state?.phase === 'between-rounds';
  return (
    <section className="dealing">
      <h4>Cards and dealing</h4>
      {state && view ? (
        <>
          <p>
            Deck cards remaining: <span data-testid="deck-count">{state.deckCount}</span>
          </p>
          {state.phase === 'dealing' ? (
            <>
              <button
                type="button"
                disabled={
                  busy || connection.status !== 'observing' || view.paused || view.hasProcedure
                }
                {...drag.source(
                  { type: 'draw-card' },
                  busy || connection.status !== 'observing' || view.paused || view.hasProcedure,
                  onDraw,
                )}
              >
                Draw card
              </button>
              <p className="quiet">
                Take one card by clicking the face-down deck. Follow actual draws clockwise; an
                out-of-turn attempt is permitted and punishable.
              </p>
            </>
          ) : null}
          <h5>Your hand</h5>
          <ul
            ref={dropTargets ? drag.handTarget : undefined}
            className="cards drag-area"
            data-drop-active={drag.dragging?.type === 'draw-card'}
            data-testid="own-hand"
          >
            {state.own.hand.map((card) => (
              <li key={card.id}>
                {ordinary ? (
                  <button
                    type="button"
                    disabled={blocked}
                    {...drag.source({ type: 'play-card', cardId: card.id }, blocked, () =>
                      onPlay(card.id),
                    )}
                  >
                    Play {cardLabel(card)}
                  </button>
                ) : (
                  cardLabel(card)
                )}
              </li>
            ))}
          </ul>
          <h5>Your closed stumps</h5>
          <ul data-testid="own-stumps">
            {state.own.stumps.map((id, index) => (
              <li key={id}>
                <button type="button" disabled={blocked || !ordinary} onClick={() => onStump(id)}>
                  Use closed stump {index + 1}
                </button>{' '}
                — face down
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
