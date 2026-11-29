import type { ConnectionState } from './game-connection.ts';
import type { Draw, GameSnapshot } from './game-stream.ts';

type Baseline = Readonly<{ head: GameSnapshot['head']; dealing: boolean }>;
type Pending = Readonly<{
  key: string;
  seatId: string;
  destination: 'hand' | 'stump';
  head: GameSnapshot['head'];
  before: Baseline;
}>;
export type DealingMove = Readonly<{
  head: GameSnapshot['head'];
  key: string;
  seatId: string;
  destination: 'hand' | 'stump';
}>;
const sameRoute = (a: GameSnapshot['head'], b: GameSnapshot['head']) =>
  a.gameId === b.gameId && a.branchId === b.branchId;

/** Presentation-only consumer of the existing connection publications.
 * One fresh draw may bridge its action/state gap, never a history/reconnect replay.
 * Retains public actor/destination and head metadata only; no card faces or IDs.
 */
export class DealingMotion {
  current: DealingMove | null = null;
  #baseline: Baseline | null = null;
  #pending: Pending | null = null;
  #draw: Draw | null = null;
  #action: string | undefined;
  #revision: number | undefined;
  #available: boolean | null = null;
  setAvailable(view: GameSnapshot, available: boolean) {
    // Ignore callbacks from a retiring baseline during the next action/state gap.
    if (
      this.#pending ||
      !this.#baseline ||
      !sameRoute(view.head, this.#baseline.head) ||
      view.head.version !== this.#baseline.head.version
    )
      return;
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
    if (
      reset ||
      blocked ||
      (view && this.#baseline && !sameRoute(view.head, this.#baseline.head))
    ) {
      this.cancel();
      this.#baseline = null;
      this.#available = null;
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
          key: action,
          seatId: draw.seatId,
          destination: draw.destination,
          head: draw.head,
          before: this.#baseline,
        };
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
          sameRoute(view.head, pending.head) &&
          view.head.version === pending.head.version &&
          view.head.version === pending.before.head.version + 1
        )
          this.current = {
            head: view.head,
            key: pending.key,
            seatId: pending.seatId,
            destination: pending.destination,
          };
        this.#pending = null;
      }
      this.#baseline = blocked
        ? null
        : { head: view.head, dealing: view.state?.phase === 'dealing' };
    }
    this.#draw = next.draw;
    this.#action = action;
    this.#revision = next.interactionRevision;
  }
}
