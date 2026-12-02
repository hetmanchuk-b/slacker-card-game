import type { ConnectionState } from './game-connection.ts';
import type { GameSnapshot } from './game-stream.ts';

/** One display-only committed table, never a command or disclosure baseline. */
export class TableDisplay {
  current: GameSnapshot | null = null;
  #revision: number | undefined;
  receive(
    next: Pick<
      ConnectionState,
      'view' | 'status' | 'assigned' | 'interactionRevision' | 'actionHead'
    >,
  ) {
    if (this.#revision !== next.interactionRevision) this.current = null;
    this.#revision = next.interactionRevision;
    if (!next.assigned || next.status !== 'observing') {
      this.current = null;
      return;
    }
    const view = next.view;
    if (view) {
      if (
        this.current &&
        this.current.state === view.state &&
        this.current.head === view.head &&
        this.current.connections === view.connections &&
        this.current.paused === view.paused &&
        this.current.hasProcedure === view.hasProcedure
      )
        return;
      // The renderer needs only static state/presence. Never extend a reveal,
      // peek, procedure payload or its timer by retaining a presentation frame.
      this.current = view.state
        ? {
            ...view,
            initialRecipientNotice: false,
            reveal: null,
            penalty: null,
            ballot: null,
            withdrawal: null,
            replacementVote: null,
          }
        : null;
      return;
    }
    const before = this.current;
    const action = next.actionHead;
    if (
      !before ||
      before.paused ||
      before.hasProcedure ||
      !['dealing', 'between-rounds', 'round'].includes(before.state?.phase ?? '') ||
      !action ||
      action.gameId !== before.head.gameId ||
      action.branchId !== before.head.branchId ||
      action.version !== before.head.version + 1
    )
      this.current = null;
  }
}
