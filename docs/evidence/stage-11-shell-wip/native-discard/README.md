# R2 native-discard command boundary — test-only checkpoint

**No product fix, root-cause claim, R2 closure or R3 advancement.** The [confirmed queued-age stop path](../bootstrap-stop/README.md) remains authoritative evidence. Why bootstrap publications wait too long is still unresolved. The earlier native-discard head stall is also not diagnosed or waived.

## Small retained change

`tests/browser/table-discard.spec.ts` now checks the exact cumulative sequence of outgoing `play-card` / `take-bottom` / `open-stump` intent **types after each deliberate move**, before waiting for the authoritative head to advance. Previously the full sequence was checked only after reaching discard. This uses the existing real WebSocket observation and existing expected public moves, with no raw message/handle/face archive, mocks or second command path. The final sequence, accepted-move/head, discard-back, immediate-input and resync/no-replay assertions remain unchanged.

This is fault localization, not a relaxed test or gameplay implementation. A future failure can distinguish a missing/wrong/duplicate outgoing move from a sent move followed by no head advance. Pointer input, navigation, server limits and assertion timeouts are unchanged. There is no new production behavior needing a red→green implementation claim; no failing behavioral test was manufactured and no code was changed to satisfy an unproven hypothesis.

## Investigation / executed checks

All mutating browser runners were serial, one Chromium worker, using real HTTPS/Socket.IO and the reconfirmed task-created disposable PostgreSQL18 `penky-shell-test` (loopback55434, `penky_shell_test`, fixture credentials/tmpfs). Browser fixtures migrate explicitly. No shared/valuable database was used.

| Retained log | Actual result / qualification |
| --- | --- |
| [Wait-state probe](wait-probe.log) | Original45-case prefix, `--workers=1 --max-failures=2`: **44 passed/1 failed**. Temporary low-overhead per-peer permit/work/receipt state counters produced no bootstrap failure capture. The separate native-discard flow again stalled at version44. This run cannot distinguish the source of bootstrap waiting |
| [Per-move command probe](command-probe.log) | Focused native-discard case with the new assertion, `--repeat-each=3 --max-failures=1`: **3 passed**. No failure at the new boundary; neither a red test nor proof that the old stall is fixed |
| [Offscreen-pointer hypothesis experiment](offscreen-probe.log) | **1 passed**: a temporary18-card projected scenario and the existing-style pointer activation successfully reached an initially offscreen card. This did **not** support changing the native-discard flow to keyboard or claiming pointer/scroll caused its stall. The temporary helper/scenario were removed; existing pointer coverage was not replaced. This fixture pass is not real persisted-game acceptance |
| [Final discard suite](discard-final.log) | `table-discard.spec.ts --workers=1`: **6 passed** on the retained test change, including real native-discard and projected2/4/8-seat discard boundaries. A clean focused run does not waive prior intermittent failures or the combined table gate |
| [Final `npm run check`](check.log) | Passed format/lint/types,572 Node tests/9 explicit DB skips and both builds. Chunk warning965.61KB remains. No dedicated destructive `test:postgres`, full58-case gate, human/native-device/AT/other-engine or R4/R7 acceptance claimed |

The temporary server/fixture/helper wait probes, projected scenario and experimental activation helper were all removed. Central diff checks show **only the six-line per-attempt assertion remains in application/test paths**; no rules/backend/protocol/persistence/dependency/renderer change or new diagnostic seam/global is published. Hypotheses were rejected rather than converted into speculative fixes. Vite ended-socket output is retained without causal attribution.

The disposable container is stopped, not removed; no task app/dev/test runner remains. The unrelated `AGENTS.md` language-policy edit is preserved outside this increment.

## Review / next step

Focused independent review found **no confirmed issues**: the per-attempt check strengthens localization without weakening pointer, head, discard, input or resync coverage; evidence claims and privacy remain qualified. It was read-only working-tree/artifact review, without runners/reproduction, independent committed-range comparison, removed-probe reconstruction or cleanup verification. Parent centrally verified the source/fixture/helper delta, stopped container, completed runners, documentation-link targets and `git diff --check`. Review accepts this test-only checkpoint, not closure of either intermittent failure.

Bootstrap next: capture permit/work/receipt state **at an actual queued-age failure**, as prescribed by [the previous checkpoint](../bootstrap-stop/README.md#review-and-next-dependency-ready-increment). The low-overhead counter run passed all bootstrap paths and supplied no discriminator; do not claim a wire-credit or preparation cause, repeat bare passing prefixes, raise quotas/timeouts or suppress required resync.

Native-discard next: use the new per-attempt outgoing boundary on its next actual stall before proposing an input/server fix. Do not substitute keyboard, forced hidden actions or trusted state for the preserved pointer flow to make it pass. Both unresolved observations remain qualified before R2 acceptance; R3 is not authorized by these focused passes. Stop for approval if a demonstrated fix requires significant architecture/public-contract changes.
