import type { ConnectionState } from './game-connection.ts';
import { cardLabel } from './DealingView.tsx';

const draws = {
  none: '',
  pending: 'Draw awaiting confirmation.',
  played: 'Draw accepted.',
  violation: 'Draw accepted as an in-game violation; punishment is queued.',
  rejected: 'Draw technically rejected; no accepted action was confirmed.',
  uncertain:
    'Draw outcome uncertain. Reconnect to inspect current state before a deliberate new attempt. No draw is automatically retried.',
} as const;
const moves = {
  none: '',
  pending: 'Move awaiting confirmation.',
  played: 'Move accepted.',
  violation: 'Move accepted as an in-game violation.',
  rejected:
    'Move technically rejected; inspect the current state before another deliberate attempt.',
  uncertain:
    'Move outcome uncertain. Reconnect to inspect current state; no move is automatically retried.',
} as const;
/** No presentation-owned disclosure state or clocks: closing a panel cannot retain/reopen a face. */
export function GameFeedback({
  connection,
  dismissPeek,
}: {
  connection: ConnectionState;
  dismissPeek: () => void;
}) {
  const view = connection.view;
  const players = view?.state?.players;
  const seat = (id: string) => `Seat ${(players?.findIndex((p) => p.id === id) ?? -1) + 1}`;
  const draw = connection.draw;
  return (
    <div className="game-feedback" aria-label="Current game feedback">
      <p role="status" data-testid="draw-result">
        {draws[connection.drawStatus]}
      </p>
      <p role="status" data-testid="draw-actor">
        {draw && players
          ? `${seat(draw.seatId)} ${draw.rejected ? 'attempted an out-of-turn draw; no card kept.' : `drew a ${draw.destination === 'stump' ? 'closed stump' : 'hand card'}.`}`
          : ''}
      </p>
      {view?.initialRecipientNotice ? (
        <p className="notice" data-testid="initial-recipient">
          You are the initial recipient. Take the first card.
        </p>
      ) : null}
      {view?.reveal ? (
        <p className="notice" data-testid="final-reveal">
          Final card: {cardLabel(view.reveal.card)}. Remember it; this public display is temporary.
        </p>
      ) : null}
      <p role="status" data-testid="move-result">
        {moves[connection.moveStatus]}
      </p>
      <div role="status" data-testid="play-observations">
        {connection.playObservations.length ? (
          <ul>
            {connection.playObservations.map((o, index) => (
              <li key={index}>
                {o.type === 'card-played'
                  ? `${seat(o.seatId)} played ${cardLabel(o.card)}.`
                  : o.type === 'bottom-taken'
                    ? `${seat(o.seatId)} ${o.automatic ? 'automatically took' : 'took'} bottom ${cardLabel(o.card)}.`
                    : o.type === 'stump-opened'
                      ? `${seat(o.seatId)} opened a stump${o.card ? `: ${cardLabel(o.card)}` : ''}.`
                      : `${seat(o.seatId)} violation: ${o.reason}.`}
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div data-testid="penalty-transfers" role="status">
        {players && connection.transfers.length ? (
          <ul>
            {connection.transfers.map((t) => (
              <li key={t.card.id}>
                {seat(t.fromSeatId)} transferred {cardLabel(t.card)} to {seat(t.toSeatId)}.
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      {connection.peek ? (
        <div className="notice" data-testid="fresh-peek">
          <p role="status">
            Private stump peek: {cardLabel(connection.peek.card)}. The stump has not moved.
          </p>
          <button type="button" onClick={dismissPeek}>
            Dismiss private peek
          </button>
        </div>
      ) : null}
      {connection.rollbackNotice ? (
        <p role="status" data-testid="rollback-notice">
          Owner rollback by {connection.rollbackNotice.actorId}: before branch{' '}
          {connection.rollbackNotice.target.expected.branch}, action{' '}
          {connection.rollbackNotice.target.beforeActionVersion}; restored branch{' '}
          {connection.rollbackNotice.head.branch}, action {connection.rollbackNotice.head.version}.
          Human knowledge is not erased.
        </p>
      ) : null}
    </div>
  );
}
