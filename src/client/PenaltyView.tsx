import { useId } from 'react';
import type { ConnectionState } from './game-connection.ts';
import { cardLabel } from './DealingView.tsx';
import { RemainingTime, useRemainingTime } from './RemainingTime.tsx';

const notes = {
  none: '',
  pending: 'Response awaiting confirmation.',
  accepted:
    'Response accepted. Only the current server state confirms a reservation or completion.',
  rejected:
    'Response technically rejected. Inspect the current procedure before another deliberate attempt.',
  uncertain:
    'Response outcome uncertain. Reconnect to inspect the current procedure. No response is automatically retried.',
} as const;
export function PenaltyView({
  connection,
  seatId,
  busy,
  handInput = false,
  onSelect,
  onRespond,
}: Readonly<{
  connection: ConnectionState;
  seatId: string;
  busy: boolean;
  handInput?: boolean;
  onSelect: (cardId: string | null) => void;
  onRespond: (cardId: string | null) => void;
}>) {
  const view = connection.view;
  const penalty = view?.penalty;
  const remaining = useRemainingTime(penalty?.timer ?? null);
  const labelId = useId();
  const selectId = useId();
  const instructionId = useId();
  const players = view?.state?.players;
  const seat = (id: string) => {
    const index = players?.findIndex((p) => p.id === id) ?? -1;
    const name = players?.[index]?.name;
    return `Seat ${index + 1}${name ? ` — ${name}` : ''}`;
  };
  const eligible = !!penalty?.eligibleSeatIds.includes(seatId);
  const disabled =
    busy ||
    connection.status !== 'observing' ||
    !!view?.paused ||
    !!penalty?.timer.paused ||
    remaining <= 0;
  const hand = view?.state?.own.hand ?? [];
  return (
    <section className="penalty">
      <h4 id={labelId}>Penalty contribution</h4>
      <p role="status" data-testid="penalty-result">
        {notes[connection.penaltyStatus]}
      </p>
      {penalty ? (
        <div data-testid="penalty-procedure">
          <p className="penalty-recipient" data-testid="penalty-recipient">
            <strong>{seat(penalty.recipientId)} receives a penalty.</strong>{' '}
            <span>Reason: {penalty.reason.replaceAll('-', ' ')}.</span>
          </p>
          <RemainingTime remainingMs={remaining} paused={penalty.timer.paused} />
          <p className="quiet" id={instructionId}>
            {eligible && penalty.ownResponse === null
              ? hand.length < 2
                ? handInput
                  ? 'You cannot donate a card. Choose Reject to refuse.'
                  : 'You cannot donate a card. Refuse below.'
                : handInput
                  ? 'Click a card in your hand to contribute an undesirable card, or Reject to refuse.'
                  : 'Choose an undesirable hand card or refuse.'
              : 'Wait for the server to complete this procedure.'}{' '}
            A choice reserves the card; transfers happen only when the server completes the
            procedure. Silence becomes refusal at the server deadline.
          </p>
          <p data-testid="own-reservation">
            {penalty.ownResponse?.type === 'card'
              ? `Reserved by you: ${cardLabel(penalty.ownResponse.card)}. Still in your hand until completion.`
              : penalty.ownResponse?.type === 'refuse'
                ? 'Your refusal is confirmed.'
                : ''}
          </p>
          {eligible && penalty.ownResponse === null ? (
            <>
              {!handInput ? (
                <form
                  method="post"
                  aria-labelledby={labelId}
                  onSubmit={(event) => {
                    event.preventDefault();
                    if (connection.selectedCardId !== null) onRespond(connection.selectedCardId);
                  }}
                >
                  <fieldset disabled={disabled || hand.length < 2}>
                    <legend>Reserve one of your hand cards</legend>
                    <label htmlFor={selectId}>Card to reserve (required)</label>
                    <select
                      id={selectId}
                      name="cardId"
                      required
                      value={connection.selectedCardId ?? ''}
                      onChange={(event) => onSelect(event.currentTarget.value || null)}
                    >
                      <option value="">Choose a hand card</option>
                      {hand.length >= 2
                        ? hand.map((card) => (
                            <option key={card.id} value={card.id}>
                              {cardLabel(card)}
                            </option>
                          ))
                        : null}
                    </select>
                    <button type="submit">Reserve selected card</button>
                  </fieldset>
                </form>
              ) : null}
              {hand.length < 2 ? (
                <p>
                  {hand.length === 0
                    ? 'Your hand is empty.'
                    : 'Your last hand card cannot be donated.'}{' '}
                  Closed stumps cannot be donated. You can still refuse.
                </p>
              ) : null}
              <div className={handInput ? 'penalty-actions' : undefined}>
                <button
                  type="button"
                  className={handInput ? 'penalty-reject' : undefined}
                  aria-describedby={instructionId}
                  disabled={disabled}
                  onClick={() => onRespond(null)}
                >
                  {handInput ? 'Reject' : 'Refuse contribution'}
                </button>
              </div>
            </>
          ) : (
            <p>
              {eligible
                ? 'Your response is recorded; wait for completion.'
                : penalty.recipientId === seatId
                  ? 'You receive this penalty. Waiting for other participants to respond.'
                  : 'You do not respond to this penalty.'}
            </p>
          )}
        </div>
      ) : null}
    </section>
  );
}
