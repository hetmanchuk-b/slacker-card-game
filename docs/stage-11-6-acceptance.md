# Stage11.6 — play and rejected-play presentation

**Scope:** separately approved, bounded extension of [11.5](stage-11-5-acceptance.md), under [table presentation](table-presentation.md) §§6–8. Fresh committed public plays and local rejected-play settling only. Stage11/milestone D are not complete. Pickup, stump-opening, penalty/discard motion, final artwork and Stage11a remain outside this increment. No server rules, wire fields, commands, persistence format or dependency changed.

## Delivered behavior

- The established motion consumer is renamed/extended from `DealingMotion` to `TableMotion`; dealing keeps the same tested lifecycle rather than gaining a parallel coordinator. A single bounded overlay explains a fresh play only after its exact contiguous committed game/branch/version arrives. New actions supersede it; old feedback, acknowledgments, same-head controls and state-only reconnect cannot restart it.
- Validated `card-played`/`violation` feedback retains a detached copy of the existing action head locally. Public-play faces come only from fresh authorized observations, including a card already absent from the final table after atomic discard. No count differences, hidden faces, invented discard/pickup path or new projection is used.
- A local play begins at the own-hand tray zone; another actor uses its projected hand zone. The target is the played card's current table position, or table center if the fresh public face already left in that action. Card size and text scale with projected geometry; full HTML summaries remain available.
- `GameConnection.playAttempt` captures one own request/head/seat/card handle/original index, without a face, persistence or retry behavior. A request-correlated technical rejection can settle only that still-authorized own card at its unchanged head/index. A matching accepted play violation can settle only after its exact committed baseline and while the original own slot remains. Procedure/pause, uncertainty, removed/reordered or unpainted/offscreen slots receive existing feedback without invented movement. Technical rejection and accepted violation keep distinct text.
- Public play uses220ms ease-out travel; local settling uses120ms at the original retained slot. Both are `aria-hidden` and pointer-transparent, never change ownership, dispatch commands, lock input or delay receipts. Return faces are read from the current own hand, never a pending/private-history face cache.
- Existing exact-head, availability, new-action, rollback/resync/epoch, pause/procedure, disconnect/uncertainty, hidden/resize, graphics recovery, reduced-motion and teardown guarantees apply to both paths. Reduced motion omits travel/settling. Bounded DOM transforms retain the existing on-demand geometry/no-idle-GPU behavior.

Implementation: `src/client/table-motion.ts` (renamed/extended consumer), `GameConnectionView.tsx`, `TablePresentation.tsx`, `table-scene.ts`, `game-stream.ts`, `game-connection.ts` and `style.css`. [Browser client](browser-client.md#play-and-rejected-play-motion--116) owns the shipped local metadata and lifecycle contract.

## TDD and review

The user approved play/rejected-play scope and the existing `GameConnection`/Playwright seams. Initial observable browser tests failed because the committed-play overlay and actor-only return cue were absent. Each path was implemented through the existing motion/reset/receipt seams. Scaled-card tests then exposed overflowing face text at desktop/narrow sizes; projected font/padding/border sizing fixed this without clipping or weakening assertions.

The rejection lifecycle fixture explicitly waits for the actual media-query change event before a fresh attempt, rather than racing a pending preference-change cancellation. Original slots are deliberately brought into view before expecting a fresh settle cue; offscreen slots correctly remain skipped. Desktop screenshot height was adjusted to keep the whole capture within the viewport, with visibility assertions before/after capture, because screenshot-induced resize must cancel motion. These are fixture preconditions, not relaxed production guarantees.

The initial repository gate identified one lint issue in optional indexed DOM access and an existing decoder test's missing newly retained head metadata. The DOM access was expressed equivalently through `NodeList.item()`; the assertion now requires the exact metadata rather than ignoring it. No gameplay/privacy assertion, receipt deadline or delivery quota was weakened.

Independent read-only source/test review found no issues and approved the increment subject to parent gates. It verified exact commit binding, fresh face lifetime including atomic discard, request/own-slot settling, uncertainty and shared cancellation/cleanup. The reviewer did not execute runners; the parent performed the checks below.

## Executed verification

All mutating runners were serial against task-created isolated PostgreSQL18 tmpfs container `penky-116-test`, database `penky_116_test`, loopback port55436. It had zero other sessions at cleanup and was removed after verification. No shared/valuable database was used.

| Check | Result |
| --- | --- |
| Final `npm run check` | **561 Node tests passed, 9 DB skips**; format/lint/server+client types/both builds passed without DB configuration. |
| Focused input/dealing/play/table/resource browser gate | **38/38 passed**. |
| Final full Chromium HTTPS/PostgreSQL browser suite | **123/123 passed**,20.4min; includes all UI-completed2/4/8-seat matches and existing privacy/reset/input/resource flows. The2700s outer command did not time out. |
| Final dedicated PostgreSQL suite | **219 passed, 2 optional capacity skips**. |
| Independent review | No issues found; final gates passed. |

Reproduce with a confirmed disposable DB using [browser verification commands](browser-client.md#verification). Focused presentation gate:

```sh
npx playwright test tests/browser/table-play.spec.ts tests/browser/table-dealing.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/drag.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-resources.spec.ts
```

Earlier increment reports retain their own failed-run qualifications; this clean gate does not rewrite historical outcomes.

## Evidence boundaries and remaining work

The new real HTTPS/PostgreSQL case creates/join/consents through UI, manually deals, waits for the real reveal and plays one actual hand card through the native control. Exact outgoing play count, committed public face, immediate acknowledgment/input availability and resync/no replay are checked while cosmetic motion is paused for deterministic inspection.

Six other new browser cases are explicitly projected engine/scenario fixtures or a technical-refusal wire fixture. They verify actor-only current-own-face settling, original-slot alignment, same-head/epoch behavior, atomic-discard public play, procedure cancellation, preference/resize/graphics/recovery, scaled4/8-seat geometry and exact command counts. `rejectPlays` is an additive test-fixture option that emits a technical refusal without changing engine behavior; it is not a real backend rejection claim. Connection-seam fixtures verify pending/unrelated/uncertain command behavior, receipt ordering, accepted-violation distinction, exact action-head binding and same-head suspension. A settle cue is intentionally suppressed while a procedure is active.

Agent-inspected deterministic midpoint frames show only authorized current own/public faces at4-seat1280px desktop and8-seat360px portrait. Tests reproduce `play-4-1280.png` / `play-8-360.png` in their Playwright output directories. This is not human visual/interaction review, assistive-technology/native-touch/other-engine certification, an all-raycast match or finished artwork.

Artwork remains provisional. Vite's approximately941KB minified /256KB gzip client-chunk warning remains; no speculative optimization was added. Other movement types, final assets and stage-exit/manual gates remain pending; revision1.4 minigame decisions remain in Stage11a. **Next:** separately scope/authorize bounded bottom-pickup motion; stop here rather than combining pickup/penalty/discard or final assets into this increment.
