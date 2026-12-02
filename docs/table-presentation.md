# Table presentation — Stage 11

**Owner:** Stage11 visual and interaction specification. **Status:** increment 11.1 complete; the user approved this specification and P1–P6 with the adjustments recorded below. Increments 11.2–11.10 implement the static foundation, bounded click/drag input, cosmetic pointer previews, committed dealing/play/bottom-pickup/legal-stump-opening/penalty-transfer/discard motion and local rejected-play settling; [11.10 acceptance](stage-11-10-acceptance.md) owns current shipped scope/evidence, qualifications and earlier checks. Required visual-baseline/manual stage-exit acceptance remains pending. Under the approved MVP amendment, final-asset replacement and optional perfection are not mandatory if existing assets achieve acceptable readable/coherent/natural-wood/immersive presentation.

[Stage11](stages/stage-11.md) owns stage scope and exit criteria; [completion gates](stages/completion-gates.md) own cross-stage obligations. [Browser client](browser-client.md) owns existing input, disclosure and reset behavior; [D002](open-decisions.md#d002--transient-disclosure-presentation) owns transient disclosure policy. Those contracts retain their gameplay, privacy, input and reset guarantees; this document does not redefine rules, protocol or architecture. The approved cosmetic drag preview in §5 replaces the stationary drag presentation, not the existing gesture/command semantics. The browser contract describes the currently shipped client; this specification owns the approved presentation target, including optional final-asset work and required visual-baseline/stage-exit acceptance.

## Approved scene-first implementation direction; visual acceptance pending

The user approved the [scene-first compositions and minimal scope](design/game-shell-mockups/README.md) **as layout studies, not final graphical-quality or pixel-perfect targets**, and authorized bounded implementation using provisional assets. The match must feel like an immersive fullscreen 3D tabletop game: a physical scene-presented local hand, minimal game HUD, on-demand panels and stable camera composition. Keep native HTML keyboard/accessibility/fallback routes without duplicating the entire visible gameplay UI. A stronger camera angle, natural-looking richer wood, dimensional rim/card thickness, contact shadows/lighting and cohesive player/HUD treatment require evaluation/refinement while preserving readability. Adaptive hand fanning remains preferred, with continuous scrolling when needed.

The shell remains **partially verified WIP**, not accepted for release. The user subsequently approved the MVP order and bounded shell triage; this is not automatic permission to execute every remaining slice. Bounded R1 feedback/modal and R2 physical-hand/input/motion corrections have focused verification and independent review; the inherited shell as a whole has not passed its full review/acceptance. The current35° camera, lit procedural wood, rim/bevel and contact-shadow treatment are provisional implementation experiments, **not accepted final visual quality**. [Stage11 remaining packets](stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [HANDOFF](../HANDOFF.md) own the safe continuation; [WIP evidence](evidence/stage-11-shell-wip/README.md) qualifies executed/failed checks and missing retained screenshots. Final assets remain unintegrated; no human visual acceptance or Stage11 exit is claimed. [MVP triage](evidence/stage-11-shell-wip/mvp-triage/README.md) retains the original readability/pre-game/wood observations. The [VF07 correction](evidence/stage-11-shell-wip/public-readability/README.md) enlarges public faces and aligns the stack label; human confirmation remains pending. The [room-shell correction](evidence/stage-11-shell-wip/room-shell/README.md) now keeps entry/room controls in a coherent viewport workspace with on-demand inactive tools and retained drafts; human usability confirmation remains open. Repetitive wood and overall visual-baseline acceptance remain pending. Stable gameplay, natural-looking wood, coherent styling and immersive presentation remain required; exact proof matching and optional effects may wait for real player feedback.

The earlier §4 own-hand/notices/procedure placement and §7 page-column/mobile-document-flow target, plus the [first shell proposal](design/active-match-shell-proposal.md)'s separate visible HTML dock and panel-driven refit, are **not the revised graphical target**. Preserve the full seat ring, local orientation, every existing control and all privacy/D002/input/reset/resource/HTML-fallback guarantees. No backend/protocol/persistence, rendering-framework or animation-system redesign is authorized. Actual running-browser screenshots and human review remain required before visual acceptance. Variant A remains selected but unaccepted/unintegrated.

## 1. Approved direction and boundaries

The user approved an atmospheric wooden tabletop: warm natural wood, cozy restrained lighting, classic highly readable playing cards, subtle depth and soft shadows, minimal clutter, a fixed shallow-overhead camera and a polished tabletop-game atmosphere. Readability and interaction quality take precedence over effects. Prioritize a playable, attractive MVP over perfect visual realism; avoid unnecessary optimization.

Direct Three.js was approved by 11.1 and installed for the separately authorized 11.2 static slice. No physics, orbit camera, elaborate environment, custom rendering framework, complex animation engine or speculative abstraction is authorized. The approved design below remains the target; implemented scope is tracked separately from approval.

Exact colors, proportions, lighting intensity, card spacing, breakpoints and animation durations below are **initial design parameters**, not immutable contracts. Reasonable cosmetic tuning during implementation and browser inspection needs no separate approval while preserving the approved direction, readability, safe interaction and all existing guarantees. The original fixed orthographic camera started at 18° from the tabletop normal with an initial15–30° tuning range. The later user approval explicitly requests evaluation of a more pronounced angle; the WIP currently uses35°, not an accepted final value. Keep stable composition and readability; this latitude does not authorize gameplay, privacy, authorization, replay, accessibility, reset or command-interface changes.

Presentation consumes authorized client state/observations and reuses client command interfaces. It cannot change rules, reveal secrets, infer private history or become timer/turn authority. Revision1.4 results/minigame work remains outside Stage11. Existing browser workflows and privacy rights, including after a player exits or the match finishes, remain unchanged.

## 2. Visual system

**Principle:** the cards and people's actions are the focal point; the wood provides atmosphere, not decoration over information. No room, chairs, avatars, particles, decorative HUD gauges, bloom or camera shake.

| Role              | Initial treatment                                                                  |
| ----------------- | ---------------------------------------------------------------------------------- |
| Table             | Honey-brown oiled oak `#96623D`, subdued grain; darker rounded rim `#583A29`       |
| Surround          | Quiet dark brown `#29221D`; no modeled environment                                 |
| Card stock        | Warm off-white `#FFFCF3`, nearly matte; narrow neutral edge                        |
| Black / red suits | `#191919` / deep red `#A12832`; suit shapes and ranks always distinguish them      |
| Shared back       | Muted navy `#243B53`, off-white symmetric linework and border                      |
| Interaction       | Restrained amber `#E9BE70` outline, paired with shape/text; never a legality color |
| Labels            | High-contrast HTML text on opaque dark/light surfaces, not directly over grain     |

Colors are starting tokens, not measured contrast claims. Verify normal text at 4.5:1, large text and meaningful control boundaries at 3:1 in their rendered context. Keep card faces neutrally lit so warm lighting does not muddy suits. No suit-dependent gloss or back variation.

Use one broad warm key light from upper left with soft contact shadows and gentle neutral fill. Prefer a simple shared shadow treatment over expensive lighting. No animated lighting or reflective varnish. Shadows never obscure indices or imply another hidden card.

Use a system sans-serif stack for UI labels; familiar, sturdy card-index lettering and conventional suit pips for faces. Maintain current English UI terminology; typography is not a localization change. Avoid ornamental titles around the play area.

## 3. Geometry, camera and cards

Use card width **W** as the layout unit; a card is **1W × 1.4W**, corner radius approximately 0.06W and only enough thickness to separate layers. Table diameter starts at 18W with a narrow 0.4W rim. These are layout proportions, not physical simulation parameters.

Use the existing fixed orthographic camera looking toward the center. The original18°/initial15–30° guidance is amended by the approved stronger-angle evaluation above; current35° WIP requires readability/composition review and is not a frozen target. Lock orientation with the local seat nearest the viewer. Fit the entire table and labels on resize; do not rotate, pan or zoom in response to turn changes. The circular table naturally projects as a shallow ellipse. No perspective-driven shrinking of distant labels: labels remain upright HTML.

Cards use clear opposing corner rank/suit indices, conventional numbered pips and restrained traditional court illustrations. Provide all 36 faces (6–10, J/Q/K/A in four suits). Face artwork must remain readable without hover or animation. Use a common face-independent edge and identical opaque back for deck, closed stumps, opponent hands and discard. Do not create hidden face meshes/textures for unknown cards, even rotated away from the camera.

Own hand cards remain viewer-facing; public table faces remain upright to the viewer. Opponent hand backs and stump pairs orient toward their seat. At normal desktop size aim for own cards around 72×101 CSSpx; never shrink them solely to fit a large hand. Screen-space hand sizing takes priority over strict world-scale consistency. Public meshes now share the local hand's72–84 CSSpx width range, retaining tabletop tilt rather than shrinking with the overview. Their bottom→top fan is bounded between pile zones; a small far-side offset clears local stump targets. The decorative table label follows the projected public bounds just above the faces. Play/pickup/discard geometry and the existing drop anchor use that same placement; no camera or deck/stump target change. [VF07 evidence](evidence/stage-11-shell-wip/public-readability/README.md) records pixel/label checks at2/4/8 seats and1280/360/320px, motion regressions and human-acceptance limits.

## 4. Seat and zone layout

Preserve the server's clockwise roster and stable seat labels, including exited/absent seats; never close gaps when someone wins. Rotate the presentation around the confirmed local seat, not around the owner or current actor. Labels use existing seat numbers plus “you”; do not invent names or avatars.

For every supported count **n=2…8**, local seat is offset 0 at six o'clock; clockwise successor k has top-view coordinates `x=-r sin(2πk/n), y=-r cos(2πk/n)` with y toward the top of the screen. Start the seat label ring at r=8.2W, opponent hand backs at 7.3W and stumps at 5.8W. Adjust spacing for collision-free labels without changing clockwise order. These coordinates describe layout only, not game data.

Concrete examples below use **relative** labels L,+1,…, not displayed seat numbers:

```text
2 seats                 4 seats                 8 seats
       +1                      +2                      +4
                                                +3            +5
   deck table discard    +1  deck table  +3    +2  deck table     +6
                               discard          +1   discard  +7
        L                       L                       L
   own-hand tray           own-hand tray           own-hand tray
```

Thus 2 seats are opposite; 4 seats are bottom/left/top/right; 8 seats add the four diagonals. Counts 3/5/6/7 use the same equal-angle rule, not a truncated 8-seat arrangement. Each seat has status/count text, an opponent hand-back cluster or local hand destination, and two separate stump slots. Render only the current projected stump count. Opponent hand clusters show min(hand count, 3) decorative backs plus the exact public count; cluster size does not encode additional knowledge. Empty zones show a label/count, not a phantom card or active card target.

| Zone            | Placement and behavior                                                                                                           |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| Deck            | Left of center, about x=-4W; face down, exact public count and a separate HTML Draw card alternative                             |
| Public table    | Center, allocated about 5W wide; bottom→top staggered stack, readable top face and bottom marker                                 |
| Discard         | Right of center, about x=+4W; closed pile plus public count, no browsing or remembered-face display                              |
| Stumps          | Two separated backs per seat inward of its hand area; local backs have distinct reachable targets                                |
| Own hand        | Dedicated viewer-facing tray below the circular play field; separate from stump/deck hit areas                                   |
| Notices         | HTML beside/below the table: actual draw actor, public reveal, private peek and command feedback retain their existing lifetimes |
| Procedures/chat | HTML alongside the field on wide screens, in normal document flow below it on smaller screens                                    |

Keep the existing ordered HTML public-table list available so every current card and its bottom→top position is readable without unstacking the pile. Bottom pickup uses one explicit Take bottom card control, not a choice among public cards. Keep it reachable even with an empty table wherever the current browser contract permits attempts. Deck and discard cannot be mistaken for each other: labels, spacing and a plain discard marker distinguish them.

### Status and turn indicators

Use compact text for projected active/won/result status, connected/absent and human/bot controller. Never infer replacement readiness or add an absence countdown. Finished seats retain position and labels; their appearance does not change private visibility.

For ordinary play only, outline the projected current-turn seat and show “Turn”; between rounds show the projected leader as “Next lead”. These are descriptive, not enabled-card hints. Suppress a live “act now” treatment during suspension/procedures, while retaining readable round context. During dealing, show only the existing private initial-recipient notice and last actual draw feedback—no next-recipient arrow, rotating turn light or permanent trump badge.

### Large hands and overlap

Preserve current server-projected hand order; no automatic legality sorting, grouping or auto-selection. Prefer an adaptive overlapping fan while each exposed index/hit region stays readable and independently selectable. Pointer hit-testing chooses the visually frontmost exposed card; it must not target a covered card behind it.

Use a horizontal, non-overlapping scroll row with previous/next scroll buttons as the fallback for large hands and narrow viewports when safe fan readability or hit targets cannot be maintained. Keep all cards reachable, including a possible 36-card hand, without reducing face size. No pagination that hides card count or requires remembering a selected card. The HTML alternative lists every card with its existing Play action. The unpublished shell's R2a correction initializes the camera matrix before first hand unprojection and separates fan face depth in native stacking order. Projected hand input waits for the current painted baseline/size; paint-only blocking retains keyboard focus with guarded `aria-disabled`, not a second keyboard engine. [R2a evidence](evidence/stage-11-shell-wip/r2a/README.md) qualifies exact-target/36-card/focus checks. [R2b evidence](evidence/stage-11-shell-wip/r2b/README.md) verifies same-count face/order/texture lifetime, physical-card motion endpoints and the foreground-depth correction that keeps the hand ahead of the tilted tabletop without changing its screen coordinates. R2's earlier58-case batch retains its eight-seat bootstrap failure qualification; the later [readiness gate](evidence/stage-11-shell-wip/wait-boundary/README.md) passed64 combined cases. Neither establishes full-shell or graphical-quality acceptance. The public stack uses its ordered HTML list for inspection rather than opening a historical card gallery. The [compact keyboard correction](evidence/stage-11-shell-wip/keyboard-compact/README.md) verifies sequential Tab/Shift+Tab access to all36 full-size cards at360×800 and800×360. The native hand overlay clips without scrolling so scene offsets remain the sole scroll owner; short compact viewports reserve less HUD height. [Reduced-height/reflow evidence](evidence/stage-11-shell-wip/reduced-height/README.md) extends sequential HUD/hand access to360×320 and320×640 using a64–96px dynamic HUD cap and native focus scroll padding; entire-table composition/seat-label occlusion at very short heights remains a separate acceptance limit, not proof of final readability. These are automated Chromium/projector-fixture checks, not human/native-device acceptance. Physical-device verification and private-LAN HTTPS are deferred under the [Stage11 amendment](stages/stage-11.md#approved-verification-scope-amendment--physical-devices-deferred); responsive/emulated-touch/accessibility work remains in scope.

## 5. Input presentation

Input semantics remain owned by [browser click play](browser-client.md#click-based-play-bottom-pickup-and-own-stump--97) and [drag equivalence](browser-client.md#deckhand-drag-equivalence--98). The following describes their visual adaptation, not new commands.

| Input               | Approved presentation                                                                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deck click/tap      | Attempt existing draw; deck never promises a hand destination rather than a stump                                                                                                                    |
| Own hand click/tap  | Attempt existing play immediately; no select-then-confirm mode                                                                                                                                       |
| Own stump click/tap | One deliberate existing open-stump attempt; no confirmation, eligibility badge, hover peek or long-press preview                                                                                     |
| Bottom pickup       | Explicit labeled HTML button; no table-card selector                                                                                                                                                 |
| Hover               | Thin outline and optional small lift of an available input source; never an auto-action, face reveal or legality hint                                                                                |
| Drag                | Lift a cosmetic card preview when the drag threshold is crossed; preview follows the pointer and highlights the destination. Valid release attempts existing draw/play through the same command path |
| Touch               | Same single-tap semantics, no hover dependency; provide comfortably separated targets and click alternatives to drag                                                                                 |
| Keyboard            | Native HTML controls provide Tab, Enter/Space; Escape cancels drag. No second canvas keyboard command system                                                                                         |

The drag preview is non-authoritative: the source remains in its authorized zone and no ownership changes while held. Show only an already authorized own-hand face, or the common back for a deck draw; never fetch/reconstruct a hidden face or promise the draw's destination. The preview cannot intercept input, authorize actions or dispatch commands. On cancellation/invalid drop, return or remove it cosmetically without a command. On valid release, remove the preview; pending/uncertain feedback must not imply committed movement. Existing publication/reset boundaries cancel stale previews immediately, without a return animation or late callback; a fresh press is required to start another gesture.

Preserve the existing 8 CSSpx drag threshold, post-drag pointer-click suppression, competing-contact cancellation and singleflight behavior. HTML/canvas inputs must not both dispatch for one physical action. A new accepted acknowledgment must not make a trailing pointer click eligible again. Opponent hands/stumps, discard and status labels have no gameplay hit targets.

Target interactive areas of at least 44×44 CSSpx where practical; never rely on sub-24px exposed fan slivers. Use the non-overlapping hand row/HTML alternatives when the scene cannot provide safe targets. Scroll outside gesture sources normally. A narrowly scoped drag source may capture the gesture as today; do not disable touch scrolling/zoom for the whole page or table overview. Keep the existing temporary destination strip for narrow/long pages.

Scene hand/stump HTML hit surfaces remain transparent when natively disabled unless `:focus-visible` requires the accessible keyboard surface. Generic disabled-button dimming must not paint grey masks/labels over authorized scene cards during pending actions. This is presentation only: native disablement, guarded paint fences, singleflight and visible HTML-control pending treatment remain unchanged. [VF02 evidence](evidence/stage-11-shell-wip/action-masks/README.md) records a reproduced mask cause and real UI-dealt visual regression; it does not certify every reported whole-screen flicker resolved.

## 6. Animation and interruption policy

Game-movement animation explains **already committed** changes; it does not preview authoritative outcomes. The cosmetic pointer-following drag preview (§5) depicts only input intent, never an authoritative move. Use short, restrained ease-out movement, no bounce/physics, camera motion or input locks tied to animation completion. Starting durations: draw/play/pickup/transfer 180–240ms, discard 160–200ms, rejected-attempt settling 100–140ms. These are cosmetic, never gameplay deadlines.

| Change        | Visual treatment and privacy boundary                                                                                                                                                                                                   |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Dealing       | Back travels toward actual observed actor's stump/hand zone after commit; owner hand face comes only from authorized current state. Wrong-turn feedback may show a brief back-return cue, never a face or invented reinsertion position |
| Play          | Fresh public played-card observation animates to the table; handle a card that immediately leaves in the same atomic action                                                                                                             |
| Rejected play | Small settle/return cue at its original own-hand slot; hand ownership was never changed. Accepted violation and technical rejection keep distinct text; uncertainty shows no invented return/success                                    |
| Bottom pickup | Fresh manual/automatic observation moves the public card toward recipient; destination hand is face-down to other viewers                                                                                                               |
| Stump opening | Only a committed legal open changes location. Other viewers see a back; private peek stays a notice and never flips/moves the stump                                                                                                     |
| Discard       | Animate authorized public stack departure when a contiguous public state transition and fresh play/pickup feedback establish it; do not invent a discarded-card event or animate resync count differences                               |
| Penalty       | Only fresh completed transfers animate; face visible only to authorized donor/recipient. No movement from reservations and no speculative per-donor animation for uninvolved seats                                                      |

Use current authorized state for final placement and fresh observations for short explanatory overlays. A transient face must not remain visible after its corresponding feedback/disclosure is cleared. No count-difference inference for hidden draws/transfers. On missing/ambiguous movement detail, update the baseline without inventing a path or face. No new projection field is approved to improve animation fidelity.

**Interruption order:** cancel held input and its cosmetic preview before every client publication as today; process current authorized state without waiting for visual work. Ordinary action→state delivery may finish its matching explanatory overlay once, but repeated publications must not restart it. A newer action supersedes unfinished overlays rather than building a replay queue. Same-head controls must not be ignored by a version filter.

Rollback, resync, epoch/game/branch replacement, assigned-null state, disconnect/uncertainty, suspension or unmount immediately cancel overlays/callbacks and discard transient visual references. Hide expired/suspended reveal or cleared peek immediately even mid-animation. Rebuild from the latest authorized baseline; state-only reconnect does not replay movement. Hidden tabs stop visual work; return renders current state, not missed animation. Resize cancels drag and snaps geometry to current positions without issuing commands.

Disclosures continue to use [D002](open-decisions.md#d002--transient-disclosure-presentation) and existing browser clocks/lifetimes, not the animation timeline. Retained chat and approved immutable retry references are not erased merely because the renderer resets.

## 7. Viewport, accessibility and fallback

**Wide desktop (starting breakpoint 1024 CSSpx):** primary table/own-hand column plus a roughly 300px HTML side column for procedures/chat. Fit width, allow document scrolling and keep card interactions out from under overlays. Keep agreements, connection, history, rollback and results reachable; this is not a lobby redesign.

**Compact desktop/tablet (600–1023 CSSpx):** table and hand tray above single-column HTML workflows. No automatic full-screen mode or camera controls. Breakpoints are starting recommendations; content collisions trigger the simpler arrangement sooner.

**Narrow portrait (starting below 600px, reviewed at 360×800):** preserve the complete circular overview with 2–8 labeled seats, but do not shrink gameplay targets to match the overview. Place full-size own cards in the scroll tray and visible HTML Draw card / Take bottom card / own-stump controls directly below. Opponent counts/status and the ordered current table remain available as HTML. Tiny overview objects are not interactive targets. Full circular-table raycast targets are enabled only where target-size/occlusion checks pass; the HTML controls and temporary drag destination strip remain available.

```text
[connection / pause / current round]
[circular table overview: all seats]
[ordered current table + action controls]
[own stumps] [own-hand scroll tray]
[current notices / procedures]
[chat / agreements / owner tools / results]
```

No document-level horizontal overflow; only the labeled hand row scrolls horizontally. Browser zoom/reflow must keep controls usable rather than force a full-table minimum width. No fixed tray covering procedures, dialogs or mobile safe areas.

Keep native labeled forms/buttons and visible focus; the canvas is not the only route to information or action. Provide the same authorized current-state summary and gameplay alternatives in HTML without duplicate screen-reader announcements from decorative meshes. Do not hide focusable controls behind aria-hidden or canvas overlays. Focus follows ordinary HTML order and existing native modal behavior; renderer updates do not steal it. The unpublished shell routes one current feedback/urgent-response surface into the active native modal, including owner rollback confirmation. Respond cancels that confirmation before opening Procedures; it never grants rollback consent, caches disclosures or changes their lifetime. Show paused, unavailable and uncertain states as text, not merely dimming/color.

Respect prefers-reduced-motion: no animated travel/lift/fan transitions; snap to committed state with equivalent text feedback and unchanged disclosure deadlines. The functional drag preview tracks the pointer directly without interpolated travel or lift/return animation; cancellation removes it immediately. Default effects must not flash or loop while idle. No new sound/haptics requirement.

If WebGL initialization fails, context is lost or rendering is unavailable, cancel canvas input/effects and retain a usable HTML game. Offer explicit renderer recovery without reconnecting sockets or replaying actions; recovery reconstructs only current authorized data. No new persisted preference or recovery service is authorized.

Active-shell error text uses the existing warm off-white label color rather than the light page's dark red, preserving normal-text contrast on dark panels. The room-shell continuation applies the existing warm palette to pre-game too, including warm off-white error text; explicit error messages/emphasis are unchanged. Native Lobby access/connection disclosures and the existing mounted panels keep secondary controls out of the default room without remounting drafts or hiding address-save recovery warnings. Narrow/enlarged-text checks use full control/scroll-container bounds, with native vertical scrolling rather than clipped content; see [room evidence](evidence/stage-11-shell-wip/room-shell/README.md). [Panel accessibility evidence](evidence/stage-11-shell-wip/panel-accessibility/README.md) checks opaque HTML error/quiet/link contrast and 200% root-text emulation with native keyboard scrolling, focus, close/return and retained drafts. It does not establish whole-screen geometry, native browser zoom, OS text scale, Forced Colors, AT or physical-device acceptance.

## 8. Assets and technical implementation limits

- Prefer an original small wood texture and original/procedural shared back pattern. Reuse geometry/materials and a compact face atlas; do not load an elaborate room or asset pack. Card edges, indices and backs must remain crisp at supported display densities.
- Source court/pip artwork from original work or a verified license allowing distribution/modification. Prefer CC0; do not assume “free download” permits shipping. No copied commercial deck branding or unverified generated artwork.
- Before final assets, record source URL/author, license/version, modification and required attribution for every shipped texture/illustration/font in an asset manifest with accompanying license files. Original assets also record authorship and grant. Approval of the sourcing policy does not select or create final assets.
- Prefer local bundled assets and system UI fonts: no third-party runtime asset requests or credential-bearing fetches. Failed assets fall back to readable flat cards/backs and labels, not invisible controls.
- Stay at the existing seams: validated GameSnapshot/fresh observations from game-stream.ts and GameConnection state; existing drawCard(), playCard(), takeBottom(), openStump() and CardDrag semantics. No runtime imports of engine, server, history or persistence into the renderer.
- No additional socket, protocol/schema change, hidden-card knowledge cache, new request queue or command retries. Cosmetic callback completion cannot publish game state, reveal a face or send a command. Receipt handling remains independent of React/GPU work.
- Dispose textures/materials/geometries, cancel rendering work and release listeners/capture on teardown. Render on demand for state/input/resize and only while a bounded animation runs; no idle scene loop, rotating lights or breathing indicators. Resource/pixel-density tuning must follow measured evidence, not a new optimization framework.

## 9. Presentation acceptance criteria

The [11.10 acceptance report](stage-11-10-acceptance.md) records executed discard/transfer/opening/pickup/play/rejection/input checks and remaining limits; it is not full Stage11 acceptance. The following adds presentation-specific checks to, rather than repeats, [Stage11 exit criteria](stages/stage-11.md) and [shared gates](stages/completion-gates.md):

- Review seat geometry for every count 2–8; inspect 2/4/8 at desktop and 360px portrait. Verify stable local orientation, readable counts/indices, bottom/top order and collision-free actual input targets, including a 36-card own hand.
- Inspect rendered surfaces as well as wire data: no private face on an opponent/back/discard surface; no hover peek, reveal overrun, permanent trump or dealing-turn hint. Test actor-only peeks and donor/recipient-only transfers before/after reset.
- Assert exact command counts through canvas click/drag and HTML alternatives, with touch, competing pointers, canceled drops and post-ack trailing clicks. Verify pointer-following previews show only authorized faces/backs, change no ownership, block no hit targets and disappear immediately at publication/reset boundaries. Preserve intended punishable attempts and technical rejection/uncertainty distinctions.
- Interrupt each motion with rollback/resync/pause/disconnect/new epoch; verify no stale callbacks, returned private faces, replayed motion or commands. Verify immediate receipts during animation and fresh action/state delivery without duplicate effects.
- Check keyboard/focus, reduced motion, page zoom, source-scoped touch behavior, WebGL failure/context loss, asset failure, repeated mount/unmount, resize and idle rendering. Record actual resource/render evidence; no unmeasured FPS/heap guarantee.
- Extend existing dealing/play/drag/penalty/rollback/browser acceptance tests; retain the distinction between deterministic wire fixtures and real HTTPS/PostgreSQL UI-completed matches. Run full relevant gates at stage exit. DB checks require a confirmed disposable DB and serial mutating runners.
- Obtain human visual/interaction review of 2/4/8 layouts. Chromium/CDP automation alone is not native-device, assistive-technology or other-engine certification; report unavailable checks explicitly.

## 10. Approved decisions and remaining authorization boundary

The user approved P1–P6 and this specification with the adjustments incorporated above. No design-approval question remains from 11.1; numerical examples are tunable starting parameters under §1, not frozen acceptance values.

| ID  | Decision                                    | Approved choice                                                                                                                                                                                                                                                                                                                                |
| --- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| P1  | Visual system                               | Warm oak, navy symmetric backs, classic readable faces, restrained lighting and minimal surroundings; system UI font. Cosmetic palette/light tuning permitted                                                                                                                                                                                  |
| P2  | Camera/proportions, seat examples and zones | Fixed orthographic shallow-overhead camera, initially 18° from normal, tunable approximately 15–30°; clockwise seats, deck left/discard right and local tray below. Proportions/spacing may be visually tuned                                                                                                                                  |
| P3  | Compact and large-hand interaction          | Prefer adaptive overlapping fan with safe readability/hit targets; non-overlapping scroll row fallback for large hands/narrow viewports. Compact overview with full-size HTML alternatives; tunable breakpoints                                                                                                                                |
| P4  | Status, hover and hit treatment             | Text plus quiet outlines; projected ordinary turn/leader only, no dealing-next indicator or legality colors; safe targets and unchanged accessibility                                                                                                                                                                                          |
| P5  | Motion and drag preview                     | Short post-commit movement; cosmetic lifted pointer-following preview with destination highlight, cancel/invalid-drop return or removal, immediate stale-preview cancellation. Existing CardDrag semantics and exact command counts remain unchanged; no replay queue or invented hidden transfer. Durations tunable; reduced motion preserved |
| P6  | Assets and fallback                         | Original/procedural wood/back, licensed classic faces with manifest; full HTML fallback and explicit renderer-only recovery                                                                                                                                                                                                                    |

**Recorded asset approval:** the user selected Variant A (W-A honey oak, B-A navy diamond back, F-A classic readable faces) from the [final-asset proposal](design/final-assets-proposal.md), then explicitly approved the bounded manifest/license + complete 36-face/back/wood proof increment. The original-art CC0-1.0 approach and proof/integrated human visual checkpoints apply. The [manifest](design/variant-a/ASSET-MANIFEST.md) records source/authorship/license before production; the [complete proof](design/variant-a/REVIEW.md) awaits human acceptance. This is not approval of runtime replacement/integration, final artwork quality or Stage11 exit, and does not change P1–P6. The subsequent scene-first direction and ordering are approved with the adjustments recorded above; the [mockup/scope](design/game-shell-mockups/README.md) is now approved for bounded implementation as a layout reference only. The current checkpoint is [bounded room-shell coherence correction](../HANDOFF.md), with running-game wood/coherence and outstanding human feedback next; reuse retained R1/R2/bootstrap evidence rather than restarting those investigations. Remaining critical regression gates and human visual-baseline review still apply. The art proof and its acceptance/integration gates remain intact.

Any tuning must preserve §1 and the linked guarantees; a rule/API/privacy change requires its own decision, not a cosmetic adjustment. **Increments 11.1–11.10 are complete within their separately authorized scope. Final-asset integration and stage-exit acceptance remain pending; obtain human proof acceptance and bounded integration approval before replacing runtime surfaces. Do not start integration, Stage11a or Stage12 automatically.**
