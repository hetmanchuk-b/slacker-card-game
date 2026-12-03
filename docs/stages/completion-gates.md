# Shared milestones and completion gates

**Class:** Active cross-stage acceptance requirements. **Owner:** shared milestones and MVP checklist; the [roadmap](../../IMPLEMENTATION_PLAN.md) owns status/order. The playable-MVP product amendment supersedes the former mandatory11→11a→12 release chain. No checkbox below is a completion claim.

## Milestones

| Milestone | Stages | Demonstrable result |
| --- | --- | --- |
| A — Rules engine | 1–5 | Deterministic core rules and punishments |
| B — Recoverable runtime | 6–7 | Correct timers, durable branches, restart and rollback |
| C — Functional online game | 8–10 | Multiplayer, chat, history, reconnect and bots |
| D — Playable coherent shell | 11 MVP scope | Readable, stable, fullscreen tabletop with practical controls |
| E — MVP release | 12-MVP after D | Secure deployment and real multiplayer playtest; **no11a dependency** |
| Post-MVP | 11a, deferred11/12 work | Revision1.4 minigame/results, final polish and expanded hardening |

## MVP acceptance checklist

- [ ] Real guests can create a room, share/join it, agree terms and start; current guest/session-to-seat authority remains secure.
- [ ] A full match and successor match work through the current UI with revision1.3 results. Core rules and intended punishable actions remain available; procedures/results are understandable.
- [ ] Current2/4/8-seat desktop/narrow checks demonstrate readable cards/state, stable presentation, reachable controls and large-hand access. Practical keyboard/HTML fallback and reduced motion remain usable; no disruptive known flicker. Human running-game review confirms coherent styling, natural-looking wood, comfortable/intuitive card interactions and immersive wooden-table/fullscreen presentation. Existing assets are acceptable if they meet that baseline; replacement and pixel-perfect art are not mandatory.
- [ ] Hidden information remains private in live views, errors, reconnect, logs and history/rollback; no known critical security defect remains.
- [ ] Existing deterministic replay, atomic persistence, receipts, branches, randomness, timers, rollback, reconnect and recovery guarantees remain intact; ordinary interruption/rejoin works without duplicate actions or stale UI.
- [ ] Fresh repository checks and applicable critical multiplayer/browser/real-PostgreSQL gates pass on the release candidate. Retain all existing tests; reuse valid unchanged evidence and explicitly list skips/fixtures/unavailable checks. Any critical privacy/state/recovery regression blocks release.
- [ ] Secure basic deployment verifies TLS, credential/origin controls, restricted/redacted data/logs, migrations, backups/restore, health and graceful restart/recovery; development/test fixtures are not exposed.
- [ ] A real manual multiplayer playtest on the intended deployment completes a match, interruption/rejoin and another match; bounded checks cover house rules, deliberate violations, procedures, withdrawal, bots and rollback. Record findings and fix release-critical issues.
- [ ] Documentation/coverage match shipped scope, deferred work is explicit, focused review findings are settled and release approval is recorded.

Supported2–8-seat engine/match evidence remains valid within its recorded boundaries;2/4/8 presentation checks do not shrink supported player counts. The checklist requires critical integration evidence, not a new exhaustive certification campaign.

## Required Stage11 human findings — not yet accepted

