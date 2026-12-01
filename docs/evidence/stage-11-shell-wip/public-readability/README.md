# VF07 — readable public cards and stack identification

**Bounded correction, not full Stage11/human acceptance.** This increment follows the approved [MVP triage](../mvp-triage/README.md) and fixes only public-card readability/stack identification plus affected motion geometry. No new assets, camera/renderer redesign, server/rules/protocol/storage/dependency changes, or new commands. Source checkpoint before this increment: `1574601`.

## Behavior and boundaries

`src/client/table-scene.ts` now gives public faces the same72–84 CSSpx width range as the existing local hand, rather than one small table-world unit. The horizontal bottom→top fan is bounded between the deck/discard zones; the top face stays readable while the existing ordered HTML list retains every current public face. Cards remain on the tabletop, not a second UI. A0.6-world-unit far-side offset keeps the enlarged pile clear of existing full-size local stump sources at320px. Camera, deck/stump source geometry and private hand presentation are unchanged.

`TablePresentation.tsx` positions the decorative “Table · bottom→top” label from the projected pile bounds. CSS places it just above the actual cards with12px text at default root size, not at a fixed percentage near local stumps. Tight arrow spacing avoids the observed eight-seat320px seat-label collision. The label remains aria-hidden with existing decorative labels; the accessible current public-table list is unchanged.

The same public-card geometry/projection supplies play destination, **pre-action bottom-card** pickup source, discard cue size/origin, and the existing drag-drop anchor. The discard destination remains the actual closed pile. Existing `TableMotion` freshness/cancellation/privacy, reduced motion, authoritative state/receipts and input fences are unchanged. No hidden face, remembered public-face gallery, replay or command gate was added. Public-card scaling cannot authorize an action.

## Test-first evidence

The agreed seam is the actual running browser: canvas pixels, visible labels/targets, current HTML state and exact command outcomes. No renderer-internal state or hidden authority is exposed to tests.

- **Original red:** [log](red.log), [desktop](red-public-2-1280.png), [narrow](red-public-2-360.png). The two-seat projected public face measured42×49px at1280×1000 and16×18px at360×800. The label was far below the face. Rendered width/height floors and label-above-pile assertions failed before production edits.
- **First green:** [log](green-first.log),1 passed for the original wide/narrow tracer. New tests were then extended to2/4/8 seats, one/three/seven public cards, both own stumps,1280×1000,360×800 and320×640.
- **Expanded red:** [first expanded log](focused-first.log) found two320px own-stump overlaps after4 motion cases passed; eight-seat readability did not run due the explicit max-failures stop. [Capture](overlap-public-4-320.png). The correction moved only the public pile slightly toward the far side; it did not shrink faces or targets/remove assertions.
- **Label red:** [log](label-overlap.log),6 passed/1 failed, found an eight-seat320px label/seat collision. [Capture](label-overlap-public-8-320.png). Compacting the existing arrow text fixed it without reducing font size or deleting status/collision checks.
- **Focused final:** [log](focused-final.log), **3 passed in46.5s**, all nine viewport/seat combinations. Tests locate connected ivory card pixels near the scene center; the rendered-height floor prevents a wide fan of tiny cards from passing on total width alone. They also check adjacent label placement, zero overlap with own stump targets/seat status, no document overflow, no camera shift when Chat opens, other-viewer hand privacy and zero incidental commands. Pixel thresholds are scoped to the existing provisional assets, not OCR or human readability certification.

`tests/browser/table-pickup.spec.ts` now compares the overlay source with actual **pre-action** public-pile pixels, not the previous hardcoded0.32 standard-card-width offset. `table-discard.spec.ts` compares the cue destination with actual closed-discard pixels, not a multiple of the newly enlarged public width. Existing exact outcomes, face privacy, command counts and cancellation assertions remain. These are behavior-based geometry checks, not waived regressions.

## Executed verification and failed-run qualifications

