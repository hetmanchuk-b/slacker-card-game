# VF02 — approved committed-table continuity during ordinary updates

**Bounded increment on `434dc3c`, not whole-shell/Stage11 acceptance.** User screenshots showed the entire card/seat layer disappearing during Updating game, then returning. The previous renderer-lifetime and false-recovery fixes did not address this deliberate blank interval. Before implementation, the user explicitly **approved changing the ordinary-gap presentation contract**: retain the last committed table for display, block stale input immediately, preserve transient clearing/deadlines, and clear on rollback/resync/disconnect/uncertainty/game/branch/epoch changes. [D014](../../../open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) records the amendment. User clipboard images were inspected, not published; retained captures below are isolated fixture data.

## Implementation and safety boundary

- `TableDisplay` is one display-only committed snapshot, separate from `GameConnection.current.view`. It strips reveal/initial-recipient notice and all procedure payloads/timers. It receives no peek or transfer observations. It never becomes a command, disclosure, result, history or native-control baseline.
- Retention requires an assigned, observing connection, the same reset revision, an unpaused/no-procedure source in dealing/between-rounds/round, and a validated action head exactly one version ahead on the same game/branch. Missing/nonadjacent/mismatched metadata or an unsafe source clears it. A new authoritative state replaces it; no cleared frame resurrects without a state.
- `GameStream.actionHead` is detached existing validated action metadata, published internally through `ConnectionState`; it is cleared on state/reset. The authoritative snapshot still becomes null during the gap. No wire/protocol, server/rules, receipt delay, retry, persistence or history changes.
- `GameConnectionView` feeds the display adapter in the existing synchronous subscriber. Only graphical table and disabled action-row visibility use it. Actual command availability, native controls, feedback/disclosures and timers still consume the live connection. The table is inert during Updating game, native card/stump sources and move buttons are disabled, no new motion starts, and previous motion is canceled. No command is queued or retargeted.
- Disconnect/uncertainty/failure/unassignment, assigned-null state and reset/route/epoch boundaries clear the retained frame. Paused/procedure/reveal/finished frames are not retained across gaps. Real resync during a held ordinary update removes the old canvas/own-face pixels before its replacement baseline is released. Current D002 notices/reveals retain their original clearing/deadline rules; no transient face is stored in `TableDisplay`.

No face/back/wood artwork, Chat or penalty-request implementation is included. No rendering framework, animation coordinator, speculative optimization or dependency was added. Stable last-committed graphics during a verified ordinary gap are the approved exception to the former blanket clear-on-gap presentation rule; they are not authority or optimistic ownership.

## Test-first development and independent review

- [Initial browser red](browser-red.log) preceded implementation: the real held-draw case failed the newly required inert/table-continuity contract on the old clearing implementation. The final test also compares pre-gap card pixels and seat labels, keeping the existing canvas/wood checks. [Display-module red](display-red.log) recorded the absent module before production creation. [Initial Node green](node-green.log), [six-case browser green](browser-green.log), [expanded eight-case gate](continuity-final.log) and [49-client-test gate](node-final.log) passed.
- Eight continuity cases cover real draw and real UI-dealt ordinary play at1440/360px, synthetic hidden action/visible return, and **real resync while state is held**. Last committed card pixels/seat text remain unchanged; pointer click plus Enter while inert sends no additional move. Authoritative hand/deck counts update after release. Resync/actual disconnect remove the old frame and recovery remains available. Viewports/hidden events are emulation, not physical-device/background-tab/AT certification. These are UI-dealt games with one play, not completed matches or human playtests.
- Public adapter/stream tests cover metadata detachment, authoritative-null gaps, cleared metadata on state/reset, version/route/revision mismatch, missing heads, all unavailable statuses, unassignment, assigned-null state, paused/procedure/reveal/finished sources, stripping transient fields and no resurrection.
- Independent review found **P1: stale reset publication**. `GameConnection` could publish a fresh reset revision with its old `view`, repopulating the adapter before an adjacent same-route new-epoch action. [True reset red](reset-red.log) reproduces retention of version0. The reset publication now uses the actual stream snapshot/null, never the old connection view. A public `GameConnection`→`TableDisplay` subscriber regression verifies **every publication** for epoch/branch/game/rollback resets, not just the final state, and permits restoration only from the new baseline. [Final50-client-test gate](reset-green.log) passed. Focused independent follow-up found no remaining issues and confirmed the reset reseeding bug fixed; read-only source/log review, no independent runners, provenance or committed-range verification. Its approval is for this bounded increment with the browser qualification below, not a full-shell gate. Final documentation review found a P2 coverage wording overstatement: the handoff/matrix now correctly say card-pixel continuity and unchanged seat text, not seat-pixel assertions. All confirmed review findings are resolved.