Latest review **rejects current shell acceptance**. These requirements supplement the checklist above and supersede the earlier name/PIN deferral and presentation-only penalty scope; see [Stage11](stage-11.md#required-human-acceptance-improvements--mvp-01mvp-05), [D014](../open-decisions.md#latest-human-acceptance-amendment--mvp-01mvp-05-planning-checkpoint) and [ordered increments](../../IMPLEMENTATION_PLAN.md#ordered-remaining-increments). MVP-01 and MVP-02a–c now have bounded implementation/review evidence below; the remaining MVP-03–05 findings are not implemented. MVP-02 human usability/visual acceptance remains open. None of this marks whole-shell or stage-exit acceptance.

- [x] **MVP-01 (bounded technical verification):** connected participants enter automatically after successful authoritative host start, without manual resync/confirmation; existing recovery resync and fresh authorization remain. [Evidence](../evidence/stage-11-shell-wip/automatic-entry/README.md) covers2/4/8, duplicate/failed/lost starts, revoked subscribers and reconnect/successor checks. Full transport118/118 passed; browser94/106 plus focused12/12 is qualified, not a clean106-case or Stage11-exit gate. Human whole-shell acceptance remains open.
- [ ] **MVP-02:** approved minimal name/PIN design is implemented with names of at most32 characters shown at seats, simple returning-player login to the same stable identity/seat/owner, secure salted PIN verifier, brute-force defenses and preserved cookie/session/reconnect security. Real-DB migration/concurrency/failure/recovery and real HTTPS/browser checks plus independent security review pass. No excluded account/social features. MVP-02a is approved in [guest access](../guest-access.md#planned-mvp-02--namepin-identity-extension-not-implemented), including case-insensitive Unicode/DB uniqueness, preserved display casing, unrestricted6–12-digit PINs, async scrypt/bounded hashing, single-session WebSocket revocation, migration/throttling and clear no-forgotten-PIN-recovery notice; [MVP-02b server authentication](../evidence/stage-11-shell-wip/player-auth-server/README.md) is technically verified/reviewed (PostgreSQL232 passes/2 optional skips, retained-browser24/24, repository582 passes/18 DB skips). Subsequent [MVP-02c](../evidence/stage-11-shell-wip/player-auth-client/README.md) implements the UI/public-name projection/no-recovery notice with named-browser same-seat/owner restoration/reconnect and reviewed cross-tab privacy/retry safety: final62/62 browser,121/121 affected real transport, repository586 passes/18 DB skips and both builds passed. Long names ellipsize within bounded labels, with full text in Controls. The initial auth UI was rejected by manual review. [Human-correction follow-up](../evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) now supplies dedicated registered-first Sign in/Create account entry, matching registration PIN confirmation, inline eyes, name-only cookie proof and actual launcher flows/screenshots:95/95 browser,121/121 real transport and repository587 passes/18 DB skips with builds passed. Technical corrections are verified/reviewed; the checkbox remains open for human authentication usability/name-label/whole-shell acceptance. Prior failed/interrupted/fixture qualifications remain in the evidence reports.
- [ ] **MVP-03:** only penalty decision timeout becomes60seconds; all required answers complete immediately. Centered offender seat/name/reason/instructions/countdown and applicable Reject remain prominent while hand contribution/private-peek dismissal stay accessible. Authoritative validation, hidden response privacy, reservations, timer suspension/remainders/disconnect/recovery and historical replay remain verified; unrelated timers/mechanics unchanged.
- [ ] **MVP-04:** subtly varied public-card placement/rotation and modest readable size increase remain within the designated zone, stable across rerender/resize/reconnect, ordered and consistent with motion/input; no authoritative randomness/state/replay changes.
- [ ] **MVP-05:** running-game human review accepts natural grain/tone, rim/depth, warm lighting/contact shadows and coherent wood presentation against existing approved references; source/integration gates and resource/fallback/readability guarantees remain met. No scene redesign, face/back replacement or photorealism requirement.

Reuse valid unchanged evidence and retain qualifications; run fresh applicable repository/browser/real-PostgreSQL gates at increment/stage checkpoints. Human visual/usability acceptance cannot be replaced by automated passes. Previously accepted face appearance/reported flicker remain accepted absent regression evidence. Name/PIN is **no longer deferred**; Stage11a, physical devices/LAN and other nonessential post-MVP items remain deferred. Stage12/release do not start automatically.

## Preserved post-MVP obligations

- Every approved future rule/scenario eventually receives executable coverage or a documented manual social-rule check. Existing core coverage remains mandatory; future revision1.4 rules are not MVP behavior.
- Stage11a's confirmed strike/dodge/count/multiple-loser rules and revision1.4 outcomes remain specified and decision-gated, **not MVP exit checks**. Its future next-match gate does not apply to the current successor flow.
- Physical-device testing/private-LAN HTTPS, comprehensive cross-browser and expanded accessibility certification, extra fleet-scale stress, speculative optimization and nonessential effects are deferred, not passed.
- Approved additional deferrals: mandatory final-art replacement/optional dimensional perfection and new exhaustive scenario/fuzz/capacity campaigns beyond existing evidence and critical regression gaps. The required visual baseline above is not deferred. Do not disable tests or waive concrete defects to fit the MVP.
