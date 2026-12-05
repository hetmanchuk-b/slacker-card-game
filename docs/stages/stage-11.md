# Stage 11 — Three.js shell requirements

**Owner:** requirements/dependencies/exit criteria. [Roadmap](../../IMPLEMENTATION_PLAN.md#ordered-remaining-increments): order/status; [HANDOFF](../../HANDOFF.md): checkpoint/next action; [presentation](../table-presentation.md): design/input/motion; [shared gates](completion-gates.md): MVP checklist; [D014](../open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary): approvals; [INDEX](../INDEX.md): contracts.

**Status: closed for the approved MVP scope at candidate `847fa53`, following explicit human whole-shell approval.** [D014](../open-decisions.md#stage11-whole-shell-acceptance-and-stage12-planning) owns the acceptance decision; [R4/R7 evidence](../evidence/stage-11-shell-wip/r4-r7/README.md) preserves technical results and qualifications. Requirements below remain regression contracts, not unfinished increments. Subsequent bounded Stage12 preparation is governed by its separate approval; Stage11 closure is not public deployment approval.

## Scope and approval boundary

Depends on Stage10. Finish the existing online shell: create/join, revision1.3 matches, interruption recovery and successor. Stage11.1–11.10 foundations are scoped complete; reopen only for regressions.

MVP requires stable fullscreen play, readable cards/state, natural interactions/wood, coherent pre-game/HUD/panels/procedures/results and accessibility. Existing assets may suffice; mockups are layout studies.

Whole-shell acceptance is approved; prior bounded authentication/face/flicker approvals and deferred certification limits remain intact. Do not reopen completed increments without concrete regression evidence; follow the current Stage12 increment/deployment approval boundary. Resolve conflicting contracts; architecture/public-contract/persistence evolution requires approval.

## Persistent shell requirements

- Circular 2–8-seat table: local orientation, private hands/stumps, deck, ordered public stack/discard. Verify representative 2/4/8 layouts.
- Scene-local adaptive fan/full-size continuous access through 36 cards; safe frontmost hit regions, same-count replacement, keyboard focus reveal. Existing non-overlapping scroll fallback, not pagination/unreadable shrinking.
- Click/raycast/drag share commands/native controls, fresh painted-frame fences and motion endpoints. Preserve trailing-click/competing-contact/reset safety; `TableMotion` alone coordinates motion, with no second input engine.
- Preserve dealing/play/rejection/bottom-pickup/legal-opening/transfer/discard motion. Show actual dealing actors without hidden faces/turn hints. Illegal own-stump peek stays a deliberate specified click, not new confirmation.
- Coherent pre-game/match workspace, minimal HUD/mounted on-demand panels/drafts, reachable scrollable controls, no duplicate UI. Preserve explicit restore/consent/start, retries and recovery warnings.
- HTML/keyboard/fallback, emulated touch and reduced motion remain usable. Chat stays excluded; retain legacy implementation/tests/backend/storage/privacy.
- Reuse scene/assets/materials; preserve resize, GPU disposal, asset/graphics recovery and idle/hidden rendering guarantees. Final assets require local/licensed sources, manifest audit and proof/integration approval.

<a id="required-human-acceptance-improvements--mvp-01mvp-05"></a>

## Required MVP improvements

Preserve completed behavior. Dependency order: **03a → 03b → 04 → 05 → 06 → R4/R7**; roadmap owns scheduling.

### MVP-01 — automatic authoritative match entry

After explicit acceptance/successful host start, connected participants enter automatically via authenticated attachment/subscription/fresh state. No manual resync/extra confirmation, auto-consent, replayed starts or nonparticipant visibility; acknowledgment is not authority. Manual resync stays recovery-only. [Evidence](../evidence/stage-11-shell-wip/automatic-entry/README.md).

### MVP-02 — stable name/PIN identity

Keep registration/login/sign-out, participant-only bounded seat names/full names in Controls, stable identity/seat/owner/migration/reconnect/retry/cross-tab privacy. Names are not authority; unusable credentials never replace identities. [Guest access](../guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented) owns approved naming, PIN/scrypt, uniqueness, throttling, token/migration/TLS/cookie policy. No plaintext PIN storage/logging or email/OAuth/recovery/profile/avatar/social expansion; retain the no-forgotten-PIN-recovery notice.

### MVP-02c human-acceptance correction

Retain centered registered-first Sign in/Create account, cookie proof before lobby, automatic lobby display, registration-only matching Confirm PIN, keyboard-labeled in-field eyes, warm styling and clear loading/error/validation/submission. Restore/accept/start stay explicit. [Browser contract](../browser-client.md#named-player-access--mvp-02c) owns details; [correction evidence](../evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns acceptance/investigation.

### MVP-03 — penalty timer, then centered response

**03a:** the penalty decision limit is **60000ms**. The operator explicitly waived backward compatibility with obsolete unreleased10-second development histories. Use one current history archive version (v2), rejecting v1 rather than migrating or providing legacy readers. Do not reset/delete existing match/account/database data without approval. Preserve deterministic replay and snapshot/runtime recovery for current histories; claim/withdrawal/replacement/reveal limits and global timer configuration remain unchanged.

Preserve immediate all-answer completion, eligible refusal/timeout refusal, reservations until atomic completion, no early transfers, last-card/empty-hand/stump restrictions and hidden-response privacy. Test timeout edges, nested suspension/remainders, disconnect/restart/rollback/replay/countdown.

**03b after names/timer:** centered offender seat/name/reason, eligible Reject using existing refusal, undesirable-card contribution instructions/countdown and recipient/responded waiting states. Keep donor hand/private-peek dismissal reachable. Reuse commands; no others' choices/reserved faces or journal. Verify narrow/short/keyboard/emulated touch, pause/expiry/recovery/privacy and real UI-completed penalty; retain captures/human review.

### MVP-04 — natural public-card placement/readability

Subtle bounded offsets/rotations, modestly larger readable faces inside the pile zone; stable public-data-derived cosmetics through rerender/resize/reconnect (viewport scaling allowed). No fresh gameplay randomness, hidden-ID/face variation, authority/persistence/replay change. Preserve order/input/shared motion endpoints/labels/drop anchor/z-order. Verify 2/4/8 desktop/narrow, large-hand/panel occlusion, motion/reset/fallback/resources/captures.

### MVP-05 — natural wooden table

Restrained grain/honey-oak tone/dark rim/depth/warm light/contact shadows at existing seams using [approved references](../design/final-assets-proposal.md). No camera/framework/scene redesign, back/face replacement or photorealism campaign. Direction is not old-wood-proof acceptance; imported/replaced wood needs source/license/proof/integration gates. Preserve neutral faces/readable controls/resources/fallback; desktop/narrow running-browser before/after captures and human acceptance required. [Existing-treatment refinement evidence](../evidence/stage-11-shell-wip/wood-treatment/README.md) records procedural/material tuning only, not replacement-asset approval; the user accepted this bounded wood presentation at `e859dcd`. The subsequent MVP-06 delivery is recorded below; whole-shell closure is recorded above.

### MVP-06 — visual reveal of the final dealt card

Separate bounded pre-acceptance increment, not MVP-04 pile layout. [Implementation/evidence/captures](../evidence/stage-11-shell-wip/final-card-reveal/README.md) are technically verified/reviewed and human visually accepted at `077679b`. Show the authorized final dealt card face-up prominently at the Three.js tabletop center to all participants, with readable rank/suit and short smooth reveal/dismissal. Reuse assets/scene/animation; retain accessible text/reduced motion. No new mechanic/card relocation/lifetime/protocol/persistence change.

D002/reset invariants apply mid-animation. Verify all-participant visibility, desktop/narrow readability, text/reduced motion, suspension/remaining-time resume, deadline-edge clearing, duplicates/expiry/reconnect/reset privacy; captures/human visual acceptance required. The authorized bounded implementation is delivered; human visual acceptance is recorded. The subsequent bounded R4 claim diagnosis is recorded under the gates below; subsequent whole-shell/R4/R7 closure is recorded above.

## Mandatory invariants

Preserve [rules](../game-rules.md)/[scenarios](../game-scenarios.md), [browser](../browser-client.md)/presentation and [protocol](../protocol.md)/[transport](../transport.md) contracts:

- Authorized viewer data only; no hidden-face/ID inference or private-history reconstruction. Equal redaction on errors/history/reconnect/resync; bots use permitted observations/memory only.
- Server rules/randomness/timers, deterministic replay, atomic durability before publication, idempotency, branch invalidation and authenticated seat/owner binding remain intact. Motion never drives rules, delays receipts/state/input, duplicates commands or suppresses punishable attempts.
- [D002](../open-decisions.md#d002--transient-disclosure-presentation): suspend/hide final reveal, resume remaining time only, no fresh expiry window. Peeks stay fresh actor-only, nonreplayed, cleared on dismissal/penalty end or change/pause/reset. Preserve stationary illegal peeks/reservations and source-only penalty baselines.
- Cancel stale interactions/motion/callbacks/private references on rollback/resync/game/branch/epoch/reset, assigned-null, disconnect/uncertainty/unmount; rebuild authorized state. Clear expired/suspended disclosures immediately even mid-dismissal; hidden return never replays motion.
- Only the approved D014 ordinary-update exception permits one inert adjacent same-game/branch/epoch/reset committed table. Block stale input, strip transients/procedures/timers, cancel motion; never revive after clearing. No authority/disclosure cache or recovery substitute.

<a id="remaining-work-from-the-unpublished-shell-checkpoint"></a>

## Acceptance work and mandatory gates

Reuse [R2 reconciliation/human checklist](../evidence/stage-11-shell-wip/r2-acceptance.md), not an exhaustive new audit.

- **R2/R3a:** 35/36-card access, stump/deck sources, modal/nonmodal focus/cancellation, keyboard/fallback, contrast/focus, reduced motion, overflow/occlusion/reset/resources. Cover 2/4/8 desktop, 360px portrait, short/landscape/zoom/virtual keyboard/reflow; narrow stays game-first. Distinguish native/graphical coverage.
- **R3b:** preserve fan/scroll/panel composition; refine readability/dimensional treatment only within approved seams. Fresh actual-browser captures: desktop 4/8, narrow, panel, large hand, ordinary play; save outside disposable output. Human composition/interaction review precedes further art advancement.
- **R4:** settle regressions, update affected contracts/rule-to-test coverage; TDD for behavior/regressions, focused independent review/verified fixes, fresh current-tree `npm run check` and all relevant critical browser/real HTTPS–PostgreSQL flows including panel-reached capabilities. Confirm [disposable DB safety](../postgres.md); serialize mutating runners. [Approved localized queued-age correction](../evidence/stage-11-shell-wip/delivery-budget/correction/README.md) changes only the default2000→5000ms. Unchanged probe-free voting2/4/8 cases, focused real transport security/recovery/deadline/receipt gates and live pre-shutdown drain passed; receipts/caps and all delivery guarantees remain unchanged. The subsequent authorized [R4/R7 technical campaign](../evidence/stage-11-shell-wip/r4-r7/README.md) records fresh repository and full real-PostgreSQL gates, plus reviewed228-leaf composite browser evidence after test-only corrections; not a single clean228-test run or a retroactive upgrade of49/50. No confirmed production MVP blocker found. Subsequent explicit human whole-shell approval closes R4 within the MVP boundary. No architecture/performance expansion is authorized; the subsequent Stage12 preparation approval is separate and does not authorize public deployment.
- **R7:** reconcile MVP-01–06/requirements/[shared checklist](completion-gates.md); full relevant repository/browser/real-PostgreSQL gates, final independent review and input/resource/fallback/disclosure/reset evidence. Retain tests, failed-run/skip/unavailable/fixture qualifications. [Current reconciliation](../evidence/stage-11-shell-wip/r4-r7/README.md) retains these limits, reused scoped approvals, fresh captures and the subsequent explicit human decision. R7/Stage11 closure combines that decision with the technical campaign; it does not certify deferred tests or deployed release readiness. Stage12 implementation/deployment requires separate approval. Partial/historical/unit/build passes are not acceptance.

All MVP flows stay usable without leaks, duplicate commands, animation-driven rules or critical security/state/recovery defects. Human room/layout/interaction/penalty/wood/coherence/visual acceptance is mandatory, not cosmetic perfection. No automatic advancement.

<a id="approved-verification-scope-amendment--physical-devices-deferred"></a>

## Deferred scope

Physical devices/private-LAN HTTPS are deferred, not exit blockers/compatibility claims. Keep loopback responsive/emulated-touch/accessibility checks and desktop human review. Label emulation/unavailable native-touch/AT/other-engine coverage; device/LAN resumption needs agreed setup/scope.

Post-MVP: R5 full art/R6 perfection, expanded certification/fleet stress/speculative optimization/nonessential effects. Reuse Variant A; back/wood replacement needs source/proof/integration approval. No environment packs/physics/framework/coordinator redesign. Stage11a/revision1.4 results/minigame remain decision-gated, not MVP dependencies. [Stage12](stage-12.md) deployment/manual multiplayer requires Stage11 acceptance and authorization.

<a id="visual-feedback-backlog--open-until-implemented-and-visually-verified"></a>

## Feedback and evidence routing

[Shell index](../evidence/stage-11-shell-wip/README.md)/[11.10 acceptance](../stage-11-10-acceptance.md) route historical counts, diagnostics and failures, not current instructions. Load only affected reports:

- VF01 design/VF02 flicker: [accepted scope](../evidence/stage-11-shell-wip/variant-a-faces/README.md); preserve against regressions.
- VF03 pre-game/VF06 entry: [room](../evidence/stage-11-shell-wip/room-shell/README.md); included in the explicit whole-shell acceptance; historical evidence limits retained.
- VF04 outside UI: R3a/R3b/[accessibility](../evidence/stage-11-shell-wip/panel-accessibility/README.md).
- VF05 names/PIN, names in chat/table: MVP-02; Chat excluded.
- VF07 small public value: [MVP-04](../evidence/stage-11-shell-wip/public-placement/README.md) is human visually accepted; [earlier readability evidence](../evidence/stage-11-shell-wip/public-readability/README.md) retains its original scope.
