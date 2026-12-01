# VF02 — pending scene-input mask correction

**One reproduced visual cause corrected, not whole-screen/human acceptance.** [VF02](../../../stages/stage-11.md#visual-feedback-backlog--open-until-implemented-and-visually-verified) stays open for the user's broader visual recheck. All seven feedback items remain open. No final artwork, card sizing, camera/renderer, onboarding/auth, gameplay, protocol, persistence, server limit or LAN/device change.

## Reproduction and smallest correction

A real UI-dealt two-seat game reproduced action-time grey masks/text across the local hand and stumps. While the command is pending, native sources correctly become disabled. However, generic `.game-shell[data-active='true'] button:disabled { opacity: 0.6 }` outranked the normally transparent scene-source styling, turning those HTML hit surfaces into visible overlays. The [original pending frame](pending-red.png) and [red log](source-mask-red.log) show **18 source overlays at opacity0.6**. This identifies an actual CSS presentation defect; it does not prove that every reported whole-screen flicker has this cause.

`src/client/style.css` adds one scoped rule: disabled **non-focus-visible** hand/stump hit surfaces stay at opacity0. Native `disabled`, current-view paint fences, guarded input, singleflight and actual visible HTML-control dimming remain unchanged. Keyboard focus still exposes a labelled surface at opacity1. No fresh/stale frame is retained to conceal a reset; no production receipt or command is delayed for visual work.

## Public-boundary regression / TDD

New `tests/browser/table-feedback.spec.ts` completes real create/join/accept/start/manual36-card dealing through the existing UI and waits for the server-owned trump-reveal deadline. There is **no late-game engine/projector fixture** in these two cases:

- Wide1440×900 with normal motion; narrow360×800 with reduced motion.
- A transparent test-only WebSocket proxy holds exactly the original **outgoing play intent** before server delivery. Server publications/transport receipts flow normally; no acknowledgments/state/authority are fabricated. The held phase exposes pending styling deterministically, not natural-network timing or capacity.
- Pending still has the original hand count, disabled hand/stump controls, generic visible Take-bottom opacity0.6, source opacity0, unchanged canvas node/bounds and **pixel-identical unchanged hand/stump crops** within that run.
- Releasing the original frame once produces accepted/public-face/current-hand ownership, one play intent and visible native keyboard focus with no second play.

The initial red used the original CSS and found opacity0.6. [First correction green](source-mask-green.log):1 passed. [Final focused wide/narrow green](focused-final.log):2 passed, including the stronger crop/input/focus assertions. Temporary console opacity output was removed from the final test.

## Failed diagnostic assumptions — retained, not waived

- [Initial acknowledgment-hold probe](ack-hold-invalid.log):1 failed waiting for the public table; the browser's stop context showed uncertainty/no baseline. Holding a server acknowledgment packet also withholds its client transport receipt, so that probe did **not** isolate normal pending presentation. It was replaced with the outgoing-intent gate, not treated as a production flicker diagnosis or reason to change delivery bounds. The log is retained; no separate transport root-cause certification is claimed.
- [First full-scene pixel check](pixel-first.log):2 failed even after source transparency was fixed. Inspection of [before](feedback-before.png) / [pending](feedback-pending.png) showed the legitimate “Move awaiting confirmation” feedback text overlaps the scene crop at narrow sizes. Full-crop pixel identity was therefore an invalid invariant. The final assertion compares the physically unchanged hand and stump crops, preserves strict equality, and separately checks opacity/disablement/canvas/ownership. Feedback text is not hidden or suppressed to pass.

No sleeps/retries, enlarged production quotas/timeouts or weakened source-visibility assertions. The new test's90s case bound follows existing real dealing/reveal tests; the client/server deadlines are unchanged.

## Executed checks

Browser runs used the reconfirmed disposable PostgreSQL18 `penky-shell-test` (127.0.0.1:55434, database `penky_shell_test`, test-only credentials/configured tmpfs), real loopback HTTPS/Socket.IO and one Chromium worker. Fixtures explicitly migrated; no valuable/shared DB. All mutating runners were serial.

With `PENKY_TEST_DATABASE_URL` set for that disposable DB:

```sh
node node_modules/@playwright/test/cli.js test tests/browser/table-feedback.spec.ts --workers=1
node node_modules/@playwright/test/cli.js test tests/browser/table-feedback.spec.ts tests/browser/table-hand.spec.ts tests/browser/table-click.spec.ts tests/browser/table-drag.spec.ts tests/browser/table-resources.spec.ts tests/browser/table-presentation.spec.ts tests/browser/table-play.spec.ts tests/browser/game-shell.spec.ts --grep-invert 'owner rollback modal|real [48]-seat dealing' --workers=1 --max-failures=2
```

| Gate                                                       | Actual result / limit                                                                                                                                                                                                                                                                                                                       |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Focused final](focused-final.log)                         | **2 passed** in1.1min, wide/narrow real UI-dealt cases                                                                                                                                                                                                                                                                                      |
| [Affected browser batch](browser.log)                      | **41 passed** in6.6min: input/hand/drag/resource/presentation/play plus five shell safety cases and the new cases. Real2–8 bootstrap and real/projected distinctions remain. Explicitly excludes three owner rollback-modal and two real4/8 dealing visual cases; other motion, bootstrap-diagnostic and full browser suites were not rerun |
| [Fresh `npm run check`](check.log), without DB environment | Format/lint/types, **572 Node passes/9 explicit DB skips**, both builds passed;965.68KB chunk warning retained. No dedicated destructive `test:postgres`; R4/R7 whole-shell/real-DB gates remain due                                                                                                                                        |
| Focused independent implementation review                  | **No confirmed findings.** Static read-only CSS/test/caller/contract/retained-failure review; no child runner/live browser/DB/device execution or independent committed-range verification. Final41-case/check gates were executed centrally afterward                                                                                      |

