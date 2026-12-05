# MVP-04 — stable public-card placement and readability

**Technical implementation/review complete; human visual acceptance approved.** After the retained desktop, narrow, large-hand and real-play captures were presented, the user replied “Approved”. This accepts MVP-04 only and authorizes proceeding toward MVP-05 subject to its existing wood source/proof/integration gates; it does not accept the whole shell. [Stage11](../../../stages/stage-11.md#mvp-04--natural-public-card-placementreadability) owns requirements. MVP-03b human acceptance is already recorded at `3b0db58` in `d0466cc`; penalties were not reopened. Its49/50 gate remains incomplete, and the eight-seat claim disconnect remains a **potential MVP blocker requiring targeted investigation before final R4/R7 acceptance**, not permission for broad transport redesign.

## Small implementation

`table-public-layout.ts` is the shared presentation-only function of **public index/count and viewport-derived scale**. It uses fixed small x/y/rotation offsets, tapering scatter for dense piles. There is no input from faces, hidden handles, game IDs, time, private history or fresh randomness, and no persisted cosmetic state. Counts1–36 retain ordered exposed edges/depth; rotated corners stay inside the pile zone. Single/empty placement keeps the existing drop anchor.

Public card width targets78–90 CSSpx instead of72–84, with a5.6-world-unit scale cap to preserve zone containment in constrained aspect ratios. This is not a universal78px floor on arbitrarily short/tiny viewports. Own-hand sizing/fan/scroll, camera, other piles, targets, assets and renderer lifecycle are unchanged.

`table-scene.ts` uses that placement for meshes and projected corners. Labels use the extrema of **all** rotated public cards. Existing play/pickup/discard motion receives the same geometry; an orthographic affine CSS matrix carries public tilt/rotation through the existing transform animation rather than snapping to an upright endpoint. No new coordinator, continuous render loop, rule, randomness source, server/protocol/persistence format or dependency was added. Existing reduced-motion, reset/disconnect/uncertainty, face authorization, immediate receipts/input and disposal paths remain.

## TDD and observable coverage

- An initial anchored CLI selector found no tests; it was not counted as verification. The corrected before-image case passed1/1 on unchanged application code. Increasing the actual framebuffer readability floor then failed at **82px versus86px**, before implementation ([red](browser-red.log)).
- Two pure layout tests cover reproducibility, visible subtle variation, unchanged single-card anchor, all rotated corner bounds, tapered density, ordered edges and depth for counts1–36 and several scales.
- Browser public-pile cases verify2/4/8 layouts at1280×1000,360×800 and320×640: actual stock readability, label adjacency, no stump/seat-label occlusion, permitted current faces, repeated state/epoch baselines, resize-away/back and no commands or replayed motion. A34-card hand scenario verifies focus scrolling/panels do not move the public pile or send actions.
- Public play tests use a legal six-over-ace second-card play to verify the nonzero projected rotation at the motion endpoint, text containment and resize cancellation. Existing pickup/discard/input/hand/resource/privacy/fallback suites remain intact. One obsolete test assertion was updated from `invalid-beat` to accepted03b UI wording `Reason: invalid beat.`; no penalty implementation was changed.

## Executed checks and retained qualifications

| Check | Actual result |
|---|---|
| Before-image case | **1/1 passed** ([log](before.log)); baseline captures below |
| Initial public/play/pickup/discard selection | **20 passed/2 failed** ([log](browser-first.log)): real native-discard whole-test timeout and obsolete penalty-wording assertion |
| Follow-up public/large-hand/rotated-play/native-discard selection | **6 passed/1 failed** ([log](browser-focused-first.log)): native-discard again timed out; no original action location survived whole-test teardown |
| Bounded native-discard localization | Added a test-local10s locator deadline so the next stalled action retains a call log before the120s whole-test cleanup. Production/assertion deadlines, preserved pointer flow, outgoing-command sequence and all assertions are unchanged. Diagnostic run **1/1 passed** ([log](discard-probe.log)); this supplies **no root cause or production fix claim** |
| First complete table gate | **78 passed/1 failed** ([log](table-first.log)); native-discard passed, but the new play-pose assertion sampled zero tilt immediately after seeking a pending paused animation |
| Corrected complete table gate | **79/79 passed** ([log](table-final.log)). The pose assertion now awaits `Animation.ready` and polls the unchanged>0.02 transform threshold. All table suites ran serially, including real HTTPS/PostgreSQL dealing/play/pickup/discard, public2/4/8, hand/drag/click, reset/reduced-motion, face/privacy/fallback and graphics/resource cases |
| Capture-only real-play follow-up | **1/1 passed** ([log](real-capture.log)) after adding a screenshot following existing state-only-resync/no-replay assertions. No application or assertion changes after the clean79-case gate |
| Final repository check | **591 Node passes/18 explicit DB skips**, format/lint/types and both builds passed ([log](check-final.log)); existing>500KB bundle warning remains |

The full table command was `npx playwright test 'tests/browser/table-.*.spec.ts'`. Projected late-game scenes are explicitly engine/projector wire fixtures, not authenticated persisted gameplay. Real cases use actual UI/HTTPS/PostgreSQL with authorized observations only. No standalone destructive `test:postgres` or whole Stage11/transport certification was repeated for this presentation-only increment; Node DB skips are not DB verification.

Retain [prior native-discard qualifications](../native-discard/README.md): the two new timeouts had disconnected terminal snapshots but no independently established cause. Later passing probes/gates do not prove a universal fix. Socket-ended/ECONNRESET and intentional graphics-failure diagnostics remain in logs without unsupported attribution. The separately unresolved eight-seat claim case was not investigated/rerun in04; the passing table-only gate does **not** upgrade03b's49/50 gate or waive its targeted pre-R4/R7 blocker investigation.

## Review, environment and next boundary

Independent read-only review of layout, projections, motion and tests found no issues. A changed-area follow-up confirmed the animation-readiness assertion and capture-only test delta did not weaken checks. Reviewers ran no tests. Main-agent inspection of rendered desktop/narrow and real-play captures confirmed the intended bounded/readable treatment, not human acceptance.

Verification used only task-created disposable PostgreSQL18 `penky-mvp04-test` / `penky_mvp04_test`, loopback55437. At task resume Docker was unavailable and this own container had exited255; no task writer remained, it was restarted and SQL identity reconfirmed before further runners. No existing account/database/match data was reset/deleted. Runners were serialized. The container is stopped with its volume retained, not erased; no task app/browser-test/DB writer remains. Documentation links/diff checks passed.

MVP-04 human visual acceptance is now recorded above. Whole-shell/R4/R7 obligations remain open. The subsequent [MVP-05 refinement](../wood-treatment/README.md) tunes the existing procedural finish/materials; wood proof acceptance/integration approval remains required before importing/replacing wood assets. No automatic final-reveal, Stage11a or release work.

## Durable browser captures

- Baseline single face: [desktop](before-1280.png), [360px](before-360.png), [320px](before-320.png).
- Current public stock/label: [2-seat desktop](public-2-1280.png), [2-seat360](public-2-360.png), [2-seat320](public-2-320.png); [4-seat desktop](public-4-1280.png), [4-seat360](public-4-360.png), [4-seat320](public-4-320.png); [8-seat desktop](public-8-1280.png), [8-seat360](public-8-360.png), [8-seat320](public-8-320.png).
- Large hand/panel/focus access: [desktop](public-large-hand-1280.png), [narrow](public-large-hand-360.png).
- Existing motion with projected public orientation: [4-seat desktop](play-4-1280.png), [8-seat narrow](play-8-360.png).
- Real UI-dealt two-seat game after accepted play and state-only resync: [actual public card](real-public-play.png). Other captures above are explicitly projected late-game checkpoints.