All browser runners used one headless Chromium worker, zero retries, real loopback HTTPS/Socket.IO and the reconfirmed fixture-owned PostgreSQL18 `penky-shell-test` at127.0.0.1:55434, DB `penky_shell_test`. Container image/env/loopback binding/mount inspected before start; `pg_isready` and database identity succeeded. No shared/valuable database. The inherited volume/tmpfs qualification from [triage](../mvp-triage/README.md#reproduction-and-artifact-provenance) remains; do not assume stop erases data. Fixtures migrate explicitly and inject their existing clock/randomness. Mutating runners were serial.

```sh
# Set PENKY_TEST_DATABASE_URL only after reconfirming this disposable fixture DB.
PENKY_TEST_DATABASE_URL=postgresql://postgres:penky-shell-local@127.0.0.1:55434/penky_shell_test \
node node_modules/@playwright/test/cli.js test 'table-.*\.spec\.ts' \
  tests/browser/game-shell.spec.ts \
  --grep-invert 'owner rollback modal|real [48]-seat dealing to graphical shell' \
  --workers=1 --max-failures=2
```

| Gate | Actual result / limit |
| --- | --- |
| [Affected graphical browser batch](browser.log) | **71 passed/1 failed in14.8min** out of72. Includes public/input/drag/hand/resources/all motion types, real2–8 bootstrap, real play/pickup/discard/peek/transfer and five shell cases. Excludes three owner rollback-modal and two real4/8 shell dealing-capture cases; no full browser/bootstrap-diagnostic/deployment certification |
| Failed stump endpoint observation | [Failure context](stump-paint-failure.md): the first legal-opening test measured zero visible physical hand cards immediately after dispatch, before its later existing “new card enabled” assertion. That fixture starts with an empty hand. Dispatch completion is not painted-state delivery. Moved that existing assertion **before** endpoint measurement; no assertion removed, timeout/production behavior changed or sleep added |
| [Final stump suite](stump-final.log) | **5 passed in1.5min**, including that corrected test and real private illegal-peek/no-replay coverage. Production source is unchanged from the broad batch apart from a comment. This is **not a fresh all-green72-case run**; the71/1 result remains qualified, not rewritten as a pass |
| [Initial selection mistake](shell-only-selection.log) | A glob-shaped CLI string selected only the five shell cases;5 passed. It did not select table suites and was not counted as their gate. Corrected regex above selected72; no production/test assertion change for selection |
| [Fresh `npm run check`](check.log), without DB environment | Format/lint/types, **572 Node passes/9 explicit DB skips**, both builds passed.966.17KB chunk warning and npm configuration warnings remain; no speculative optimization. Standalone destructive `test:postgres` was not run; R4/R7/12 real-DB gates remain due at their checkpoints |
| Independent implementation review | **No issues found; OK with notes.** Read-only source/test/contract review and representative capture/log inspection; no independent runners or committed-ancestry verification. Reviewer explicitly retained71/72 then5/5 qualification and pending human visual acceptance. Documentation-only follow-up also found no issues; no source re-review, runners or independent environment/provenance verification |

The broad batch was not blindly repeated after a test-only readiness-order correction. All other selected cases passed on the final production behavior; the complete affected stump suite then passed. Neither a failed batch nor an interrupted/empty selection is claimed as an all-green gate. Teardown socket-ended/ECONNRESET messages and deliberate WebGL-failure output remain in logs without attribution to this visual fix. Earlier bootstrap/native-discard/fixture failures remain qualified in their original reports.

Modern Web Guidance: the `npx.cmd` launcher initially hit a Windows path-quoting error; direct npm CLI execution worked. Form-factor guidance informed320px containment/collision checks. The canvas-html guide was gated as volatile; no opt-in or canvas-html API was used. Existing WebGL plus HTML alternatives remain. This tool setup was not a browser/product gate failure.

Final targeted source/test formatting,195 local Markdown link/anchor checks and `git diff --check` passed. No task app/test process remained after verification; the test container was stopped.

## Durable actual-browser captures

Copied before subsequent test runners cleared disposable outputs; real fresh shuffles differ, not cross-run pixel goldens. Provisional artwork remains. No credentials, raw authority, hidden histories or wire traces were retained.

- Projected real-bootstrap2-seat: [desktop](public-2-1280.png), [360px](public-2-360.png), [320px](public-2-320.png).
- Projected4-seat: [desktop](public-4-1280.png), [360px](public-4-360.png), [320px](public-4-320.png).
- Projected8-seat: [desktop](public-8-1280.png), [360px](public-8-360.png), [320px](public-8-320.png). These are valid engine/projector late-state fixtures, **not persisted full-match reachability**.
- Real UI-dealt2-seat outgoing-intent-gated play: [wide before](real2-wide-before.png), [pending](real2-wide-pending.png), [settled](real2-wide-settled.png); [narrow before](real2-narrow-before.png), [pending](real2-narrow-pending.png), [settled](real2-narrow-settled.png). Current public face and label are visible after a real accepted play. These retain the VF02 pixel-identical pending hand/stump checks, not universal flicker proof.
- Projected affected motion: [pickup4](pickup-4-1280.png), [pickup8](pickup-8-360.png), [discard4](discard-4-1280.png), [discard8](discard-8-360.png). Mid-animation frames are intentional, not failures.

Agent inspection confirms enlarged public faces and adjacent label in the retained desktop/narrow views. **VF07 remains open for human running-game confirmation**, not final visual acceptance. Fullscreen flicker recheck, natural-looking wood/coherence, physical/AT/other-engine/native zoom and real manual multiplayer acceptance are not certified here. Do not reopen renderer/transport/bootstrap work without concrete contrary evidence.

Next dependency-ready slice: simplify/cohere the pre-game room/create/join screen using existing guest identity and mounted client/panels (VF03/VF06). If the user supplies concrete remaining flicker evidence, prioritize that blocker. Do not begin lobby, wood/art or later-stage implementation in this increment. The test container is stopped after verification; no task runner/app remains.
