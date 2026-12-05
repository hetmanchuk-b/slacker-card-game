import { TablePresentation } from './TablePresentation.tsx';
import { TableMotion } from './table-motion.ts';
import { TableDisplay } from './table-display.ts';
import { ResultsView } from './ResultsView.tsx';
import { RollbackView } from './RollbackView.tsx';
import { OwnerHistoryView } from './OwnerHistoryView.tsx';
import { PresenceView } from './PresenceView.tsx';
import { ClaimsView } from './ClaimsView.tsx';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { io } from 'socket.io-client';
import type { LobbyMembership } from '../protocol/lobby.ts';
import { GameConnection } from './game-connection.ts';
import { DealingView, cardLabel } from './DealingView.tsx';
import { cardFaceArt } from './card-face-art.ts';
import { PenaltyView } from './PenaltyView.tsx';
import { PlayView } from './PlayView.tsx';
import { LobbyChatView } from './LobbyChat.tsx';
import { retainedChatTestUi } from './retained-chat-test-ui.ts';
import { useCardDrag } from './use-card-drag.ts';
import { GameFeedback } from './GameFeedback.tsx';
import { GamePanels } from './GamePanels.tsx';
import { RemainingTime, useRemainingTime } from './RemainingTime.tsx';

const notes = {
  none: '',
  unavailable:
    'No current baseline was confirmed. This does not prove that the lobby has no assigned game.',
  unauthorized:
    'The original session or game participation could not be authorized. No replacement guest was issued.',
  'invalid-message': 'The stream could not be verified. Reconnect for a fresh state-only baseline.',
  'storage-unavailable':
    'The original first-start reference cannot be retained or verified. Start is blocked; keep site data and reload after fixing storage.',
  'start-rejected':
    'The server rejected this start attempt. Refresh agreements and inspect the current game before deliberately retrying the original intent.',
} as const;
type Panel = 'room' | 'controls' | 'chat' | 'procedures' | 'history' | 'results';
type Props = Readonly<{
  membership: LobbyMembership;
  busy: boolean;
  onBusy: (busy: boolean) => void;
  onRouteChange: () => void;
  onMatchChange: (active: boolean) => void;
  room: ReactNode;
}>;
export function GameConnectionView({
  membership,
  busy,
  onBusy,
  onRouteChange,
  onMatchChange,
  room,
}: Props) {
  const routeChanged = useRef(onRouteChange);
  const [client] = useState(
    () =>
      new GameConnection({
        lobbyId: membership.lobbyId,
        seatId: membership.seatId,
        isOwner: membership.isOwner,
        onBusy,
        storage: {
          getItem: (key) => sessionStorage.getItem(key),
          setItem: (key, value) => sessionStorage.setItem(key, value),
        },
        requestId: () => crypto.randomUUID(),
        factory: () => {
          const socket = io(window.location.origin, {
            autoConnect: false,
            reconnection: false,
            forceNew: true,
            transports: ['websocket'],
            withCredentials: true,
            timeout: 5000,
          });
          return {
            get connected() {
              return socket.connected;
            },
            on: (event, listener) => {
              socket.on(event, listener);
            },
            connect: () => {
              socket.connect();
            },
            disconnect: () => {
              socket.disconnect();
            },
            send: (message) => {
              socket.volatile.emit('client-message', message);
            },
          };
        },
      }),
  );
  const [connection, setConnection] = useState(client.current);
  const [motion] = useState(() => new TableMotion());
  const [tableDisplay] = useState(() => new TableDisplay());
  const cancelTable = useRef<() => void>(() => {});
  const recovery = useRef<() => void>(() => {});
  const [graphicsFailed, setGraphicsFailed] = useState(false);
  const [selected, setSelected] = useState<Panel | null>(null);
  const [rollbackDialog, setRollbackDialog] = useState<HTMLDialogElement | null>(null);
  const [wide, setWide] = useState(() => matchMedia('(min-width: 1100px)').matches);
  const drag = useCardDrag((intent) => {
    if (intent.type === 'draw-card') client.drawCard();
    else client.playCard(intent.cardId);
  }, busy);
  useEffect(() => {
    let route: string | null = null;
    const unsubscribe = client.subscribe((next) => {
      drag.cancel();
      cancelTable.current();
      motion.receive(next);
      tableDisplay.receive(next);
      if (document.hidden) motion.cancel();
      setConnection(next);
      onMatchChange(next.assigned);
      if (next.view) {
        const current = JSON.stringify([next.view.head.gameId, next.view.head.branchId]);
        if (current !== route) {
          route = current;
          routeChanged.current();
        }
      }
    });
    return () => {
      unsubscribe();
      client.close();
      onMatchChange(false);
    };
  }, [client, drag.cancel, motion, onMatchChange, tableDisplay]);
  useEffect(() => {
    const media = matchMedia('(min-width: 1100px)');
    const resize = () => {
      drag.cancel();
      cancelTable.current();
      motion.cancel();
      setWide(media.matches);
    };
    const hidden = () => {
      if (document.hidden) motion.cancel();
    };
    media.addEventListener('change', resize);
    window.addEventListener('resize', motion.cancel);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      media.removeEventListener('change', resize);
      window.removeEventListener('resize', motion.cancel);
      document.removeEventListener('visibilitychange', hidden);
      motion.cancel();
    };
  }, [drag.cancel, motion]);
  const active = connection.assigned;
  const native = selected === 'controls';
  const modal = active && selected !== null && !wide && !native;
  const open = (panel: Panel | null) => {
    // Leaving confirmation is cancellation, never consent to rollback.
    rollbackDialog?.close();
    drag.cancel();
    cancelTable.current();
    if ((!wide && panel !== null) || panel === 'controls') motion.cancel();
    setSelected(panel);
  };
  const attached = connection.status === 'attached' || connection.status === 'observing';
  const view = connection.view;
  const updating = active && connection.status === 'observing' && !view;
  const state = view?.state;
  const tableState = tableDisplay.current?.state;
  const ordinary = state?.phase === 'round' || state?.phase === 'between-rounds';
  const moveEnabled =
    !busy &&
    connection.status === 'observing' &&
    !!view &&
    !view.paused &&
    !view.hasProcedure &&
    ordinary &&
    !!state?.players.some((p) => p.id === membership.seatId && p.status === 'active');
  const drawEnabled =
    !busy &&
    connection.status === 'observing' &&
    !!view &&
    !view.paused &&
    !view.hasProcedure &&
    state?.phase === 'dealing';
  const timer =
    view?.withdrawal?.timer ??
    view?.penalty?.timer ??
    view?.ballot?.timer ??
    view?.replacementVote?.timer ??
    null;
  const remaining = useRemainingTime(timer);
  const penaltyRemaining = useRemainingTime(view?.penalty?.timer ?? null);
  const penalty = view?.penalty;
  const contributionEnabled =
    !busy &&
    connection.status === 'observing' &&
    !!state &&
    !view?.paused &&
    !!penalty &&
    !penalty.timer.paused &&
    penaltyRemaining > 0 &&
    penalty.eligibleSeatIds.includes(membership.seatId) &&
    penalty.ownResponse === null &&
    state.own.hand.length >= 2;
  const penaltyPrompt = active && !!penalty && selected === null && !rollbackDialog;
  const penaltyView = (
    <PenaltyView
      connection={connection}
      seatId={membership.seatId}
      busy={busy}
      handInput={penaltyPrompt}
      onSelect={(id) => client.selectPenaltyCard(id)}
      onRespond={(id) => client.respondToPenalty(id)}
    />
  );
  const intent = drag.dragging;
  const previewCard =
    intent?.type === 'play-card' ? state?.own.hand.find((card) => card.id === intent.cardId) : null;
  const feedback = (
    <>
      <GameFeedback connection={connection} dismissPeek={() => client.dismissPeek()} />
      {timer && !penaltyPrompt ? (
        <div className="procedure-attention" role="status">
          <button type="button" onClick={() => open('procedures')}>
            Respond to procedure
          </button>
          <RemainingTime remainingMs={remaining} paused={timer.paused} />
        </div>
      ) : null}
    </>
  );
  const show = (panel: Panel) =>
    active ? native || selected === panel : (selected ?? 'room') === panel;
  const feedbackInPanel = modal || native;
  return (
    <section
      className="game-shell"
      data-testid="game-shell"
      data-active={active}
      data-native={native}
      data-penalty={penaltyPrompt}
    >
      <header className="game-hud">
        <span className="game-brand">Penky</span>
        <span role="status">
          <span data-testid="connection-status" hidden>
            {connection.status}
          </span>
          {connection.status === 'observing'
            ? 'Connected'
            : connection.status === 'attached'
              ? 'Room connected'
              : connection.status}
        </span>
        {view ? (
          <span>
            <span data-testid="game-phase" hidden>
              {state?.phase ?? 'No current state'}
            </span>
            <span data-testid="game-paused" hidden>
              {view.paused ? 'Paused' : 'Running'}
            </span>
            {view.paused ? 'Paused · ' : view.hasProcedure ? 'Procedure active · ' : ''}
            {state?.round
              ? `Round ${state.round.number} · Target ${state.round.targetSize}${!view.paused && !view.hasProcedure ? ` · Seat ${state.players.findIndex((p) => p.id === state.round!.turnSeatId) + 1} turn` : ''}`
              : state?.phase === 'between-rounds' && state.leaderId
                ? `Next lead: Seat ${state.players.findIndex((p) => p.id === state.leaderId) + 1}`
                : state?.phase === 'dealing'
                  ? 'Dealing'
                  : state?.phase === 'trump-reveal'
                    ? 'Card reveal'
                    : state?.phase === 'finished'
                      ? 'Match finished'
                      : 'Current game'}
          </span>
        ) : updating ? (
          <span data-testid="game-update-status">Updating game</span>
        ) : null}
        <nav aria-label={active ? 'Game panels' : 'Room panels'}>
          <button type="button" onClick={() => open('room')}>
            Room
          </button>
          {retainedChatTestUi ? (
            <button type="button" onClick={() => open('chat')}>
              Chat
            </button>
          ) : null}
          <button type="button" onClick={() => open('procedures')}>
            Procedures
          </button>
          <button type="button" onClick={() => open('controls')}>
            Controls
          </button>
          {membership.isOwner ? (
            <button type="button" onClick={() => open('history')}>
              History
            </button>
          ) : null}
          {state?.result || connection.successorRetry ? (
            <button type="button" onClick={() => open('results')}>
              Results
            </button>
          ) : null}
        </nav>
      </header>
      {connection.note !== 'none' ? (
        <p className="shell-error" role="status">
          {notes[connection.note]}
        </p>
      ) : null}
      {active && !view && !updating ? (
        <div className="shell-recovery">
          <h2>Current game unavailable</h2>
          <p>Reconnect for an authorized baseline. No action is replayed.</p>
          {!native && selected !== 'room' ? (
            <button type="button" disabled={busy} onClick={() => client.connect()}>
              Connect game
            </button>
          ) : null}
        </div>
      ) : null}
      {view && !state ? (
        <p className="shell-recovery" data-testid="game-null-state">
          An assigned match has no current game state, for example after rollback before creation.
          This is not an unassigned lobby.
        </p>
      ) : null}
      {active && connection.status === 'observing' && (!view || state) ? (
        <TablePresentation
          key={connection.interactionRevision}
          view={tableDisplay.current}
          reveal={view?.reveal ?? null}
          updating={updating}
          seatId={membership.seatId}
          motion={motion}
          drawEnabled={drawEnabled && !native && !modal}
          moveEnabled={moveEnabled && !native && !modal}
          handEnabled={(moveEnabled || contributionEnabled) && !native && !modal}
          handContribution={!!penalty}
          onDraw={() => client.drawCard()}
          onStump={(id) => client.openStump(id)}
          onPlay={(id) => (penalty ? client.respondToPenalty(id) : client.playCard(id))}
          drag={drag}
          cancelRef={cancelTable}
          blocked={native || modal}
          recoveryRef={recovery}
          onUnavailable={() => {
            setGraphicsFailed(true);
            open('controls');
          }}
        />
      ) : null}
      {penaltyPrompt ? (
        <div
          className="penalty-prompt"
          data-testid="penalty-prompt"
          role="region"
          aria-label="Penalty contribution prompt"
        >
          {penaltyView}
          {feedback}
        </div>
      ) : null}
      {active && tableState && !native && !modal ? (
        <div className="game-actions">
          {tableState.phase === 'dealing' ? (
            <button
              type="button"
              disabled={!drawEnabled}
              {...drag.source({ type: 'draw-card' }, !drawEnabled, () => client.drawCard())}
            >
              Draw card
            </button>
          ) : null}
          {tableState.phase === 'round' || tableState.phase === 'between-rounds' ? (
            <button type="button" disabled={!moveEnabled} onClick={() => client.takeBottom()}>
              Take bottom card
            </button>
          ) : null}
          <button type="button" onClick={() => open('controls')}>
            Table details
          </button>
        </div>
      ) : null}
      {!rollbackDialog && !feedbackInPanel && !penaltyPrompt ? feedback : null}
      <p className="drag-feedback" role="status" data-testid="drag-status">
        {drag.dragging
          ? drag.dragging.type === 'draw-card'
            ? 'Drawing gesture: release in your hand area or seat drop strip. Escape cancels.'
            : 'Playing gesture: release on the public table or table drop strip. Escape cancels.'
          : ''}
      </p>
      {drag.dragging && drag.preview && (drag.dragging.type === 'draw-card' || previewCard) ? (
        <div
          className="card-drag-preview"
          data-testid="card-drag-preview"
          data-face={previewCard ? 'own' : 'back'}
          aria-hidden="true"
          style={{ left: drag.preview.x, top: drag.preview.y }}
        >
          {previewCard ? cardLabel(previewCard) : ''}
          {previewCard && cardFaceArt(previewCard) ? (
            <img
              className="card-face-art"
              src={cardFaceArt(previewCard)}
              alt=""
              onLoad={(event) => {
                event.currentTarget.style.opacity = '1';
              }}
              onError={(event) => {
                event.currentTarget.style.opacity = '0';
              }}
            />
          ) : null}
        </div>
      ) : null}
      {drag.dragging ? (
        <div
          ref={drag.shortcutTarget}
          className="gesture-drop-target"
          data-testid="gesture-drop-target"
        >
          {drag.dragging.type === 'draw-card'
            ? 'Your seat — release to draw (server decides stump or hand).'
            : 'Public table — release to attempt play.'}
        </div>
      ) : null}
      <GamePanels
        active={active}
        open={selected !== null}
        modal={modal}
        onClose={() => open(null)}
        feedback={!rollbackDialog && feedbackInPanel ? feedback : null}
      >
        <section hidden={!show('room')}>
          <h2>Game connection</h2>
          {!active ? (
            <p className="room-guide">
              Share the lobby link, review saved agreements and connect. Only the owner can start
              after every member accepts.
            </p>
          ) : null}
          <div className="connection-actions">
            <button type="button" disabled={busy} onClick={() => client.connect()}>
              {attached ? 'Resync game' : 'Connect game'}
            </button>
            <button
              type="button"
              disabled={busy || connection.status === 'disconnected'}
              onClick={() => client.close()}
            >
              Disconnect game
            </button>
            {membership.isOwner ? (
              <button
                type="button"
                disabled={
                  busy ||
                  !attached ||
                  (connection.assigned && !connection.retry) ||
                  connection.note === 'storage-unavailable'
                }
                onClick={() => client.startFirst()}
              >
                {connection.retry ? 'Retry original first start' : 'Attempt first start'}
              </button>
            ) : null}
          </div>
          <details className="connection-help">
            <summary>Connection and retry details</summary>
            <p className="quiet">
              Resync uses a fresh connection to fence old packets. No offline commands or missed
              observations are replayed. First-start retries keep the original ID and null expected
              head. Refresh agreements before a new start.
            </p>
          </details>
          {room}
        </section>
        <section hidden={!show('controls')}>
          <h3>HTML table controls</h3>
          {graphicsFailed ? (
            <button
              type="button"
              onClick={() => {
                recovery.current();
                setGraphicsFailed(false);
                open(null);
              }}
            >
              Restore table graphics
            </button>
          ) : null}
          {view ? (
            <>
              <dl>
                <dt>Game reference</dt>
                <dd data-testid="game-id" className="reference">
                  {view.head.gameId}
                </dd>
                <dt>Action version</dt>
                <dd data-testid="game-version">{view.head.version}</dd>
              </dl>
              <ol aria-label="Game seat counts">
                {state?.players.map((p, index) => (
                  <li key={p.id}>
                    {p.name ? <bdi>{p.name}</bdi> : null}
                    {p.name ? ' — ' : ''}Seat {index + 1}
                    {p.id === membership.seatId ? ' (you)' : ''}: {p.handCount} hand cards,{' '}
                    {p.stumpCount} closed stumps; {p.status}.
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p>No current game baseline is displayed. Reconnect/resync to confirm it.</p>
          )}
          <DealingView
            drag={drag}
            dropTargets={native || !active}
            connection={connection}
            busy={busy}
            seatId={membership.seatId}
            onDraw={() => client.drawCard()}
            onPlay={(id) => client.playCard(id)}
            onStump={(id) => client.openStump(id)}
          />
          <PlayView
            drag={drag}
            dropTargets={native || !active}
            connection={connection}
            busy={busy}
            seatId={membership.seatId}
            onTake={() => client.takeBottom()}
          />
        </section>
        <section hidden={!show('procedures')}>
          <PresenceView
            client={client}
            connection={connection}
            busy={busy}
            seatId={membership.seatId}
          />
          <ClaimsView
            key={connection.interactionRevision}
            client={client}
            connection={connection}
            busy={busy}
            seatId={membership.seatId}
          />
          {!penaltyPrompt ? penaltyView : null}
        </section>
        {retainedChatTestUi ? (
          <section hidden={!show('chat')}>
            <LobbyChatView client={client} connection={connection} busy={busy} />
          </section>
        ) : null}
        <section hidden={!show('history')}>
          {membership.isOwner ? (
            <>
              <OwnerHistoryView
                history={connection.history}
                busy={busy}
                available={attached && view !== null}
                read={(first) => client.readHistory(first)}
                select={(branch, version) => client.selectHistory(branch, version)}
              />
              <RollbackView
                client={client}
                connection={connection}
                busy={busy}
                onModalChange={setRollbackDialog}
                feedback={rollbackDialog ? feedback : null}
              />
            </>
          ) : null}
        </section>
        <section hidden={!show('results')}>
          <ResultsView
            client={client}
            connection={connection}
            isOwner={membership.isOwner}
            busy={busy}
          />
        </section>
      </GamePanels>
    </section>
  );
}