## Verification and retained qualifications

| Gate | Actual result |
| --- | --- |
| [First broad browser selection](browser-gate.log) | **85 passed in11.3min**, before the P1 reset-publication correction |
| [Post-correction broad selection](browser-final.log) | **84 passed/1 timed-out of85 in12.5min**. Existing projected8-seat transfer case exceeded90s with a disconnected owner page; no failed assertion/location or causal production diagnosis was obtained. [Failure context](transfer-timeout.md) retained. This is **not a clean final85-case gate** |
| [Unchanged focused transfer follow-up](transfer-followup.log) | **1 passed in16.3s**. The same case also passed the pre-correction85-case run. No timeout/quota/assertion change, automatic retry or claimed explanation of the earlier disconnection |
| [Fresh `npm run check`](check.log), DB env unset | Format/lint/types, **579 Node passes/9 explicit DB skips**, both builds passed;968.35KB client chunk warning remains |
| [First repository check](check-first.log) | Stopped at TS assertion narrowing in two new test assertions. Fresh accessor closures now preserve the same assertions; final check above passes. This was test typing, not a production behavior correction |

All runners were serial, one headless Chromium worker and zero retries. The broad selection includes all affected table click/drag/hand/dealing/play/pickup/stump/transfer/discard/resource/feedback/presentation suites plus connection, selected shell and active-panel accessibility. Existing late-state/motion fixtures remain explicitly projected engine/projector scenarios following real bootstrap; real transport/guest/PostgreSQL cases retain their actual boundaries. Expected socket/Origin/context-loss diagnostics remain in logs. Do not turn the prior clean85 or the focused follow-up into a clean final broad gate.

```sh
# Only after confirming fixture disposal safety, readiness and SQL identity.
PENKY_TEST_DATABASE_URL=postgresql://postgres:penky-shell-local@127.0.0.1:55434/penky_shell_test \
node node_modules/@playwright/test/cli.js test \
  tests/browser/table-continuity.spec.ts tests/browser/table-presentation.spec.ts \
  tests/browser/table-hand.spec.ts tests/browser/table-resources.spec.ts \
  tests/browser/table-dealing.spec.ts tests/browser/table-play.spec.ts \
  tests/browser/table-pickup.spec.ts tests/browser/table-stump.spec.ts \
  tests/browser/table-transfer.spec.ts tests/browser/table-discard.spec.ts \
  tests/browser/table-feedback.spec.ts tests/browser/table-click.spec.ts \
  tests/browser/table-drag.spec.ts tests/browser/game-connection.spec.ts \
  tests/browser/game-shell.spec.ts tests/browser/shell-accessibility.spec.ts \
  --grep-invert 'owner rollback modal|real [48]-seat dealing to graphical shell' \
  --workers=1 --max-failures=2
```

18 PNGs were copied out before another runner cleared output: eight held gaps, eight settled frames and two held replacement-baseline resync frames. Examples: [ordinary play narrow](gap-play-360.png), [draw desktop](gap-draw-1440.png), [hidden-return play](gap-play-1440-hidden.png), [real resync clears old hand](resync-play-1440.png). These show authorized isolated viewer data/opaque test lobby references, not credentials, raw authority/history, traces or wire dumps. Held delivery is a deterministic observation boundary, not ordinary latency or natural-network capacity evidence.

Fixture-owned `postgres:18` container `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, public fixture credentials: actual image/env/ports/mounts checked before start; readiness and SQL database/user identity confirmed. Inherited Docker volume at `/var/lib/postgresql` plus `//var/lib/postgresql` tmpfs declaration persists: **stopping is not proof of erasure**. Explicit stop succeeded after verification; status `Exited (0)`. No task app/Playwright runner remained at process inspection.214 affected-document local Markdown targets,18-capture count and diff whitespace checks passed.

No standalone destructive PostgreSQL gate, whole browser/bootstrap/full match/successor/release campaign, excluded owner rollback-modal/real4/8 shell-capture cases, deployment or real manual multiplayer playtest was run. R4/R7/12 require their own fresh critical gates; the undiagnosed transfer timeout and human flicker recheck remain qualified here. Modern Web Guidance was searched for interface preservation/loading flicker; no matching guide applied, and no platform API/dependency was added.

Stop after this reviewed increment's publication. Next remains approved36-face-only Variant A integration; Chat exclusion and the penalty dim/prompt/own-hand-click path remain separate queued increments. Back/wood integration, human whole-shell acceptance and Stage11a/deployment are not automatically authorized.
