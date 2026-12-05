# Penky — fresh-session handoff

## Objective and stopping boundary

**R4/R7 technical campaign is reconciled within the approved MVP scope; stop for explicit human whole-shell acceptance. Stage11 remains active. Do not start Stage12 without separate explicit approval.** No new feature, transport optimization, architecture/public-contract/persistence change or reopening of accepted increments is authorized absent concrete regression evidence.

Start with [final evidence and human checklist](docs/evidence/stage-11-shell-wip/r4-r7/README.md), [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [Stage11](docs/stages/stage-11.md#acceptance-work-and-mandatory-gates) and [INDEX](docs/INDEX.md). Reuse valid unchanged evidence rather than repeating completed investigations.

## Delivered scope

No production, shared browser fixture/helper, configuration, dependency or timeout change. The approved5000ms queued-age correction at `9be7d2f` remains untouched;2000ms receipts, caps, privacy, ordering, durability/recovery and live-drain evidence remain intact.

Only three browser test files changed:

- `acceptance.spec.ts`: exact public-player key allowlist includes the approved `name`; every participant ID/name must match its registered-session DOM identity.
- `play.spec.ts` / `drag.spec.ts`: obsolete hyphenated penalty-text expectations now require the specific approved human-readable reasons.
- `drag.spec.ts`: touch scrolling asserts actual native Controls-panel scrolling with zero document scroll, using current panel padding outside gesture sources. A separately observed zero hand-count baseline now samples label/count atomically from one attached source after enabled readiness, explicitly requiring a positive baseline; exact decrement/public-card/single-command checks remain. Subtree replacement around resync/resize is a code-supported diagnosis, not an independently observed cause.

Owning current-status docs and the shared checklist are reconciled; prior failed/partial evidence remains unchanged. Fresh captures are retained in the final evidence packet with real/projected, default-no-Chat/opt-in-Chat and mid-motion/asset-readiness limits labelled.

## Actual verification

- Initial full browser: **221 passed /7 failed**,228 leaves, one worker/no retries. All seven failures were stale name/reason expectations; not a clean full gate.
- All three affected suites: **15 passed /1 failed**,16 leaves; native full2/4/8-seat matches and privacy/resync passed. The remaining touch case exposed its obsolete document-scroll assumption.
- Next complete drag suite: **5 passed /1 failed**; panel-scrolling passed; another test sampled0 before observing16→15 cards, creating impossible expected−1. This failed run is retained.
- Final complete drag suite: **6/6 passed** after atomic baseline correction, no retries.
- **Composite228 unique browser leaves passed:**212 unchanged-suite passes +10 acceptance/play follow-up passes +6 final drag passes. This is **not one clean228-test run**. No production/helper/configuration change invalidates reuse; focused independent review approved this bounded evidence composition.
- Standalone real PostgreSQL/HTTPS/Socket.IO: **233 passes /2 optional capacity skips**, no failures/cancellation. Both skips are opt-in extra mixed8 capacity campaigns, not MVP requirements.
- Fresh final `npm run check`: **591 passes /18 explicit DB skips**, formatting/lint/types and both builds passed. Existing>500KB bundle warning remains. DB skips are not DB verification; the standalone real gate above is separate.
- Independent read-only gap/test/diff and final result/documentation reviews found no remaining technical issues; the reviewer ran no tests. A premature publication-status statement was removed before publication. Evidence qualifications, including the zero-baseline diagnosis limit, are incorporated. Final documentation/result review and publication accompany this checkpoint.

No unresolved confirmed production MVP blocker was found. Do not infer global latency/capacity certification, universal fixes for past intermittent failures, human usability approval or Stage11 exit.

## Remaining blockers and exact next action

Obtain the human whole-shell decision using the [pending checklist](docs/evidence/stage-11-shell-wip/r4-r7/README.md#human-whole-shell-acceptance-checklist--pending): room/start, ordinary play/coherence, sequential keyboard/exact activation, large-hand/narrow access, procedures/privacy, recovery/HTML fallback and results/successor reachability. Record candidate commit, environment, real-game versus fixture setup and pass/fail/unavailable.

The R2 desktop keyboard observations and human35/36-card setup remain open. Existing automated projector fixtures are not an interactive launcher. If real play/existing approved tooling cannot supply that human setup, record unavailable and agree it before implementation; do not invent a debug endpoint or silently waive the row.

Preserve bounded human approvals for corrected auth, penalty presentation, public placement, existing wood, final reveal and face/flicker. Whole-shell approval is distinct. Physical devices/private-LAN HTTPS, native touch/virtual-keyboard/AT/other-engine certification, additional capacity work, replacement art, Stage11a and release/deployment remain deferred or separately gated—not passed. No task app is left running; any next human launcher session needs safe agreed test setup.

## Environment and publication

Node26.13.1; task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, retained volume `penky-r4-claims-test-data`. Identity/binding and zero other clients confirmed before serial mutating runners. All runners settled; final SQL again showed zero other clients. Container stopped, volume retained. No unrelated database/account/match was started/deleted/reset. Reconfirm [DB safety](docs/postgres.md) before another mutating runner.

This checkpoint accompanies publication. Verify the actual commit/push status from live Git and the final agent report; this document alone is not proof of publication. The configured upstream is `origin/main`; no force push. The exact next action is the human checklist/decision, not another technical increment or Stage12.
