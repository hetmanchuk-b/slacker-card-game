# Decision register — approvals and remaining questions

**Owner:** D001–D014 approval text and scope/amendments, retained below without changing any decision. All listed D-decisions are approved; origin-slice exclusions (for example “not implemented” at the time of approval) are historical scope, not today's architecture or a fresh authorization. [The roadmap](../IMPLEMENTATION_PLAN.md) owns implemented status; the [capture ADR](transport-capture-adr.md) owns its separately approved design.

Remaining revision1.4 mechanics are not silently resolved here: follow [rules§16.5](game-rules.md#165-питання-до-реалізації), the preserved post-MVP [Stage11a specification](stages/stage-11a.md) and the existing operator approval workflow. Preserve already approved parameters/decisions. New contradictions require a decision before affected implementation, not reinterpretation of an archived checkpoint.

## D014 — Playable-MVP product priority and release boundary

**Approved by the user's product-priority instruction:** ship the existing coherent multiplayer shell; remove Stage11a from the MVP/release-critical path; defer the entire minigame and associated revision1.4 result changes while preserving its specification; retain revision1.3 results and guest authentication; defer username/PIN, physical-device/private-LAN HTTPS, comprehensive cross-browser/expanded accessibility certification, speculative optimization, additional fleet stress and nonessential effects. Preserve working functionality/tests, authoritative rules/intended violations, privacy, replay/state integrity, persistence/reconnect/recovery, essential security/regression gates, secure basic deployment and a real manual multiplayer playtest.

The existing contrast/accessibility implementation slice is committed and verified. The original priority instruction authorized documentation/planning only; the subsequent approval below authorizes increment-based continuation, **not automatic completion of all stages**. [Roadmap](../IMPLEMENTATION_PLAN.md), [Stage11](stages/stage-11.md), [Stage12](stages/stage-12.md) and [shared gates](stages/completion-gates.md) own the revised scope.

**Subsequent user approval:** the additional reductions and remaining MVP order are approved. Final-art replacement is not mandatory if existing assets achieve an acceptable visual result. **Readable cards, coherent styling, natural-looking wood, comfortable/intuitive interactions and immersive game-like presentation remain MVP acceptance requirements.** Optional polish, speculative optimization and additional exhaustive scenario/fuzz/capacity campaigns/infrastructure beyond critical needs are deferred unless a concrete MVP blocker requires them. Existing tests and concrete correctness/security/recovery gaps are not deferred. Execute one bounded increment, verify/review, update HANDOFF and stop; the current task is shell-acceptance triage only. No minigame mechanics, identity architecture or final-asset integration are newly approved.

**Latest human review / bounded continuation approval:** the user confirms flicker persists with card interactions/every move, considers card size improved but rejects the provisional face design, and explicitly approves integrating the existing36 SVG faces under `docs/design/variant-a/faces/`, leaving backs/wood unchanged. This is face-proof acceptance plus bounded face-integration authorization, not whole-shell or back/wood approval. Chat is excluded from the player-facing MVP; remove its UI in a separate bounded increment without deleting existing implementation/tests or weakening retained storage/privacy guarantees. The requested penalty change is presentation/input only: slightly dim the background, show a contribution prompt, and let an eligible donor click an own-hand card to submit the existing penalty response instead of an ordinary play. Preserve last-card/stump restrictions, explicit refusal, deadlines, reservations until server completion, privacy and all existing rules. No automatic donation, new penalty mechanics, identity, protocol or persistence changes are authorized. Continue step by step, prioritizing a demonstrated flicker cause before the other approved increments; verify/review/publish and stop after each.

**Approved ordinary-update presentation amendment:** after screenshots demonstrated the complete card/seat layer disappearing during every action/state gap, the user explicitly approved keeping the last committed ordinary table visible until its next matching state. Stale input must be blocked immediately; transient notices/reveals keep existing deadlines and clearing. This is display-only, never authority or optimistic ownership. Retention is limited to the same game/branch/epoch/reset revision and a verified adjacent ordinary update; rollback, resync, disconnect, uncertainty and identity/route/epoch changes clear it immediately. This supersedes the blanket graphical-card/label clearing rule during those ordinary gaps only, not the authoritative stream's null-state/input/reset or privacy contracts. No procedure/result cache, receipt delay, command queue/retry, rules, protocol or persistence change is approved. Implement/review/publish this one bounded continuity increment, then stop.

### Latest human acceptance amendment — MVP-01–MVP-05 (planning checkpoint)

The user explicitly **rejects current whole-shell acceptance** and requires the five improvements specified in [Stage11's current amendment](stages/stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05). This supersedes earlier D014 username/PIN deferral, guest-only product scope, presentation-only penalty restriction and the instruction to obtain more human feedback before identifying concrete work. Existing guest identities, seat/owner bindings, restoration, reconnect, privacy, persistence and replay guarantees must survive the changes. Earlier face appearance and reported flicker remain accepted unless regression evidence appears; Chat exclusion and all unrelated deferrals remain.

Approved requirements: automatic entry for all connected participants after authoritative host start, manual resync retained for recovery; simple returning-player name/PIN authentication (name maximum32 characters) and table seat names, secure PIN verifiers and brute-force protection; centered penalty notification/response overlay with offender seat/name/reason, applicable Reject action, undesirable-card contribution instructions and remaining time, accessible hand, **60-second penalty decision timeout only**, immediate completion after all required decisions and unchanged suspension/disconnect/recovery/transfer mechanics; subtle stable cosmetic public-card offsets/rotations and a modest readability increase within the existing zone; natural warm wood, rim/depth, lighting/contact shadows following existing approved references without scene redesign or reopening faces.

This request authorizes **inspection and documentation/planning now**, followed by presentation of the revised order **before implementation**. [Guest access's proposed identity design](guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented) is not an approved schema/session/security policy. Confirm its explicit choices before identity implementation; any necessary incompatible replay/persistence/public-contract change also requires approval before affected code. Wood-direction refinement is required; this does not automatically accept or authorize importing the previously unaccepted wood/back proof or a new asset source. Reuse approved references and existing runtime seams; source/license/integration gates remain where applicable.

**MVP-06 human visual acceptance — approved:** the user initially questioned card size, then withdrew that concern after clarification that only the temporary final-deal reveal is enlarged and the normal public pile is unchanged. The user explicitly confirmed “this temporary final-deal reveal is good. Accepted” for implementation `077679b`. This accepts the bounded reveal presentation without size/code corrections; it does not accept the whole shell, resolve the eight-seat claim blocker, waive final gates or authorize R4/R7 continuation. [Acceptance/evidence](evidence/stage-11-shell-wip/final-card-reveal/README.md). Wait for separate continuation approval.

**MVP-06 bounded continuation:** after MVP-05 human acceptance, the user separately requested continuation of the next approved, dependency-ready increment under AGENTS.md. This authorizes only the planned central final dealt-card presentation while preserving D002 and all existing contracts. [Implementation/evidence](evidence/stage-11-shell-wip/final-card-reveal/README.md) records technical verification/review and the subsequent bounded human visual acceptance. Stop before final R4/R7; no whole-shell acceptance, claim-blocker waiver, gameplay/protocol/persistence change or later-stage continuation is granted.

**MVP-05 human visual acceptance — approved:** after the desktop/narrow real-play captures from implementation `e859dcd` were presented, the user replied “Looks good for me”. This accepts the bounded existing procedural wood/rim/contact-shadow presentation. It does not accept/import the old wood/back artwork proof, waive replacement source/license/proof/integration gates, accept the whole shell, resolve the potential eight-seat claim blocker or authorize MVP-06. [Acceptance/evidence](evidence/stage-11-shell-wip/wood-treatment/README.md). Wait for separate continuation approval.

**MVP-04 human acceptance and bounded continuation:** after the retained desktop/narrow/large-hand/real-play captures were presented with a request to approve MVP-04 and authorize MVP-05, the user replied “Approved”. This accepts MVP-04 public-card presentation and authorizes proceeding toward MVP-05 only within its existing requirements. It does not accept the old wood proof, select a new source or waive source/license/proof/integration approval before replacing wood assets. [Acceptance/evidence](evidence/stage-11-shell-wip/public-placement/README.md). Whole-shell acceptance, the potential eight-seat claim blocker and all later-stage gates remain open.

**MVP-03b human acceptance and ordered continuation:** the user explicitly approved visual/usability acceptance at `3b0db58` and authorized continuing the approved increment order. Keep the49/50 browser gate qualified, not fully passed. The unresolved eight-seat claim disconnect is a potential MVP blocker requiring targeted investigation before final R4/R7 acceptance. Do not reopen the penalty implementation absent regression evidence or begin a broad transport redesign. [Acceptance/evidence](evidence/stage-11-shell-wip/penalty-centered/README.md).

**MVP-03a unreleased-data clarification and execution approval:** the user explicitly confirmed there are no released matches/production game data and waived backward compatibility with obsolete10-second penalty histories. Implement60000ms using the simplest correct current contract, preserving current replay/persistence/suspension/rollback/recovery and all-answer immediate completion; unrelated timers stay unchanged. No legacy readers, dual-format support or compatibility migrations solely for obsolete development data. History archive v2 is the single current format; v1 is rejected, not silently reinterpreted. Identify incompatibility/reset needs before destructive operations; existing accounts/databases are not approved for deletion. Fresh isolated disposable test storage is used for verification. Stop after MVP-03a; MVP-03b is not authorized. [Evidence](evidence/stage-11-shell-wip/penalty-60s/README.md).

**Subsequent execution approval:** the user approved the revised increment order and explicitly authorized **MVP-01 only**, with smallest sufficient implementation, required verification/independent review, updated HANDOFF, commit/push and a stop. This supersedes the planning-only continuation boundary, not the unresolved identity/security design choices: keep MVP-02a minimal name/PIN without account-management expansion. Stage11a and all unrelated post-MVP deferrals remain. [MVP-01 evidence](evidence/stage-11-shell-wip/automatic-entry/README.md) records the bounded implementation and qualified verification; no whole-shell acceptance is implied.

**MVP-02a policy approval — complete, implementation not started:** the user approved the minimal policy with **case-insensitive unique names, original casing preserved for display, consistent Unicode normalization/case folding at registration/login and database-enforced uniqueness**, retaining the1–32-character limit. Accept **any6–12-digit PIN**, leading zeros preserved, including simple/sequential/repeated/predictable PINs: **no complexity requirement or denylist**. Use asynchronous scrypt with appropriate security parameters and bounded hashing concurrency. Keep one active session credential per stable identity; session revocation must invalidate existing authenticated WebSockets, and login rotation invalidates the obsolete credential. Preserve stable player identity, seats, room ownership and restoration/reconnect. The proposed durable5-failures/15-minute temporary cooldown plus IP/request/concurrency bounds and guest migration/returning-login policies are approved; explicit sign-out precedes identity switching, no silent merge/adoption. Clearly warn players that forgotten PINs cannot be recovered in the MVP. [Guest access](guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented) owns the complete approved policy. No extra account-management features or external auth dependencies. This continuation records approval, completes MVP-02a and **stops before MVP-02b implementation**; concrete technical settings and future executable verification are not claimed shipped.

**Subsequent MVP-02b continuation:** after policy approval, the user authorized the next dependency-ready increment under AGENTS.md. The bounded [server name/PIN implementation](evidence/stage-11-shell-wip/player-auth-server/README.md) now uses existing stable identity/cookie/SQL seams, PostgreSQL18 Unicode-generated uniqueness and asynchronous bounded scrypt, with no account-management expansion or policy change. Review's backward-time credential-rotation finding was fixed test-first. That server-only publication stopped before MVP-02c forms/public table names/no-recovery notice. No Stage11/whole-shell acceptance or Stage11a/deployment advancement is implied.

**Subsequent MVP-02c continuation:** the user explicitly approved the existing client HTTP, public projection and real HTTPS-browser test seams and authorized only minimal shell-consistent registration/login/sign-out and public seat names, including all valid6–12-digit PINs,32-character non-overlapping name labels and preserved identity/owner/reconnect guarantees. [MVP-02c evidence](evidence/stage-11-shell-wip/player-auth-client/README.md) records implementation, test-first review fixes and bounded technical gates. No policy/account/schema/gameplay expansion or human usability/visual acceptance is implied. Stop after02c documentation, review and publication; do not start the next increment automatically.

**MVP-02c human-acceptance correction:** the user rejected the initial registration/auth interface and authorized one bounded follow-up: reproduce registration in the running app first; show a dedicated registered-authentication-first Sign in/Create account screen instead of `<details>`/pre-auth lobby controls; automatically show lobby UI after successful auth; require matching Confirm PIN only during registration; use labeled keyboard-accessible trailing eye controls inside PIN fields; keep warm restrained Penky styling and clear states, with no new UI dependency. Approved PIN/name/guest migration/security/seat/owner/recovery policies are unchanged. Server contracts remain preferred, with only minimal correction justified by a concrete defect. [Follow-up evidence](evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) records the retained-cookie entry-state reproduction, minimal cookie-bound name-only session proof, real launcher flows/screenshots and final technical gates. Original clean registration succeeded in investigation; no universal fresh-registration defect or human acceptance is inferred. Stop after follow-up review/documentation/publication, before MVP-03a.

**MVP-02c human acceptance — approved:** after reviewing the corrections at implementation `613a474`, the user explicitly approved MVP-02c's corrected authentication flows and visual presentation and requested documentation/HANDOFF recording only: **do not continue yet**. This supersedes the pending human recheck, not the initial UI rejection, technical evidence qualifications or unrelated stage gates. [Acceptance evidence](evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns the bounded record. No Stage11/whole-shell acceptance or MVP-03a implementation authorization is granted.

## D013 — Exact play/pickup opening proof (prerequisite to10.9)

**Status:** operator approved this bounded amendment to D007/D011 after read-only trace/proof investigation. Newly learned entitlement requires a fresh exact committed action pair at an adjacent same-game/branch head, prior remembered `round:n` or `between-rounds:n`, final `between-rounds:n+1`, a nonempty projected list containing only plays/pickups, and an active own seat with final empty hand and remaining stumps. The final boundary ends automatic round movement; no permitted suffix changes this seat's counts or consumes its new right. Other-seat private transfers can be omitted from a seat's observations, so the proof is not a claim that no hidden events occurred globally.

Baseline-only/missing/empty duplicate-redacted/gapped/wrong-round transitions remain unknown. No same-head retrospective repair or regrant; rollback uses exact earlier permitted checkpoints, missing knowledge stays unknown, and recovery never replays archives as fresh. Own transfers, openings or violations do not qualify. Waiting remains required wherever proof is absent. No public right hint, persistence format, authoritative lookup, strategy or complete-match acceptance is authorized. This is one prerequisite increment, not completion of10.9.

## D012 — Conservative bot procedure decisions (10.7)

**Status:** operator approved explicit abstention on every eligible unanswered claim ballot, without evidence-type inference; explicit approval on every eligible unanswered withdrawal consent; and continued explicit refusal for penalty contributions, without a card-contribution strategy. Withdrawal approval is consent, not ballot abstention or silence. Bots never originate accusations, withdrawal requests or human-only replacement votes. Only the currently active eligible unanswered procedure is acted on; suspended ballots, pauses, nested timer semantics and existing stale-work fences remain authoritative. No new evidence projection or gameplay rules are authorized.

## D011 — Conservative legal play and unknown opening rights (10.6)

**Status:** operator approved waiting when permitted memory cannot prove an opening right, even indefinitely. A bot opens only on its own turn with an empty hand and a positively remembered right for the current round. Unknown rights must never be guessed, probed by a punishable peek or bypassed by a potentially forbidden pickup. Legal hand play continues independently. Unknown trump permits only beats legal for every possible trump, not treating unknown as known no-trump. This slice adds simple leads/beats/pickups and mandatory proven openings, not strategy search, voluntary out-of-turn opening or new social policy. Memory is never expanded using authoritative rights or private-history reconstruction. D013 subsequently permits the exact play/pickup boundary proof; unknown-right waiting remains unchanged elsewhere. Complete-match liveness with missing knowledge remains explicitly unproven.

## D010 — Legal dealing and unknown-order fallback (10.5)

**Status:** operator approved drawing only from the seat's private initial notice or remembered successful clockwise draws. If that knowledge is missing, wait without drawing until a fresh permitted observation establishes the order, even if dealing temporarily stalls. Never consult authoritative dealing order, infer card faces from opaque handles, reconstruct missed trump reveals or submit timer-expiry commands. Remember only legitimately permitted reveals, with unknown distinct from known no-trump. Wait through procedures, suspension and final reveal. This authorizes dealing/reveal integration only, not round-play or additional social policy.

## D009 — One safe autonomous action and bot-only admission (10.4)

**Status:** operator approved automatic refusal of an eligible, unanswered penalty contribution only. No dealing, play, accusation, ballot, withdrawal or replacement decisions are authorized in this slice. Policy receives only permitted seat observations; server-owned identity and lifecycle metadata are admission concerns, not privileged policy knowledge.

Bot-only admission must recheck the captured exact head, writer/game/branch, controller tenure and cancellation token inside the runtime queue before receipt lookup. Stale decisions cancel and are reconsidered from fresh permitted observations. Handback, pause, rollback, recovery, successor and writer retirement invalidate pending work; bot→human→bot must not revive old work. Already-admitted atomic actions drain. No-human suspension and ordinary human command semantics remain unchanged.

## D008 — Atomic permitted-memory ownership and recovery (10.3)

**Status:** operator approved runtime ownership of permitted memory for every seat, independent of human/bot controller. Store memory and rollback knowledge checkpoints atomically in the existing authoritative PostgreSQL frame transaction, never via a post-publication write or second writer. Explicitly version the extended format while supporting old records. Legacy/missing knowledge starts unknown; never reconstruct prior observations from private archives. Rollback restores only an exact earlier permitted checkpoint; missing knowledge stays unknown. Corrupt or unsupported memory fails recovery rather than silently granting knowledge.

This approval does not authorize bot scheduling, autonomous decisions or ordinary-command admission changes. Knowledge checkpoints may be bounded and evicted independently of retained game history; an evicted target follows the approved missing-checkpoint policy, not private-history reconstruction.

## D007 — Branch-scoped permitted bot memory (10.2)

**Status:** operator approved restoring only previously captured permitted seat memory at the exact rollback target. Abandoned-future knowledge is excluded; missing checkpoints start unknown, never reconstructed from private authoritative histories. `restoreBotMemory` accepts an exact checkpoint selected by a trusted caller; version equality validates shape, not ancestry or checkpoint provenance. New-branch current observations remain separately authorized. No persistence format, checkpoint store, runtime capture or recovery policy for legacy games is chosen here.

The pure reducer retains source heads for observed dealing progress, trump (unknown distinct from known no-trump), and conservative own opening-right knowledge. Generic between-round/current empty-hand baselines cannot prove a right: originally only a continuously observed simple play-only round completion could grant known entitlement; D013 subsequently permits the narrowly proven play/pickup numeric transition. Missed or otherwise unproven boundaries stay unknown. Legal opening proves consumption; temporary nonempty hands do not erase known rights. This conservative knowledge ceiling does not change engine rules.

## D006 — Bot observation entitlement (10.1)

**Status:** operator approved committed seat-authorized observations rather than confirmed network deliveries. This is availability to the seat, not proof the human saw it. The pure `src/bots/observation.ts` adapter returns only existing seat projections, including normal finished-seat restrictions. Null state has no seat binding. Exact committed fresh action pairs may supply permitted private observations; duplicate captures disclose none. Recovery, resync and rollback must not replay historical observations as fresh. Commit/freshness classification remains the trusted caller's obligation, not something this stateless adapter can prove.

The original approval authorized only 10.1. D007 subsequently resolves pure memory rollback for 10.2; atomic durability/legacy games (10.3) and autonomous execution remain separate approval gates. No runtime capture integration is implemented.

## D005 — Stage 8 acceptance and lobby agreements/readiness integration

**Status:** approved and implemented in Stage 8.18. The operator accepted private per-socket routing, all-durable-member acceptance and exact reset causes, then approved the bounded server-only API/persistence proposal in principle and authorized proceeding once acceptance/epoch semantics were clarified below.

**Routing resolved:** retain authenticated private per-socket host lifecycle subscriptions (`PostgresGameHost.subscribe`, `PenkyTransport.#publication/#publish`) in place of literal application Socket.IO rooms. Existing authorization, recipient isolation, reconnect and delivery tests remain enabled. No redundant routing layer is introduced.

**Already approved in rules §2:** the owner edits textual agreements before a match; editing is locked during play, when text remains readable; readiness expresses agreement; changing the text resets everyone's readiness. Spoken agreements need not be recorded. These facts are not reopened. There is no readiness button between rounds (rules §6.1).

**Consent, not general match readiness:** `ready` means acceptance of the current lobby agreements only. No separate general willingness-to-play flag is required by the approved rules or implemented. Every durable member, including owner and disconnected members, must accept before any new member-backed match starts. Credential loss does not delete membership or grant acceptance.

**Acceptance epoch:** `revision` is a nonnegative decimal-string bigint epoch, not a whole-view version or publication cursor. It advances and all acceptances clear on actual stored text change, a genuinely new durable member, and successful new-match start. Individual true/false acceptance updates do not advance it: concurrent members confirm the same epoch without conflicts. Initial lobby revision is 0 with owner unaccepted. Same-text submissions, membership retries, disconnect/reconnect, rollback and failed starts do not reset or advance it. Stale CAS fails without mutation, even if its submitted text happens to match; matching-epoch identical text is a successful no-op while editable. Same-seat concurrent desired booleans serialize; no toggle or mutation receipt ledger is invented.

**Implemented contracts:** cookie/origin-authenticated POST `/api/lobbies/state`, `/api/lobbies/agreements`, `/api/lobbies/ready`; exact shapes and errors in `transport.md`. Durable members read; only owner edits; each member updates only its own acceptance. Both mutation types are locked unless no match is assigned or the exact durable current match is verified finished. Reserved null/corrupt state is not editable. Empty verbatim text is allowed, bounded to 4096 UTF-8 bytes with no NUL/malformed Unicode; raw workflow bodies are capped at 32 KiB. Responses allowlist epoch/text/editability, ordered seat/acceptance statuses and current match's immutable agreement binding, never credentials or private cards/state. No-game socket resync remains unavailable; HTTP state is the separate lobby read seam.

**Atomic start and rollback:** migration 005 adds lobby text/epoch, per-member acceptance and immutable per-game agreement records. Final lobby-locked admission checks the exact roster and every member's consent, then snapshots current text/epoch and clears consent/advances epoch in the same transaction as closure/successor/pointer/start receipt. New starts bind the final accepted epoch without extending the existing start intent. Accepted canonical retries resolve first, never re-gate or reset. Legacy zero-membership trusted lobbies remain compatible; historical bindings are not fabricated. Later edits and rollback never rewrite a match's original text/epoch or roll back current lobby consent; a restored running match locks mutations while both current lobby and original match text remain readable. Policy refusal preserves old history/writer; infrastructure failures remain fail-closed. Credential → lobby → game-head lock order and no access-SQL-lock waits on runtime queues are preserved.

This resolves the server prerequisite only. Stage 9 UI/dependencies, bots, reliable delivery, accounts/recovery and revision-1.4/minigame work remain in their existing later scopes.

## D004 — Guest credentials and initial lobby admission

**Status:** approved and resolved for Stage 8.5 by the user.

- Server-issued cryptographically random opaque guest token; only its hash persists in PostgreSQL. Browser deployment uses a persistent Secure/HttpOnly/SameSite=Lax cookie with a 30-day sliding lifetime.
- Revocation/expiry never releases a seat or transfers ownership. Losing/expiring the credential loses access; no recovery by display name/lobby code, credential-recovery mechanism or implicit host transfer is introduced.
- Owner takes the first seat. Later authenticated guests receive server-assigned clockwise seats, at most eight. New seats are admitted only when no match is running; existing members may reconnect. Spectator admission, kicking, seat reassignment and host transfer remain deferred.

The durable gate admits new seats before a match pointer is assigned or after a verified finished current game. An assigned unfinished/suspended/pre-creation-rollback match keeps admission closed; unknown/corrupt state is not proof of completion. A later rollback cannot insert newly admitted lobby seats into an old match roster. Legacy trusted lobbies get no fabricated credentials or automatic adoption. See `docs/guest-access.md` for transaction, cookie and future transport obligations.

## D003 — Metadata-only owner history

**Status:** approved and resolved for Stage 8.3 by the user.

- Owner history across active and abandoned branches contains action labels/actors, violations, selected claim metadata and final decisions, branch labels, and completed-action rollback references.
- No card faces or card handles appear, including previously public cards. No state previews or replayed reveal/peek/transfer observations are available through history.
- Ordinary current seat visibility remains separate; ownership does not expand it. Individual ballot/approval choices and penalty selections are not administrative history disclosures.

Implementation uses branch/action ordinals rather than raw branch/command/event/claim/procedure identifiers, avoiding accidental disclosure through identifiers derived from private data. The server must resolve an active rollback selector against a fresh matching committed capture and still enforce the existing owner, warning, head and closure checks. User-authored claim reasons remain text, not machine-enriched card descriptions. Committed capture and session authentication remain transport integration responsibilities.

## D002 — Transient disclosure presentation

**Status:** approved and resolved for Stage 8.2 by the user.

- The private initial-recipient notice may be reissued on refresh/reconnect before the first successful draw. Out-of-turn attempts do not consume it; no continuing dealing-turn hint is added.
- Hide the final-card reveal while its timer is suspended (including claims and disconnection). Resume only its remaining time; expiry never grants a new display window.
- An illegal own-stump peek is a one-time fresh-action response to that seat. Do not replay it from snapshots, the private knowledge ledger, reconnect, history or duplicate receipts. A separate new illegal click is still a separate punishable action.

**Stage 9.7 presentation approval:** the operator approved an actor-only, dismissible fresh-peek notice, ending on dismissal or when its associated penalty ends/changes, whichever comes first. Also clear it on pause, disconnect, resync, rollback or game change. There is no new timer, reopening, persistence or replay. This resolves the browser lifetime/dismissal choice without changing the underlying peek rule.

These presentation decisions are reflected in rules §§3.2, 3.3 and 6.4. They do not change engine timers, physical card locations, rollback knowledge limits or bot-memory policy. Pure projectors cannot prove delivery freshness: the future authenticated publisher must supply committed action pairs and classify duplicate deliveries.

## D001 — Repetition entirely inside one round

**Status:** approved and resolved in specification revision 1.3. No open product decision remains for D001.

The original criterion checked only settled round boundaries. It covered scenario 16 but missed states recurring inside one round. The approved extension checks settled states after gameplay actions as well.

### Minimal reproducer

Three participants, no trump, no stumps. A round is already active with target N = 3. The table contains A♥ (ace of hearts), and A is next.

- Player A: 6♥, 6♣.
- Player B: 7♣.
- Player C: 7♥, 8♣.
- All other cards are in discard.

| Action | Table, bottom to top | Effect |
| --- | --- | --- |
| A plays 6♥ | A♥, 6♥ | Six legally beats same-suit ace |
| B takes bottom A♥ | 6♥ | B now owns the ace |
| C plays 7♥ | 6♥, 7♥ | Seven legally beats six |
| A takes bottom 6♥ | 7♥ | A recovers the six |
| B plays A♥ | 7♥, A♥ | Ace legally beats seven |
| C takes bottom 7♥ | A♥ | C recovers the seven; A is next |

The same meaningful state returns after six actions. Table size alternates between 1 and 2: it never reaches 0 or N = 3. Extra club cards prevent automatic pickups from changing the cycle. If the initial state was observed after C's opening ace, its third occurrence is after twelve further actions. The updated engine declares a draw there, preserving the table card.

### Current behavior

- Both boundary and in-round repetition are implemented.
- `src/game/repetition.test.ts` verifies the former six-action loop now draws, without discarding or moving its table card.
- `src/game/match.test.ts` runs complete deterministic matches for all supported seat counts and replays their recorded actions. The previously looping five-seat match now ends in a draw.

### Approved decision

Extend repetition checks to settled states after completed gameplay actions, not only round boundaries. Include the active phase, ordered table stack, current turn, fixed round target/participants, and normalized opening rights, in addition to the already agreed card/seat/trump data. Exclude action IDs, timestamps, chat, and hand order as before.

Count complete atomic actions after automatic consequences; do not count retransmissions, rejected commands, or intermediate events as additional occurrences. Keep the threshold of three and preserve previous winners.

The engine records an explicit `repetition-checked` event only after automatic consequences settle. It also retains the last observed key so unchanged no-op procedures are not extra occurrences. Both the occurrence map and last key belong to rollbackable state. No turn cap or forced discard was introduced.
