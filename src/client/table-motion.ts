import type { ConnectionState, PlayAttempt } from './game-connection.ts';
import type { Card, Draw, GameSnapshot, Transfer } from './game-stream.ts';

type Baseline = Readonly<{
  head: GameSnapshot['head'];
  dealing: boolean;
  playing: boolean;
  penaltyRecipient: string | null;
  tableSize: number;
  tableIds: readonly string[];
  targetSize: number | null;
  discardCount: number;
  ownStumps: readonly string[];
  stumps: readonly Readonly<{ id: string; stumpCount: number }>[];
}>;
export type PickupMove = Readonly<{
  type: 'pickup';
  seatId: string;
  card: Card;
  tableSize: number;
}>;
type MoveIdentity = Readonly<{
  head: GameSnapshot['head'];
  key: string;
  seatId: string;
  pickups?: readonly PickupMove[];
  transfers?: readonly Transfer[];
  discard?: number;
}>;
export type TableMove = MoveIdentity &
  (
    | Readonly<{ type: 'draw'; destination: 'hand' | 'stump' }>
    | Readonly<{ type: 'play'; card: Card }>
    | Readonly<{ type: 'pickup'; card: Card; tableSize: number }>
    | Readonly<{ type: 'open'; card: Card | null; index: number | null; stumpCount: number }>
    | Readonly<{ type: 'transfer'; fromSeatId: string; card: Card }>
    | Readonly<{ type: 'discard'; count: number }>
    | Readonly<{ type: 'return'; card: Card; index: number }>
  );
type Pending = MoveIdentity &
  Readonly<{ before: Baseline }> &
  (
    | Readonly<{ type: 'draw'; destination: 'hand' | 'stump' }>
    | Readonly<{ type: 'play'; card: Card }>
    | Readonly<{ type: 'pickup'; card: Card; tableSize: number }>
    | Readonly<{ type: 'open'; card: Card | null; index: number | null; stumpCount: number }>
    | Readonly<{ type: 'transfer'; fromSeatId: string; card: Card }>
    | Readonly<{ type: 'return'; attempt: PlayAttempt }>
  );
const sameRoute = (a: GameSnapshot['head'], b: GameSnapshot['head']) =>
  a.gameId === b.gameId && a.branchId === b.branchId;
const sameHead = (a: GameSnapshot['head'], b: GameSnapshot['head']) =>
  sameRoute(a, b) && a.version === b.version;
function settle(attempt: PlayAttempt, view: GameSnapshot): TableMove | null {
  const card = view.state?.own.hand[attempt.index];
  // Never reconstruct a removed face or invent a moved/reordered original slot.
  return card?.id === attempt.cardId
    ? {
        type: 'return',
        head: view.head,
        key: attempt.requestId,
        seatId: attempt.seatId,
        card,
        index: attempt.index,
      }
    : null;
}

/** One bounded explanation, never an authority, request queue or history replay.
 * Played faces require fresh public feedback; settling uses only the current own hand.
 */
