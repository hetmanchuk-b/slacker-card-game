# MVP-06 — central final dealt-card disclosure

**Implemented, technically verified, independently reviewed and human visually accepted at `077679b`.** The initial size concern was withdrawn after clarifying that the enlarged card is the temporary final-deal reveal, not the unchanged normal public pile. The user explicitly confirmed: “this temporary final-deal reveal is good. Accepted”. No size/code change was requested after that clarification. This accepts MVP-06 only, not whole-shell acceptance or R4/R7 continuation. [Stage11](../../../stages/stage-11.md#mvp-06--visual-reveal-of-the-final-dealt-card) owns requirements. The user authorized this next bounded increment after MVP-05 human acceptance. No whole-shell/R4/R7 acceptance or later increment is implied.

## Small implementation and privacy boundary

`GameConnectionView` passes only the **live** `view.reveal` separately to `TablePresentation`; `TableDisplay` continues stripping disclosures from its retained static frame. Reveal-only changes reconcile independently of that static frame's identity. Existing `GameFeedback` retains the accessible temporary-card text.

The existing scene-projected DOM/WAAPI technique places one pointer-transparent, `aria-hidden` face at `tableAnchor()`, centered on the Three.js tabletop. The upright face uses the existing approved card artwork above readable text fallback. Width is bounded at134–180px for ordinary supported layouts, with a short-height cap; arbitrarily tiny viewports are not promised that floor. This is a transient presentation overlay, not relocation of the dealt card, an ordinary public pile card, a new GPU mesh or a new authority/cache. No new dependency, asset source, protocol, rule, timer lifetime, persistence format or rendering loop.

An isolated child effect surface shares the existing presentation lifecycle but is not erased when a dealing/play movement finishes. Normal motion uses transform/opacity: up to220ms entry **only for a matching fresh final draw**, hold, then up to160ms dismissal **before** the existing absolute monotonic cutoff. Late arrivals shorten those segments, never disclosure. State-only resume/reconnect/resize/recovery shows only the currently authorized remainder without replaying entry. Reduced motion and absent WAAPI show the static face instead.

A removal timeout uses the existing `expiresAt` directly, independent of animation completion. Null/expired/suspended/updating views, hidden/offscreen state, graphics loss and teardown cancel work and clear the element, text, image source/callbacks and transient references. Epoch/reset/route/disconnect/uncertainty boundaries retain the existing parent/stream fences. No private hand/history is used to reconstruct a reveal. The recipient's ordinary authorized hand remains intact.

## TDD, confirmed fixes and qualifications

- Initial real two-seat browser test failed because the central face did not exist ([red](browser-red.log)), then passed1/1 ([green](browser-green.log)). The first after-image run rejected a test assumption that tabletop origin equaled canvas center; the fixed35° camera intentionally aims below the origin. The bounded center check now allows that established offset ([first log](browser-first.log)); no camera change.
- The first expanded run was3/5 ([log](browser-expanded-first.log)):4/8-seat tests sampled a node during resize cancellation between awaits. Checks now poll the same width/height/center criteria over a settled projected pose; assertions and production deadlines are unchanged.
- A new non-layout-resize regression reproduced a real disclosure disappearance ([red](resize-red.log)). Window resize now cancels stale motion **and reconciles** the still-live disclosure even when the field dimensions do not change. Focused reveal/dealing verification then passed12/12 ([log](browser-focused.log)).
- First repository check stopped at two test-only `AnimationEffect.getKeyframes` typing errors ([log](check-first.log)); explicit `KeyframeEffect` casts fixed them, without runtime/assertion changes.
- Initial broad gate was86/90 ([log](browser-final.log)). Native dealing's old post-reload `game-phase` visibility assertion targets metadata that the accepted shell permanently marks `hidden`, even in Controls. An attempted Controls reopen did not fix that assumption: the next focused batch was7/10 ([log](browser-corrected-focused.log)). The final test now verifies the **exact restored phase plus its visible player-facing HUD equivalent**, retaining disclosure/no-replay checks. Whole-test budget is120s, consistent with multi-seat graphical cases; action/assertion/production deadlines are unchanged. Earlier4/8-seat30s cleanup timeouts remain qualified, not independently localized production defects. Corrected native D002 checks passed4/4 ([log](dealing-corrected.log)). The API-less media-change assertion now polls its unchanged zero-animation criterion after asynchronous reconciliation instead of sampling the old element.
- Corrected broad gate was89/90 ([log](browser-corrected-final.log)): the existing eight-seat rotated-play endpoint check sampled zero tilt. A bounded diagnostic reproduced it and captured an **identity endpoint in the keyframes despite paused time219ms** ([probe](play-pose-probe.log)); it was not merely a late computed-style seek. A subsequent diagnostic passed with the expected nonidentity endpoint and public Ace/6 stack ([context](play-pose-context.log)).
- Inspection found an unguarded scheduling seam: a queued paint could consume newly received motion before React committed that motion's matching view, using the retiring scene's geometry. A strict game/branch/version fence now defers such movement **without consuming it** until the matching scene is painted. Reveal entry uses the same matching-head rule. This is a bounded renderer correctness fix, not a transport redesign. The logs establish the identity-endpoint failure, but do **not directly prove that interleaving occurred in the failed run**. Do not claim a universal transport/root-cause fix. Existing rotation threshold/geometry assertions are unchanged; numeric public pose evidence remains for future failures. Post-fence focused checks passed19/19 ([log](browser-head-fence.log)).

## Final executed gates

| Gate | Actual result |
|---|---|
| Full relevant table + native D002 browser gate | **90/90 passed**, [log](browser-head-fence-final.log), serial command `npx playwright test 'tests/browser/table-.*.spec.ts' 'tests/browser/dealing.spec.ts'` |
| Final repository gate | **591 Node passes/18 DB skips**, [log](check-final.log); formatting/lint/server+client types and both builds passed. Existing>500KB warning remains; JS1,080.09kB/gzip272.43kB |
| Documentation checks | **282 local file-link targets valid**, `git diff --check` passed |

The final browser gate includes real UI/HTTPS/PostgreSQL2/4/8-seat complete dealing and all-participant same-face visibility, actual disconnect suspension/resume and state-only expired reconnect, plus existing real drawing/play/pickup/discard/peek/atomic-transfer flows. Explicit engine/projector wire fixtures cover duplicate/same-timer updates, epoch replacement and detached-node clearing, suspension mid-dismissal,600ms remaining-time resume/expiry despite paused animation, no same-timer resurrection, reduced/API-less motion and failed artwork fallback, non-layout resize, hidden return, graphics recovery and expired resync. The existing final-draw case still proves back-only committed dealing movement and now also proves finishing it does not remove the live disclosure. Its no-movement-animation check excludes only the new, separately tested live disclosure.

Other table cases retain input, large-hand/keyboard/touch, reset/motion, face/privacy, failure/fallback, idle and resource/disposal coverage. Generic route/rollback/uncertainty handling remains at the existing connection/stream/parent reset seams, covered by retained Node/browser tests; this increment does not claim a new exhaustive graphical rollback campaign. Projected scenarios are **not authenticated persisted late-game play**.

Standalone destructive `test:postgres`, full transport/whole-shell/final R4/R7 and native-device/other-engine gates were not repeated for this presentation-only increment. Browser real-DB cases are real integration evidence; Node DB skips are not DB verification. Retain earlier failures, socket-ended/ECONNRESET diagnostics and intentional graphics-error output without unsupported attribution. The separate MVP-03b49/50 eight-seat claim disconnect remains a potential MVP blocker requiring targeted investigation before R4/R7; a90-case table/dealing pass does not resolve it.

## Independent review and environment

A bounded read-only seam/privacy review confirmed the existing scene-projected overlay approach and live-only disclosure boundary. Independent implementation review found no issues. Changed-area follow-up accepted the head fence and test corrections and explicitly qualified the inferred scheduling diagnosis. Final documentation review confirmed the reported gate counts/qualifications and found three stale MVP-06 continuation instructions in the prior05 status entries; those were replaced with explicit references to the subsequent06 delivery. Reviewers ran no tests. Main-agent inspected actual desktop/narrow captures, not human visual acceptance.

All mutating runners used only new task-owned PostgreSQL18 `penky-mvp06-test` / `penky_mvp06_test`, bound to127.0.0.1:55439 with volume `penky-mvp06-test-data`. SQL confirmed identity/PostgreSQL18.7 before runners. No old match/account/database was reset/deleted; workloads were serialized. Final process check found no task Node/Playwright process and SQL reported zero other client connections. The container is stopped with its volume retained.

## Retained real-play captures and next boundary

These are real UI-dealt games during the authorized reveal, not projected checkpoint images:

- Two seats: [desktop](real-reveal-2-1280.png), [360px](real-reveal-2-360.png).
- Four seats: [desktop](real-reveal-4-1280.png), [360px](real-reveal-4-360.png).
- Eight seats: [desktop](real-reveal-8-1280.png), [360px](real-reveal-8-360.png).

**Next:** wait for separate continuation approval before final R4/R7 work. MVP-06 human visual acceptance is recorded above; the separate claim-disconnect investigation and whole-shell gates remain open. No Stage11 completion, Stage11a or release advancement.
