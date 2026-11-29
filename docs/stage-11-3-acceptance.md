# Stage 11.3 — click-equivalence acceptance

**Scope:** bounded click input on the [11.2 table foundation](stage-11-2-acceptance.md), following the approved [presentation specification](table-presentation.md). Stage11 is not complete. No mesh dragging, pointer-following preview, movement animation, final assets, server command, protocol or persistence change is included.

## Delivered behavior

- Raycast clicks/taps on the deck and **own** closed stumps call existing `GameConnection.drawCard()` / `openStump()`. Native hand-tray buttons call `playCard()` using the existing `CardDrag` adapter; hand play is HTML input, not a new hand-mesh renderer. The original HTML gameplay/procedure/history/chat/result controls remain available. Bottom pickup remains its existing explicit button, never a selectable table card.
- Only authorized local stump handles enter the target map. Raycasting considers frontmost card surfaces, rejects non-target occluders, and does not target opponents, discard or public table cards. Displayed face rights and D002 notices are unchanged. Hover outlines indicate an input source, not turn/beat/opening legality; a single own-stump click can still be a punishable private peek without confirmation.
- The confirmed lobby uses the full existing main grid width, giving desktop meshes usable size without changing lobby workflows. Deck/local stump proportions are tuned within approved cosmetic latitude. Targets smaller than 24 CSSpx for mouse/pen or 44 CSSpx for touch are not enabled; narrow screens retain native controls. Label-covered points and graphics that have not caught up with the current authorized view cannot dispatch.
- `TableClick` handles click-only mesh presses, with no native trailing-click listener or queued commands. Eight-pixel movement, Escape, blur, competing contacts, every client publication, busy/phase gates, resize, graphics loss and unmount cancel held input. Scene updates stay deferred/on-demand; receipts never wait for rendering. The field exposes `aria-busy` while catching up with a new view.
- Mesh presses reserve a contact through `CardDrag.hold()`. Native sources and meshes therefore share cohort admission/suppression until all contacts end. This is gesture coordination only, not a second command path. Native hand gestures/keyboard activation retain their existing semantics; private tray buttons have distinct accessible names so original controls are not ambiguous.

## Verification

All mutating runners were serial against a newly created isolated PostgreSQL18 tmpfs container on a random localhost port, never an inherited/shared database.

| Gate | Executed result |
| --- | --- |
| TDD | Real deck click first failed with unchanged deck36; stump/hand cases failed before wiring. Lifecycle resize and mixed-source regressions were reproduced before their fixes |
| Normal `npm run check` | Formatting, lint, server/client types, 557 Node tests and both builds passed;9 DB suites skipped without the environment variable |
| Full browser suite | 108/108 passed in 17.8min on Chromium with real HTTPS/PostgreSQL; includes all prior flows and genuine2/4/8-seat UI-completed matches, rollback/reconnect/privacy and installed-bot handback |
| Dedicated PostgreSQL suite | 219 passed, 2 optional extended-capacity cases skipped; no failures |
| Independent review | One P1 mixed-source contact finding reproduced/fixed; bounded follow-up found no issues |

The seven new `tests/browser/table-click.spec.ts` cases cover real deck/wrong-turn draw with exact counts, real four-seat private peek, CDP touch/small-target fallback, projected legal opening/native Space play, projected out-of-turn play without optimistic movement, lifecycle cancellation and actual mixed mouse/touch source contacts in both directions. Late-state fixtures are explicitly projected engine scenarios, not persisted end-to-end reachability evidence. Existing layout/resource tests still cover2–8 seats and1280/768/360px; their exact own-face checks now use the same authorized card title because enabled controls add visible “Play” text.

Reproduce with the existing [browser verification commands](browser-client.md#verification) and a **confirmed disposable** DB. Focused input gate: `npx playwright test tests/browser/table-click.spec.ts tests/browser/drag.spec.ts`. The full browser run also executes all static-table/resource checks. No assertions, transport deadlines, delivery quotas or privacy guards were loosened.

## Red runs and fixes

- An immediate second click initially preceded the deferred updated scene. Input correctly failed closed; the field now exposes drawing readiness and tests wait for that observable state rather than relying on an arbitrary delay or retrying commands.
- Resizing the viewport without changing the max-width canvas did not fire its ResizeObserver. A held-press regression failed; window resize now cancels too, and canceled cohorts cannot restore hover/dispatch while still held.
- Review found canvas→native-hand takeover: an actual CDP secondary primary touch sent an unintended play. The initial regression setup first needed both surfaces scrolled into view; once that precondition was fixed, it reproduced the unexpected command. Shared `CardDrag.hold()` admission fixed it; both directions now produce zero commands, followed by one fresh Space play. Public `CardDrag` unit coverage also checks reservation, trailing-click suppression and fresh admission.

## Remaining limits

Art remains provisional. Human visual/assistive-technology/native-device and other-engine acceptance is unverified. Chromium CDP touch is not physical touch certification. Vite still warns about the approximately 932KB minified /254KB gzip client chunk; no speculative chunking/optimization was added. Full matches verify the preserved HTML multiplayer game, not an all-raycast match or completed Three.js presentation. The next bounded increment is 11.4 raycast drag equivalence and the approved cosmetic pointer preview, with existing cancellation/command semantics preserved; stop before starting it.