export class TableMotion {
  current: TableMove | null = null;
  #baseline: Baseline | null = null;
  #pending: Pending | null = null;
  #draw: Draw | null = null;
  #action: string | undefined;
  #revision: number | undefined;
  #available: boolean | null = null;
  #rejected: PlayAttempt | null = null;
  setAvailable(view: GameSnapshot, available: boolean) {
    // Ignore callbacks from a retiring baseline during the next action/state gap.
    if (this.#pending || !this.#baseline || !sameHead(view.head, this.#baseline.head)) return;
    this.#available = available;
    if (!available) this.cancel();
  }
  cancel = () => {
    this.current = null;
    this.#pending = null;
  };
  consume(key: string) {
    if (this.current?.key === key) this.current = null;
  }
  receive(next: ConnectionState) {
    const view = next.view;
    const action = next.actionIds.at(-1);
    const freshAction = action !== this.#action;
    const freshDraw = next.draw !== this.#draw;
    const reset = this.#revision !== next.interactionRevision;
    const blocked =
      next.status !== 'observing' ||
      (view !== null && (!view.state || view.paused || view.hasProcedure));
    const penaltySource =
      next.status === 'observing' &&
      view?.state &&
      view.penalty &&
      !view.paused &&
      !view.penalty.timer.paused;
    const routeChanged = view && this.#baseline && !sameRoute(view.head, this.#baseline.head);
    if (reset || blocked || routeChanged) {
      this.cancel();
      // A running penalty is a source baseline only, never permission to animate
      // reservations or travel while a procedure is active. Preserve availability.
      if (reset || routeChanged || !penaltySource) {
        this.#baseline = null;
        this.#available = null;
      }
    }
    if (this.current?.type === 'return') {
      const move = this.current;
      const own = view?.state?.own.hand[move.index];
      if (
        next.playAttempt?.requestId !== move.key ||
        (view &&
          (!own ||
            own.id !== move.card.id ||
            own.face.rank !== move.card.face.rank ||
            own.face.suit !== move.card.face.suit))
      )
        this.current = null;
    }
    if (freshAction) {
      this.cancel();
      const draw = next.draw;
      if (
        !reset &&
        !blocked &&
        action &&
        freshDraw &&
        this.#available !== false &&
        draw &&
        !draw.rejected &&
        draw.destination &&
        this.#baseline?.dealing
      ) {
        this.#pending = {
          type: 'draw',
          key: action,
          seatId: draw.seatId,
          destination: draw.destination,
          head: draw.head,
          before: this.#baseline,
        };
      }
      const transfer = next.transfers[0];
      if (
        !reset &&
        !blocked &&
        action &&
        this.#available !== false &&
        transfer &&
        this.#baseline?.penaltyRecipient === transfer.toSeatId &&
        next.transfers.every(
          (item) => item.toSeatId === transfer.toSeatId && sameHead(item.head, transfer.head),
        )
      )
        this.#pending = {
          type: 'transfer',
          key: action,
          head: transfer.head,
          seatId: transfer.toSeatId,
          fromSeatId: transfer.fromSeatId,
          card: transfer.card,
          before: this.#baseline,
          ...(next.transfers.length > 1 ? { transfers: next.transfers.slice(1) } : {}),
        };
      const plays = next.playObservations.filter((o) => o.type === 'card-played');
      if (!reset && !blocked && action && this.#available !== false && this.#baseline?.playing) {
        // Only explicit ordered observations establish transfers. Counts locate their
        // source geometry; they never establish that a transfer happened.
        const pickups: PickupMove[] = [];
        let tableSize = this.#baseline.tableSize;
        for (const observation of next.playObservations) {
          if (observation.type === 'card-played') tableSize++;
          if (observation.type === 'bottom-taken' && tableSize > 0) {
            pickups.push({
              type: 'pickup',
              seatId: observation.seatId,
              card: observation.card,
              tableSize,
            });
            tableSize--;
          }
        }
        if (plays.length === 1) {
          const play = plays[0]!;
          this.#pending = {
            type: 'play',
            key: action,
            head: play.head,
            seatId: play.seatId,
            card: play.card,
            ...(pickups.length ? { pickups } : {}),
            // Only an unambiguous fresh play can complete this authorized stack.
            // Counts alone, a pickup-cleared table or a hidden transfer are not proof.
            ...(next.playObservations.length === 1 &&
            next.transfers.length === 0 &&
            this.#baseline.targetSize !== null &&
            this.#baseline.tableSize + 1 === this.#baseline.targetSize &&
            !this.#baseline.tableIds.includes(play.card.id)
              ? { discard: this.#baseline.targetSize }
              : {}),
            before: this.#baseline,
          };
        } else if (plays.length === 0) {
          const pickup = pickups[0];
          const observation = next.playObservations.find((o) => o.type === 'bottom-taken');
          if (pickup && observation?.type === 'bottom-taken')
            this.#pending = {
              ...pickup,
              key: action,
              head: observation.head,
              ...(pickups.length > 1 ? { pickups: pickups.slice(1) } : {}),
              before: this.#baseline,
            };
          const openings = next.playObservations.filter((o) => o.type === 'stump-opened');
          if (pickups.length === 0 && openings.length === 1) {
            const opening = openings[0]!;
            const stumpCount =
              this.#baseline.stumps.find((p) => p.id === opening.seatId)?.stumpCount ?? 0;
            const index = opening.card ? this.#baseline.ownStumps.indexOf(opening.card.id) : null;
            if (stumpCount > 0 && (index === null || index >= 0))
              this.#pending = {
                type: 'open',
                key: action,
                head: opening.head,
                seatId: opening.seatId,
                card: opening.card,
                index,
                stumpCount,
                before: this.#baseline,
              };
          }
          const attempt = next.playAttempt;
          const violation = next.playObservations.find(
            (o) =>
              o.type === 'violation' &&
              (o.reason === 'invalid-beat' || o.reason === 'play-out-of-turn') &&
              o.seatId === attempt?.seatId,
          );
          if (
            attempt?.requestId === action &&
            violation?.type === 'violation' &&
            sameHead(attempt.head, this.#baseline.head)
          )
            this.#pending = {
              type: 'return',
              key: action,
              head: violation.head,
              seatId: attempt.seatId,
              attempt,
              before: this.#baseline,
            };
        }
      }
    }
    if (view) {
      if (this.#baseline && view.head.version !== this.#baseline.head.version && !this.#pending)
        this.current = null;
      const pending = this.#pending;
      if (pending) {
        if (
          !blocked &&
          sameRoute(view.head, pending.before.head) &&
          sameHead(view.head, pending.head) &&
          view.head.version === pending.before.head.version + 1
        ) {
          if (pending.type === 'return') this.current = settle(pending.attempt, view);
          else if (pending.type === 'draw')
            this.current = {
              type: 'draw',
              head: view.head,
              key: pending.key,
              seatId: pending.seatId,
              destination: pending.destination,
            };
          else if (pending.type === 'transfer')
            this.current = {
              type: 'transfer',
              key: pending.key,
              head: view.head,
              seatId: pending.seatId,
              fromSeatId: pending.fromSeatId,
              card: pending.card,
              ...(pending.transfers ? { transfers: pending.transfers } : {}),
            };
          else if (pending.type === 'open') {
            // Confirm the observed opening against the authorized committed zones;
            // never manufacture a transfer from a count difference alone.
            if (
              view.state?.players.find((p) => p.id === pending.seatId)?.stumpCount ===
                pending.stumpCount - 1 &&
              (!pending.card || view.state.own.hand.some((card) => card.id === pending.card!.id))
            )
              this.current = {
                type: 'open',
                head: view.head,
                key: pending.key,
                seatId: pending.seatId,
                card: pending.card,
                index: pending.index,
                stumpCount: pending.stumpCount,
              };
          } else if (pending.type === 'pickup')
            this.current = {
              type: 'pickup',
              head: view.head,
              key: pending.key,
              seatId: pending.seatId,
              card: pending.card,
              tableSize: pending.tableSize,
              ...(pending.pickups ? { pickups: pending.pickups } : {}),
            };
          else
            this.current = {
              type: 'play',
              head: view.head,
              key: pending.key,
              seatId: pending.seatId,
              card: pending.card,
              ...(pending.pickups ? { pickups: pending.pickups } : {}),
              ...(pending.discard &&
              view.state?.table.length === 0 &&
              (view.state.phase === 'between-rounds' || view.state.phase === 'finished') &&
              view.state.discardCount - pending.before.discardCount === pending.discard
                ? { discard: pending.discard }
                : {}),
            };
        }
        this.#pending = null;
      }
      this.#baseline =
        blocked && !penaltySource
          ? null
          : {
              head: view.head,
              tableSize: view.state?.table.length ?? 0,
              tableIds: view.state?.table.map((card) => card.id) ?? [],
              targetSize: view.state?.round?.targetSize ?? null,
              discardCount: view.state?.discardCount ?? 0,
              ownStumps: view.state?.own.stumps ?? [],
              stumps: view.state?.players.map(({ id, stumpCount }) => ({ id, stumpCount })) ?? [],
              penaltyRecipient: penaltySource ? view.penalty!.recipientId : null,
              dealing: !blocked && view.state?.phase === 'dealing',
              playing:
                !blocked &&
                (view.state?.phase === 'round' || view.state?.phase === 'between-rounds'),
            };
    }
    const attempt = next.playAttempt;
    if (next.moveStatus === 'rejected' && attempt !== this.#rejected) {
      this.#rejected = attempt; // Consume even if skipped while paused/offscreen; never replay on return.
      if (
        !reset &&
        !blocked &&
        this.#available !== false &&
        attempt &&
        view &&
        this.#baseline?.playing &&
        sameHead(view.head, attempt.head)
      )
        this.current = settle(attempt, view);
    }
    this.#draw = next.draw;
    this.#action = action;
    this.#revision = next.interactionRevision;
  }
}
