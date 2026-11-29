# Browser client — current interaction and development contract

**Owner:** browser identity/workflow/input/reset/privacy behavior and local HTTPS setup. Read only relevant headings for the active interaction. Historical test counts, review fixes and fixture measurements moved intact to [the browser verification ledger](archive/browser-verification.md); they are not active next-step instructions. [Stage10 acceptance](stage-10-acceptance.md) owns the latest complete gate and bot/browser evidence.

## Implemented boundary

Stage9's functional browser and Stage10's real runner dealing/handback acceptance are complete within the [approved matrix](#evidence-matrix-operator-approved). Stage11.2 adds the static table foundation; 11.3 adds bounded raycast clicks/native tray play; 11.4 adds deck-mesh drag equivalence and cosmetic deck/hand previews; 11.5 adds back-only post-commit dealing motion; 11.6 adds committed public plays and local rejected-play settling; 11.7 adds committed manual/automatic bottom-pickup motion. Other movement types/final polish remain incomplete (see the implemented boundaries below). The [roadmap](../IMPLEMENTATION_PLAN.md) owns stage status; prior failures and test-only consent/rollback-delivery corrections are recorded once in [Stage10 acceptance](stage-10-acceptance.md#failures-diagnosed-not-hidden).

React/React DOM with Vite supplies a small English-language, client-rendered shell: explicit guest session confirmation, canonical lobby creation, joining by known reference, own lobby/seat/owner identity restoration and explicit agreements/acceptance snapshots. Stage 9.4 adds explicit receipt-aware Socket.IO connection, owner first start and a projected game summary; 9.5 extends it with manual dealing, private own cards/closed stumps and D002 transient notices/reveals. Stage 9.6 adds own penalty contribution/refusal and private completed-transfer feedback. Stage 9.7 adds click-based hand play, bottom pickup and own-stump open/peek interaction. Stage 9.8 adds deck/hand drag as equivalent input. Stage 9.9 adds retained chat using that same connection. Stages9.10–9.15 add claims/voting, withdrawal, replacement, owner timeline/rollback and current-result/successor controls below. Stage9.16 verifies complete UI matches under the operator-approved automated Chromium matrix. Manual/native-device/other-engine acceptance and final Three.js interaction/polish remain deferred; Stage10.9 now verifies actual browser bot dealing/handback as recorded below. The approved later increments are recorded in `IMPLEMENTATION_PLAN.md`.

The HTTP browser flows call only existing same-origin HTTPS POST endpoints: empty-body guest refresh/issuance, then `/api/lobbies` with the exact creation key or `/api/lobbies/join` with exactly `{ lobbyId }`. `LobbyCreation`, `LobbyMembershipClient` and `LobbyAgreementsClient` are the tested HTTP/storage/navigation seams; React handlers own user interaction rather than mount effects that could duplicate mutations. Creation coalesces concurrent submits, while explicit subsequent confirmation reuses the original key. Workflow requests reject overlapping intents instead of queueing or retargeting them.

Cookie credentials stay Secure/HttpOnly/SameSite=Lax in the browser cookie jar, never JavaScript storage or request identity fields. Creation `sessionStorage` stores **only** `{ version: 1, requestId }` under `penky.lobby-creation.v1`; 9.4's separate nonsecret first-start intent is described below. It contains no token, trusted seat, game state or observations. The key is saved after session authorization and before lobby dispatch, retained even after success so reload can explicitly confirm the original lobby. It is not a credential; cookie authentication still governs every request. Losing tab storage loses this retry locator; there is no discovery/recovery promise.

Fresh explicit creation refreshes first; only a 401 with **no saved lobby request** permits issuance. A named invalid cookie yields issuance conflict, not overwrite. A saved creation with missing/expired credentials never issues another guest to replay that reference under a new identity. Transport/network/timeout failures keep the key and expose fixed safe errors. Requests have a 15-second deadline, no automatic retry and no redirect following. Storage failure prevents an unrepeatable lobby dispatch. Unknown/extra membership response fields, invalid references and non-owner/nonzero creation identities are rejected, never displayed or logged raw.

## Static table overview — 11.2

The 11.2 baseline added `TablePresentation` and `table-scene.ts`: a read-only circular Three.js overview and decorative own-hand HTML tray from validated current `GameSnapshot` data. The 11.3 extension below adds click input to that foundation. Only public table cards get mesh faces; hidden zones use shared backs/counts, and the tray uses only the current viewer's hand. Existing card/procedure/chat/history/result controls remain unchanged and authoritative input still goes through `GameConnection`. There is no new wire command, transient disclosure animation or extra socket; 11.3 routes mesh input through the same client command methods.

Graphics initialize only on entering the viewport; deferred updates coalesce to the latest view, unchanged geometry is not redrawn, and no idle loop runs. Resize/visibility observation is renderer-local. Branch/game changes replace the scene; missing/null baselines unmount it. GPU resources/listeners release on normal or partial-setup teardown. Graphics failure leaves native HTML playable and offers renderer-only recovery, without reconnect/retry. The 11.4 input extension below adds pointer-following drag previews; native and mesh sources retain the same shared contact cohort.

[11.2 acceptance](stage-11-2-acceptance.md) owns the executed gates, real-versus-fixture distinction, failed-run qualifications and limitations. [Table presentation](table-presentation.md) remains the approved target, not a claim that all artwork/layout/input/animation requirements have shipped.

## Table click equivalence — 11.3

Deck and own-stump raycasts use current authorized handles and invoke the existing `GameConnection` methods, without turn/beat/opening-right inference. Own hand-tray buttons reuse `CardDrag` native click/keyboard behavior and have distinct accessible names; original HTML controls stay available. Bottom pickup is still explicit, with no table-card selector. The confirmed lobby spans the existing main grid width for usable desktop targets; undersized mouse/pen (<24px) or touch (<44px) meshes and label-covered points remain noninteractive. Hover outlines indicate sources, never legality or hidden faces.

`TableClick` captures one stump press and clears it before dispatch; it has no native trailing-click command listener, retry or drag dispatch. Deck presses now use the shared drag adapter described under 11.4 below. The common connection subscriber cancels both native and mesh input before every publication is displayed. Escape, >=8px stump movement, competing contacts, blur, resize, graphics failure/visibility loss and unmount also cancel. Picking fails closed until the deferred scene matches the current view/size (`aria-busy` exposes drawing readiness). Native singleflight, phase/procedure/pause gates and server authorization remain authoritative.

Stump admission reserves the contact through `CardDrag.hold()`; deck admission uses `CardDrag.begin()` under 11.4. Both reuse the existing document-level cohort/end and native trailing-click suppression. A second primary source cannot take over in either canvas/native direction; all contacts must end before fresh input. This adds no command variant or face cache. [11.3 acceptance](stage-11-3-acceptance.md) records that increment's real/fixture tests, reproduced review finding/fix and full gate limits.

## Table drag equivalence and cosmetic preview — 11.4

Deck raycasts now enter the same `CardDrag` controller as native deck/hand sources. Below the 8 CSSpx threshold, release over the deck attempts one draw; after crossing it, only release over the existing hand/seat destination attempts draw. Stumps remain click-only; the own table-hand tray remains HTML, not hand meshes. There is no canvas click command listener or second gesture coordinator. The projected deck rectangle supplies a narrowly scoped touch surface, but admission still raycasts the current painted view with existing size/occlusion checks. Only a touch-safe (>=44px) deck surface disables touch scrolling; the canvas keeps `touch-action:auto`.

An `aria-hidden`, pointer-transparent fixed preview follows the pointer directly after threshold crossing: the common back for deck draws, or a face read only from the current authorized own hand. It stores no face cache or ownership change, and reduced motion uses the same direct tracking without travel/lift interpolation. Existing destination highlights/drop strip and native click/keyboard controls remain available. Valid release clears preview/capture before calling existing commands; invalid release sends nothing. Native trailing-click suppression, shared contact cohorts, singleflight and immediate receipts remain unchanged.

Every connection publication still cancels held input before displaying its replacement. Escape, competing contacts, cancellation/capture loss, blur/hidden state, resize and teardown clear previews. Renderer failure explicitly cancels shared drag before removing the private tray; renderer viewport visibility alone does not cancel unrelated native HTML input. Recovery requires fresh input and rebuilds only current authorized state. [11.4 acceptance](stage-11-4-acceptance.md) owns checks, the independently reviewed graphics-loss regression/fix and remaining limits.

## Post-commit dealing motion — 11.5

The shared `TableMotion` consumer (originally `DealingMotion`, renamed/extended under 11.6 below) consumes existing `GameConnection` publications synchronously, before React display updates. Its draw lane retains only public actor/destination and action/head metadata. `GameStream.Draw` now retains a detached copy of the already validated draw action head; no wire field, command or authority is added. A fresh draw can bridge its ordinary action/state gap only into the exact observed game/branch/version, contiguous with the prior dealing baseline. A newer action supersedes it; retained draw feedback, duplicate/same-head publications, state-only head jumps, reconnect and reset do not replay it.

`TablePresentation` renders one short (220ms), back-only, pointer-transparent explanatory overlay to the observed actor's stump/hand zone after commit. Its size/path come from the current camera geometry, with the own hand destination in the authorized HTML tray. The final draw can animate after the deck mesh disappears. Baseline cards/ownership update immediately; neither receipts nor commands wait for motion. No count-difference inference, hidden face cache, future dealing-turn hint or animation-driven command is introduced. Wrong-turn/technical rejection/uncertainty retain existing text, without invented movement.

Suspension/procedures, rollback, new epoch/game/branch, assigned-null state, disconnect/uncertainty and teardown cancel stale work. Hidden tabs, known offscreen/failed graphics, resize, motion-preference changes and renderer recovery cannot replay skipped observations. Renderer availability is bound to the current baseline; callbacks from a retiring table cannot cancel the next action's pending draw. Reduced motion omits travel and uses the committed static view/text. Geometry remains on-demand; the bounded DOM transform animation has no idle GPU loop. Finish/teardown cancel callbacks and remove the overlay. Play/rejected-play now share this lifecycle under 11.6 below; other movement types remain future work. [11.5 acceptance](stage-11-5-acceptance.md) owns executed checks, reviewed fixes and remaining limits.

## Play and rejected-play motion — 11.6

`TableMotion` extends the existing bounded motion consumer, rather than adding another queue or lifecycle coordinator. The validated `card-played` and `violation` feedback now retains detached existing action-head metadata. A fresh public play animates its authorized face to the public-table zone only after the exact contiguous committed baseline arrives; a face that immediately leaves in the same atomic action may still explain that fresh play. No count-difference inference, future discard/pickup path or hidden origin face is invented. Local plays start at the own-hand tray zone; other actors use their hand zone. Faces/text scale with projected card geometry; assets remain provisional.

`GameConnection.playAttempt` is one ephemeral own intent: request ID, confirmed route/head/seat, own card handle and original hand index, **not a face, retry locator or persisted queue**. It is captured by the existing play method, replaced/cleared on another move, and cleared on reset/disconnection/scope loss. A correlated technical rejection can settle only that still-authorized own card at the original retained index and unchanged head. A matching accepted play violation can settle after its exact committed baseline only if the same own slot remains. Moved/removed/unpainted/offscreen slots, suspension/procedures and uncertainty get existing text without invented return movement. Accepted violations and technical rejections retain distinct feedback.

The pointer-transparent, `aria-hidden` public-play overlay uses220ms travel; the actor-only return overlay uses120ms settling at the current original slot. Neither changes ownership, authorizes input, dispatches commands or delays receipts. Settling reads the current own face, never private history or a pending face cache. New actions supersede unfinished work; same-head feedback, acknowledgments, recovery and state-only resync cannot replay it. The established 11.5 availability/reset/resize/hidden/reduced-motion/teardown guarantees apply equally; procedure suspension removes even a still-public played face immediately. [11.6 acceptance](stage-11-6-acceptance.md) owns executed checks/review and real-versus-fixture limits.

## Bottom-pickup motion — 11.7

`TableMotion` extends the same exact-head, contiguous-commit consumer with fresh manual/automatic `bottom-taken` observations. `GameStream` retains a detached copy of their already validated action head locally; no projection or wire field changes. The prior authorized table size and ordered explicit play/pickup observations locate each pre-pickup bottom position, including a played card picked up in the same action. Counts never establish a transfer. Missing source detail skips movement; state-only updates never infer it.

One bounded atomic group may contain the existing play plus multiple automatic pickups, or a manual pickup plus automatic followers. All start only after the matching committed baseline and share cancellation/consumption; there is no sequential replay queue or animation-driven command. Each pickup uses220ms ease-out travel from its old bottom position to the recipient's projected hand zone (own HTML tray for the local seat). Only the recipient's overlay shows the fresh authorized face; all other viewers get the common back throughout travel, with no face text/suit/handle on that overlay. Current public feedback remains independently available in HTML.

Final ownership, fixed-N/round state, input and receipts update immediately, independent of motion completion. Existing 11.5/11.6 availability, suspension/procedure, rollback/resync/epoch, disconnect/uncertainty, resize/hidden, graphics recovery, reduced-motion and teardown guarantees apply to the whole group. New actions supersede it; same-head updates, acknowledgments and recovery never replay skipped/finished pickups. Reduced motion omits travel. No hidden-history reconstruction, disclosure-lifetime change, new dependency or server behavior is introduced. [11.7 acceptance](stage-11-7-acceptance.md) owns executed checks, review and evidence limits. Stump-opening, penalty/discard motion and final assets remain pending.

## Join and restore — 9.2

Enter an exact opaque lobby reference; it is not trimmed or normalized. Joining and successful creation retain only `#lobby=<encoded reference>` in the current URL. This fragment is a nonsecret locator, not a credential or cached membership, and is not sent to the server on navigation. Opening the provided link in another tab shares that browser context's existing HttpOnly cookie. Locator parsing happens on page load; this is not a live hash router. Reload/open the link and explicitly select **Restore my seat**: no identity appears before a fresh authenticated join response, and no mutation runs automatically on mount.

The default join/restore refreshes the existing session and **never issues credentials**. First-time guests must explicitly check the new-guest consent box; only then may a missing session trigger issuance. Consent is cleared after each attempt and never persisted. A named invalid cookie still conflicts rather than being overwritten, and any saved creation reference prevents fresh issuance even with that consent. Explicit new identity creation is not recovery of a lost seat. A locator cannot prove the original guest: an already-valid different guest cookie may be admitted as a new member by the existing join API. Always keep/use the original browser session for restoration; no recovery, identity-substitution detector or guest-self endpoint is promised.

The locator is retained before join dispatch, so a lost committed reply can be resolved with the same target and credential after reload. Creation retry state remains separate and unchanged, even when joining another lobby; **Resume lobby creation** still confirms its original canonical lobby. Shared UI serialization prevents simultaneous create/join actions. Responses allow only the requested lobby, opaque seat, integer position 0–7 and consistent owner flag. No roster/current-game data or cached authority is stored. Unknown lobby/storage share generic unavailable feedback; full/running admission share generic conflict feedback. Existing members can rejoin full/running lobbies; no client-side capacity/game-state guess blocks them. No polling/automatic retry consumes the shared lobby request budget.

Native labeled required/max-length input preserves identifier case/spelling and validates on submission. Updating a locator clears prior custom validity as well as its accessible error state; a failed join cannot leave later creation/restoration browser-blocked. Controls keep visible focus and keyboard activation, with click-to-confirm/new-guest consent explicit.

## Agreements and acceptance — 9.3

After confirming membership, **Refresh agreements** explicitly reads `/api/lobbies/state`; there is no mount request, polling, live lobby push, autosave or credential issuance. Current saved text, acceptance epoch and ordered durable-seat acceptance are allowlisted snapshots. The epoch is only a CAS input: a refresh installs changed acceptance flags even when its epoch is unchanged. It is not a whole-view ordering cursor.

Only the confirmed owner gets an editor. Save uses `/api/lobbies/agreements` with exact `{ lobbyId, expectedRevision, text }`; accept/withdraw uses `/api/lobbies/ready` with exact `{ lobbyId, expectedRevision, ready }`, never an actor/seat/owner identity. Acceptance applies to **saved** terms, not an unsaved draft or general willingness to play. All durable members, including owner/disconnected members, remain required by the existing start gate. Actual edits/new members/successful starts reset all consent; identical saves, individual confirmations/withdrawals, failed starts and accepted start retries do not.

The editor permits empty text and checks well-formed Unicode/no NUL/4096 UTF-8 bytes on submit, not by treating character count as byte count. No trimming/formatting or HTML interpretation occurs. Native textarea input uses browser newline conventions; simply reading and saving existing CRLF terms without editing retains the original exact state string. Read-only text uses React text children/pre-wrap. Original match text and its accepted epoch have a separate read-only panel, never an alias/fallback to current lobby text; null legacy bindings are not fabricated. An unfinished current match disables both mutations, including acceptance, not just owner text editing.

Draft, last verified snapshot and error/refresh state are separate. Conflict/lock 409 is deliberately ambiguous; network, timeout or malformed success may follow a commit. There is no automatic mutation retry or retarget to a newly read epoch. Such failures disable mutations and keep only the old verified snapshot/local draft visibly stale and copyable; auth failures clear the workflow view and request membership restoration without issuing a new guest. Explicit refresh warns that it replaces any unsaved draft and clears old validity errors. Changing confirmed membership discards the entire old widget. Workflow requests share the App create/join in-flight guard, so another lobby operation cannot overlap a pending workflow request. No data or draft is persisted in browser storage.

## Receipt-aware connection and first start — 9.4

After authenticated membership confirmation, **Connect game** creates a fresh same-origin WSS Socket.IO client with handlers installed before `connect()`, `autoConnect:false`, `reconnection:false`, `forceNew:true` and volatile outbound commands. Cookie authentication stays browser-owned; no token, actor/owner, roster, clock or random outcome is supplied. Every `server-message(message, receipt, acknowledge)` echoes its exact opaque nonce promptly, including stale/ignored packets; receipts do not wait for rendering/animations. Only one uncorrelated connect/resync/start operation is pending, with a 15-second deadline. Disconnect/error/timeout drops the displayed baseline and fences old callbacks. Reconnect is explicit, never buffered offline command replay.

Resync uses a **new physical connection**, then sends the existing lobby resync intent. This intentionally avoids treating an old in-flight, uncorrelated state packet as the reply to a newer local resync. Delivery epochs are opaque; retired epochs (bounded to 64 per physical connection) and duplicate sequences are ignored, gaps/malformed used fields fail closed. Action/rollback ordering metadata is consumed but never becomes an authoritative state or observation cache. A new epoch's notice/action may precede its state. Same-head control states are installed; no monotonically increasing action-version filter rejects legitimate rollback/replacement. Only current validated state updates the displayed head, not command/start acknowledgment heads or historical identities.

An `unavailable` attaching response is **not proof of an unassigned lobby**. It permits an explicit owner proposal `start-match` with `expected:null`; the server alone checks actual routing, ownership, roster and consent. A verified assigned head with `state:null` remains an assigned match and disables a new first-start proposal. It does not become an empty lobby or authorize a new game. This increment deliberately does not implement successor starts.

Before first start dispatch, `sessionStorage` saves exactly `{version:1,requestId,expected:null}` under `penky.first-start.v1.<lobbyId>`. It is a nonsecret immutable proposal, not credentials, trusted membership or a current-head cache. Corrupt/unavailable storage blocks replacement of an uncertain original intent. Explicit **Retry original first start** reuses the exact request/intent across disconnection/reload, including known rejection or lost acknowledgment; there is no automatic retry/retarget. A matching successful/duplicate start acknowledgment triggers fenced reconnect/resync, never installation of its possibly historical game ID. Socket/HTTP controls share operation guards; idle stream updates do not release another widget's request lock. Missing/expired original credentials never cause socket-side guest issuance.

At the 9.4 baseline, the read-only summary retained only checked head, phase, public seat/card counts and suspension/connection metadata, discarding own cards, table faces, procedures, timed disclosures and fresh action observations. The 9.5 extension below adds bounded own-card/disclosure/draw-actor presentation, not replay of that discarded data. The decoder validates the used subset, not a pretend full decoder of every future projection field. Game/branch changes invalidate the prior agreements widget/draft without fetching or changing server consent; the UI warns to refresh agreements again. Same-route control updates/resync do not repeatedly erase drafts. No generic JSON view, history replay, permanent trump or dealing-turn hint is introduced.

## Manual dealing and transient disclosures — 9.5

**Draw card** clicks the face-down deck during an attached, running dealing phase. No next-recipient/turn inference disables attempts: accepted out-of-turn violations report the actual actor, keep no card and leave the initial notice unconsumed. Each deliberate click uses a fresh request ID with only the confirmed game/branch. Only one draw is pending, with no optimistic movement; matching accepted/rejected acknowledgments update feedback, never the baseline head. Disconnect/timeout is uncertain; reconnect and inspect before a new deliberate attempt. No draw retry, automatic replay or persisted draw reference is offered. Rotated/rollback streams invalidate obsolete pending draws and late acknowledgments.

`GameStream` now validates/detaches authorized own-hand faces and opaque own-stump handles, initial notice/reveal fields and relevant fresh draw observations. `DealingView` renders hand faces and closed backs without exposing handles or other seats' faces. The last actual draw actor/destination (or out-of-turn rejection) is separate from authoritative state, retained across the immediately following state only as current feedback, never reconstructed from count differences or replayed on state-only reconnect. Unused procedure/action observations remain discarded, not a private knowledge cache.

D002's initial notice may reissue only from a current server projection before the first successful draw. Public final-card presentation uses a monotonic removal deadline anchored when receiving the server's remaining duration. Same running timer updates can shorten but never extend it; duplicate positions/rerenders cannot restart it. Pause/procedure suspension hides the face, and a genuine resume uses the newly projected remainder. Expiry, disconnect, rollback, new epoch and unmount clear display/obsolete timer work. The recipient's ordinary private hand still includes their card. No permanent trump, public reveal history or next-recipient indicator is rendered. This is approximate local removal, not authoritative clock synchronization or a timer command.


## Penalty contribution/refusal — 9.6

`PenaltyView` consumes only the current allowlisted penalty: public recipient/reason/eligible seats, its timer and the viewer's **own** response. A native labeled required select contains only own hand cards, and explicit submit reserves the chosen card; changing selection never submits. With fewer than two hand cards donation is unavailable, but an eligible seat can still explicitly refuse. Closed stumps are never donation options. No other responder selections or inferred response counts appear.

`GameConnection` captures the confirmed game/branch/procedure timer ID and selected own card (or null for refusal) in one existing `penalty-response` intent. One command is pending; acknowledgments update feedback, never hand movement, reservation state, transfer faces or current head. Only a server baseline confirms an own reservation/refusal, and cards stay in donors' hands until authoritative completion. Selection is in-memory and keyed by game/branch/procedure; state gaps, confirmed response, card removal/last-card status, pause/expiry, procedure/route/epoch changes, rollback, disconnect and resync clear obsolete drafts. Lost/ambiguous replies require explicit reconnect/inspection, with no response retry, offline replay or selection persistence. Other active procedures disable dealing rather than attempting to continue through them.

Penalty timers are anchored to monotonic receipt time. Updates of a running timer can only shorten its deadline; a paused timer freezes the server's remaining duration, and a resumed same-ID timer anchors a new deadline using that remainder. `RemainingTime` is a reusable display with non-live countdown text, avoiding repeated screen-reader countdown announcements. Zero is valid while awaiting the server. Reaching local zero disables response and clears an unsent selection, but sends no expiry/refusal and never fabricates completion or the interrupted turn.

Fresh `penalty-transfer` observations are strictly bounded, detached and accepted only when the viewer is the donor or recipient. Their separate current-action feedback survives the following baseline, then clears on the next action, route/epoch/rollback, assigned-null state, disconnect/uncertainty or explicit resync. No transfer journal/history/reconnect replay is added; recipients never learn reservations before completion. Existing hand visibility remains independent of feedback.


## Click-based play, bottom pickup and own stump — 9.7

During running between-round/round play, hand-card buttons attempt `play-card`, **Take bottom card** sends `take-bottom` without a table-card selector, and **Use closed stump** sends the same `open-stump` command whether it becomes a legal opening or a punishable private peek. All use current game/branch and own opaque handles, never client actor/owner identity, expected version, trump, turn/beat legality or opening-right inference. Empty-table pickup attempts remain possible so a technical rejection is distinguishable from a deliberate out-of-turn violation. Phase/procedure/pause/active-seat and single-pending-operation gates are not legality hints. Dealing still uses its separate draw control; ordinary stump controls do not add dealing/reveal-phase peeking UX or change the server's broader command contract.

`GameStream` validates/detaches public cards in bottom→top order plus server-projected round number/fixed target/turn and between-round leader. It retains the phase string for existing summary callers; result redesign remains later work. `PlayView` renders the ordered table, projected round context and bounded current-action play/take/open/violation feedback. Automatic pickups and a played card that immediately discards remain observable even when absent from the final table. This is replaced on the next action/reset, not an accumulated face history. Other seats' stump-opening observations have no face; only the owner receives it into their ordinary private hand. No optimistic movement or ack-driven head/face installation occurs. Move timeouts/disconnects are uncertain; explicit state-only resync never replays commands or observations.

The operator approved D002's browser peek policy: an actor-only nonmodal notice ends on dismissal or when its associated penalty ends/changes, whichever first, and clears on pause/disconnect/resync/rollback/game change. There is no countdown, reopening, persistence or replay. A fresh peek observation waits for the associated own peek-penalty baseline before display; the action/state gap is not mistaken for completion. Later state-only updates cannot resurrect a dismissed/cleared notice, and a separate new illegal click is a separate punishable observation. The closed stump never moves because a notice is shown. Native buttons supply keyboard activation without extra key handlers or a confirmation/eligibility prompt.


## Deck/hand drag equivalence — 9.8

`CardDrag` stores only an ephemeral own-card intent/pointer origin, never faces or optimistic card locations. An eight-pixel threshold distinguishes a native tap from a drag. The React adapter captures primary-button pointers and hit-tests release coordinates against own-hand/public-table targets, not the captured event target. A temporary fixed seat/table drop strip makes destinations reachable on long/narrow pages; a deck drop still expresses only draw, so the server may place a closed stump instead of a hand card. Native buttons remain click/Enter/Space alternatives, with no turn/beat solver.

A valid release clears gesture state before invoking the same `drawCard()`/`playCard()` methods. Per-pointer suppression consumes the ensuing pointer click even if the command is already acknowledged; keyboard/assistive clicks remain usable. Outside drops, Escape, pointer cancellation/capture loss, competing contacts, window blur/hidden state and unmount send no command. Mixed mouse/touch/pen contacts can each be primary: cancelled contact cohorts remain blocked until they end, preventing source-handler takeover after document-capture cancellation. A fresh physical press starts a new interaction rather than replaying the old one.

The common connection subscriber cancels synchronously before **every** client publication is displayed, including same-head controls/new epochs and action/state gaps. Busy changes also cancel. This deliberately conservative policy clears held gestures on pause/procedure/state/source changes, rollback, disconnect/resync and game/branch replacement without adding a protocol reset field or reusing penalty selection. No gesture is queued, persisted, retargeted or retried. Source buttons alone use `touch-action:none` and prefixed/unprefixed user-select suppression; the document, ordinary text and other controls keep normal scrolling/selection. Highlight/status text identifies only the input destination, not whether play is legal; no card or hidden face moves during dragging.


## Retained lobby chat — 9.9

The operator approved extending the existing shared `GameConnection`, not adding a second socket that could retain seat presence after **Disconnect game**. An unavailable/unauthorized resync result can leave the client attached for chat without a game baseline; it never proves unassignment or authorizes a post itself. The server still checks credentials and durable lobby membership for every request. Existing state/action delivery receipts remain immediate, and chat replies never enter `GameStream` or install their possibly abandoned head as current state. Connection failure/unmount fences late replies without issuing credentials.

`LobbyChat` strictly allowlists each public row and nested context. Text is nonempty, verbatim, well-formed Unicode/no NUL, at most 4096 UTF-16 units; whitespace is not trimmed. A labeled native textarea and explicit submit preserve multiline input without custom Enter handling. React text children/pre-wrap render markup literally. Server author seat/null, original time, message/sequence and original game/branch/scope are shown as original metadata, never inferred from the current match. Retention does not establish valid current claim evidence.

Only one shared connect/game/chat operation is pending. A post freezes its messageId/text; uncertain explicit retries keep both while allocating a new requestId. Reply confirmation must match the own seat, ID and exact text. There is no automatic retry, offline outbox or local storage. Draft/pending original identity survive disconnect/reconnect and rollback only within this mounted lobby; **keep the tab open** for retry. Reload/membership switch/unmount discards this retry locator, not the server message. Re-entering text after reload is a new deliberate post, not a retry promise.

History and posting are separate: at most one 100-row page plus last confirmed post is kept in memory. Each history page replaces the previous page; a last post already in that page is not displayed twice. Canonical decimal sequences use BigInt-safe comparisons, allow gaps and must increase strictly. Next paging uses exactly the last returned history sequence, never a post reply's sequence; empty pages preserve their requested cursor. A short byte-limited page is not completion, and empty reads do not rule out later messages. Refresh/read-next are explicit; no live push or polling is added. Agreements remain separately accessible.


## Loopback HTTPS development

The source-only development launcher composes:

```text
browser -> loopback HTTPS front door + Vite assets
        -> certificate-verified loopback HTTPS/WSS PenkyTransport for /api/ and /socket.io/
        -> existing PostgresGuestAccess/PostgresGameHost
```

The upstream preserves the browser's exact Origin and cookie; it does not enable forwarded-header trust, rewrite authorization, terminate into HTTP, disable upstream certificate validation or change existing business routes. Vite filesystem serving is restricted to client sources/node_modules; server sources are denied and no server environment variables are exposed by the frontend configuration. This is **not** a production proxy/deployment mode. Both polling and WebSocket upgrades on `/socket.io/` preserve exact Origin/cookies and verify the upstream CA. Vite middleware mode is bound to the actual HTTPS front server for upgrades. Teardown drains transport/host work before destroying remaining front-door TCP/upgrade sockets. The development HMR socket remains separate from game transport.

Requirements: Node 24+, npm, a separately migrated development PostgreSQL database, and developer-owned local TLS key/certificate with a SAN for `127.0.0.1`. Supply a CA chain when needed; for self-signed local certificates the same certificate is the default upstream CA. Do not put TLS keys or database credentials in client source or public environment variables.

Example in a shell with these environment variables already set:

```sh
# DATABASE_URL points to your intended development database.
# PENKY_DEV_TLS_KEY / PENKY_DEV_TLS_CERT point to your private local TLS files.
# PENKY_DEV_TLS_CA is optional for the upstream CA chain.
# PENKY_DEV_PORT is optional, defaults to 5173.
npm run db:migrate  # explicit operator action, never automatic in npm run dev
npm run dev
```

The launcher prints `https://127.0.0.1:5173` (or the configured port), uses bounded pool connection/statement timeouts, logs fixed errors without SQL/credentials and drains frontend/transport/host/pool on shutdown. It never installs certificates or runs migrations itself. Public test fixtures are **not** development credentials for valuable data or production.

## Build, typing and linting

`npm run build` preserves server JS/declarations in `dist/` and additionally builds browser assets in `dist/client/`. Development sources and client sources are excluded from server emission. Vite is not a production asset-hosting policy. No new server API, schema or persistence format is introduced.

`tsconfig.client.json` checks JSX/DOM code separately. Shared protocol DTO type references currently traverse server source types, so Node ambient declarations are available for type checking only; imports into the runtime browser bundle remain type-only. Client lint rules prohibit runtime imports of Node/server/runtime/persistence/engine/projector/message-builder implementations. No Redux/query framework or React refresh plugin is required by this slice. Format/lint/type gates include TSX, CSS, HTML, root browser configs and browser tests, not merely existing Node TS files.

## Verification

Use the commands below for current checks. Exact historical per-slice totals/fixture descriptions remain in [the verification ledger](archive/browser-verification.md); do not add those counts or treat old exclusions as missing current features. Explicit screenshots contain only authorized lobby identity/agreements, not credentials, hidden card state or faces; HTTP traces are off, cookie values are excluded from assertion diagnostics.

```sh
npm run check  # formatting, lint, server+client types, Node tests, both builds
# Confirm this is a disposable *_test database; suites may inject DB failures.
PENKY_TEST_DATABASE_URL=postgresql://.../penky_test npm run test:postgres
npx playwright install chromium
PENKY_TEST_DATABASE_URL=postgresql://.../penky_test npm run test:browser
```

Browser tests fail rather than silently skip if the disposable database variable is absent or lacks `_test`. The fixture uses real migrations, real PostgreSQL and actual HTTPS frontend/backend. Only its isolated headless browser contexts accept the public localhost test certificate; the upstream verifies its CA and global TLS verification/OS trust are never disabled. A server-injected clock tests expiry without a production time-control endpoint. Every test receives its own composition and isolated browser context; no private grants, SQL identity fixtures or cached seat authority drive the UI.


## Stage 9.10 — claims and voting (verified)


The approved spoken episode identifier is an exact manual entry only (`autoCapitalize="none"`, `autoCorrect="off"`, spellcheck disabled). It is never generated, inferred, suggested or automatically reused; submission clears it. Chat choices display immutable message IDs/authors. Action choices contain the latest 50 fresh visible command IDs, not card IDs or a history inspector; disconnect/epoch/branch resets discard these locators. Retention does not establish current evidence eligibility. No author or scope is supplied by the client.

Native labelled forms and buttons use the existing shared singleflight connection. Drafts reset on version/pause/route/procedure changes. Captured game/branch/procedure bindings prevent a stale ballot click targeting another ballot. Only own votes are decoded/displayed. Nested withdrawal pauses are displayed as frozen ballots, without 9.11 controls. Local timer zero never settles a vote. Technical acceptance/rejection/uncertainty are polite status messages, not inferred social verdicts; authoritative penalty procedures remain the observable punishment feedback.


## Stage 9.11 — withdrawal controls (verified)

Current own ballots offer explicit withdrawal requests. Other eligible seats, including the accused, may approve or refuse; the claimant cannot answer. Strict decoding retains only own boolean/null approval, a separate consent timer, and the suspended original ballot/own answer. Local zero sends nothing and never settles the procedure. Captured game/branch/claim/procedure references, singleflight, epoch/rollback reset and disconnect uncertainty prevent replay or retargeting. No queue listing, hidden answers or new server contract is exposed.


## Stage 9.12 — presence and replacement controls

`PresenceView` displays only allowlisted connected/absent and human/bot metadata. Present active humans may propose an absent human-controlled active seat or answer their own current replacement ballot. The server checks the strictly-more-than-thirty-second wait; no absence timestamp/countdown or readiness guess is added. Explicit same-cookie reconnect restores state only and automatically cancels replacement voting or restores human control after the current atomic action. Bot assignment is not bot decision logic.

Replacement timer receipt anchoring is independent of nested gameplay timers: control voting runs during suspension, repeated snapshots cannot extend it, and local zero disables responses without inventing completion. Exact route/procedure bindings, singleflight, request correlation and lifecycle resets discard obsolete commands/feedback; lost replies become uncertain and never automatically replay. Only own replacement vote is retained.


## Stage 9.13 — owner metadata timeline

Explicit **Refresh owner history** and **Read next history page** use the shared connection and paged current-match owner API. Strict public-record decoding and cross-page snapshot/head/closure/order checks preserve every descriptor, action and audit. Incomplete pages are visibly partial and non-selectable; stale/error results require explicit restart. Short pages do not imply completion. Stream receipt/sequence handling remains shared, and history never overwrites live state. No local storage, automatic retry, extra socket or unbounded legacy history request is added.

The table renders active/abandoned labels, inherited origins, audit-only ordinals and metadata summaries as React text. Historical own cards are no exception to redaction. Complete active/open rows permit keyboard/native-radio selection of the exact server selector; this is not rollback execution. Authoritative live changes, refresh, stale/malformed pages, disconnect, resync, epoch/route/rollback changes clear traversal/selection. Owner membership is a presentation hint; real server authorization remains required, including finished/null-state ownership. No9.14 confirmation/dispatch is included.


## Stage 9.14 — owner rollback and interaction reset

A native modal reviews the exact selected ordinal target and warns that players cannot forget already seen cards/trump. Cancel has initial focus; native Esc/focus handling is retained. Confirmation binds the selected snapshot and fails closed when it changes. There is no private preview or other players' approval workflow.

Only explicit confirmation sends the existing rollback intent. The complete original request is frozen in mounted memory for **Retry original rollback** after uncertain delivery and explicit reconnect; neither target nor request ID is regenerated from refreshed history. No automatic resend occurs. Reload/unmount loses this reference; it is not durable recovery. Historical/duplicate acknowledgment heads never replace current game state.

Fresh metadata-only participant notices show actor/ordinal target/result. Stream sequencing suppresses duplicate/reconnect replay. Central interaction revision clears held gestures, uncontrolled evidence forms, procedure/card/history selections and stale pending work, but keeps retained chat and its immutable original context. Authoritative state alone restores the table, procedures and counts; current disconnected participants can keep remaining time frozen. No replayed peeks/transfers, account recovery, timer authority or 9.15 result changes are added.


## Stage 9.15 — current results and successor

`ResultsView` renders the existing safe last-player/all-won/draw projection, including earlier `won` statuses. The result is retained as a typed detached value alongside the established phase string. Remaining draw participants are not silently relabeled losers; revision1.4 repetition-loss/minigame changes remain Stage11a, not UI rule substitutions. Finished state grants no extra card visibility.

Owner next-match proposals capture the exact observed finished raw BranchHead and immutable request ID. Fresh all-member acceptance of saved agreements remains server-authoritative; the UI offers explicit refresh/acceptance, never infers general readiness. Failed admission leaves old rollback/consent intact; a real new member resets everyone, and actual successful start resets once. First-start persisted format is unchanged. Successor retry references are mounted-memory only: reconnect and explicitly retry the original request without retargeting; reload/unmount loses the reference. No automatic resend/outbox or durable successor-recovery promise.

Accepted start acknowledgments can be historical; they only trigger physically fenced state-only resync. Current server state establishes match identity and clears obsolete gameplay/history/confirmation interactions, while retained lobbychat/original contexts remain separate. A pending/failed start alone does not close rollback; the actual server handoff does. Complete-match/bot acceptance is recorded separately below; minigame behavior is not implemented.


## Stage 9.16 — approved automated acceptance

`tests/browser/acceptance.spec.ts` completes isolated2/4/8-seat matches over real HTTPS/PostgreSQL using native UI creation/join/consent/start and every gameplay mutation. Decisions read only the public turn/table DOM, the acting seat's own hand DOM and the remembered temporary reveal. There are no trusted match fixtures, engine-backed finishers, Node gameplay sockets or fabricated game replies. Test-only WebSocket instrumentation forwards traffic and drops one exact real draw acknowledgment; it does not create authority. The injected wall advances guest/rate-policy windows, not host gameplay deadlines; the real reveal and replacement waits elapse normally.

Two-seat acceptance verifies uncertain committed draw, explicit reconnect/no resend, complete play and state-only final resync. Four-seat acceptance composes retained exact chat, spoken claim/vote/withdrawal, nested suspension, replacement cancellation plus assignment/human handback, wrong-turn draw, queued penalty reservation/refusal/private transfer, owner history/native warning/rollback and continued match completion. Eight-seat acceptance includes360px layout and a CDP-emulated touch draw. All wire privacy checks repeat after final resync; private peek delivery is tied to the actual originating seat/page, and resync cannot replay observations. Legitimate server repetition draw is a result, not a test-forced finish. Tests fail at finite1000 moves/per-command guards, never automatically retry a failed gameplay mutation.

### Evidence matrix (operator approved)

| Area | Executed automated evidence | Manual/other-platform status |
| --- | --- | --- |
| Complete matches | Chromium2/4/8 isolated UI contexts; final run2seat24.3s last-player,4seat1.5min draw,8seat4.0min last-player | Human multiplayer playtest not performed |
| Keyboard | Native Enter draw and existing keyboard/cancel/focus controls in full suite | Human keyboard/assistive-technology usability unverified |
| Touch | Chromium CDP-emulated touch draw in full8-seat flow; existing touch/drag cases | Physical/native touch devices unverified |
| Layout | Automated360px no-document-overflow; existing narrow/table/dialog checks | Human visual/usability review unverified |
| Browser engines | Configured/cached Chromium only; latest complete gate in [Stage10 acceptance](stage-10-acceptance.md) | Firefox/Safari explicitly unverified |