Final independent documentation/log/link/static-image review also found no confirmed issues; no source re-review, runner/browser/DB work, independent capture-provenance verification or whole-screen continuity assessment. Local-link targets (169; anchors not validated), targeted source/new-document formatting, diff checks and all seven open backlog statuses passed.

Vite ended-socket teardown and deliberate WebGL-failure output remains in logs without causal attribution. Trailing whitespace is normalized for diff checks; failure/diagnostic content is retained. The container was stopped after verification; no task app/test runner remains. Earlier bootstrap/native-discard/version44 qualifications remain untouched; no claim that this CSS fix explains them.

## Durable captures / visual boundary

Saved before another runner could clear disposable outputs. These are actual Chromium captures from the focused real games, **not mockups or projected late-game checkpoints**; before/pending/settled are scene-element crops at the stated browser viewports:

- Wide: [before](wide-before.png), [pending](wide-pending.png), [settled](wide-settled.png).
- Narrow: [before](narrow-before.png), [pending](narrow-pending.png), [settled](narrow-settled.png).

Agent inspection confirms absent grey hand/stump masks in corrected pending captures. Wide settled may include its intended fresh play-motion overlay; narrow reduced motion skips that travel. Ordinary feedback text, public ownership, focus treatment and provisional art remain visible. Different runs use real fresh shuffles; cross-run screenshots are not pixel goldens. Only within-run unchanged card crops are asserted identical.

This does not establish whole-screen frame continuity under every action, fix small public-card values, accept the art/composition, certify native-device/other-engine/AT compatibility or replace human visual review. **Request the user's VF02 recheck; keep it open until broader visual confirmation.** Continue remaining R3a geometry/readability/zoom/contrast/fallback work; investigate additional flicker only with concrete remaining evidence. Physical-device/LAN work stays deferred; no automatic R3b/R4/auth/art/stage exit.
