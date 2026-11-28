# Table presentation — Stage 11

**Owner:** Stage11 visual and interaction specification. **Status:** increment 11.1 draft for user review; no presentation code or final assets exist. This is the authoritative home for presentation decisions, not approval of every proposal below. Only §1 and inherited contracts are approved; §§2–9 are proposed design choices pending §10 approval.

[Stage11](stages/stage-11.md) owns stage scope and exit criteria; [completion gates](stages/completion-gates.md) own cross-stage obligations. [Browser client](browser-client.md) owns existing input, disclosure and reset behavior; [D002](open-decisions.md#d002--transient-disclosure-presentation) owns transient disclosure policy. Those contracts take precedence; this document does not redefine rules, protocol or architecture.

## 1. Approved direction and boundaries

The user approved an atmospheric wooden tabletop: warm natural wood, cozy restrained lighting, classic highly readable playing cards, subtle depth and soft shadows, minimal clutter, a fixed shallow-overhead camera and a polished tabletop-game atmosphere. Readability and interaction quality take precedence over effects.

Direct Three.js is approved as the **future** rendering dependency, not installed by 11.1. No physics, orbit camera, elaborate environment, custom rendering framework, complex animation engine or speculative abstraction is authorized. This increment produces documentation only; 11.2 requires separate authorization.

Presentation consumes authorized client state/observations and reuses client command interfaces. It cannot change rules, reveal secrets, infer private history or become timer/turn authority. Revision1.4 results/minigame work remains outside Stage11. Existing browser workflows and privacy rights, including after a player exits or the match finishes, remain unchanged.

## 2. Proposed visual system

**Principle:** the cards and people's actions are the focal point; the wood provides atmosphere, not decoration over information. No room, chairs, avatars, particles, decorative HUD gauges, bloom or camera shake.

| Role | Proposed treatment |
| --- | --- |
| Table | Honey-brown oiled oak `#96623D`, subdued grain; darker rounded rim `#583A29` |
| Surround | Quiet dark brown `#29221D`; no modeled environment |
| Card stock | Warm off-white `#FFFCF3`, nearly matte; narrow neutral edge |
| Black / red suits | `#191919` / deep red `#A12832`; suit shapes and ranks always distinguish them |
| Shared back | Muted navy `#243B53`, off-white symmetric linework and border |
| Interaction | Restrained amber `#E9BE70` outline, paired with shape/text; never a legality color |
| Labels | High-contrast HTML text on opaque dark/light surfaces, not directly over grain |

Colors are starting tokens, not measured contrast claims. Verify normal text at 4.5:1, large text and meaningful control boundaries at 3:1 in their rendered context. Keep card faces neutrally lit so warm lighting does not muddy suits. No suit-dependent gloss or back variation.

Use one broad warm key light from upper left with soft contact shadows and gentle neutral fill. Prefer a simple shared shadow treatment over expensive lighting. No animated lighting or reflective varnish. Shadows never obscure indices or imply another hidden card.

Use a system sans-serif stack for UI labels; familiar, sturdy card-index lettering and conventional suit pips for faces. Maintain current English UI terminology; typography is not a localization change. Avoid ornamental titles around the play area.

## 3. Proposed geometry, camera and cards

Use card width **W** as the layout unit; a card is **1W × 1.4W**, corner radius approximately 0.06W and only enough thickness to separate layers. Table diameter starts at 18W with a narrow 0.4W rim. These are layout proportions, not physical simulation parameters.

Use an orthographic camera tilted about 18° from the tabletop normal (72° above the plane), looking toward the center. Lock orientation with the local seat nearest the viewer. Fit the entire table and labels on resize; do not rotate, pan or zoom in response to turn changes. The circular table naturally projects as a shallow ellipse. No perspective-driven shrinking of distant labels: labels remain upright HTML.

Cards use clear opposing corner rank/suit indices, conventional numbered pips and restrained traditional court illustrations. Provide all 36 faces (6–10, J/Q/K/A in four suits). Face artwork must remain readable without hover or animation. Use a common face-independent edge and identical opaque back for deck, closed stumps, opponent hands and discard. Do not create hidden face meshes/textures for unknown cards, even rotated away from the camera.

Own hand cards remain viewer-facing; public table faces remain upright to the viewer. Opponent hand backs and stump pairs orient toward their seat. At normal desktop size aim for own cards around 72×101 CSSpx; never shrink them solely to fit a large hand. Screen-space hand sizing takes priority over strict world-scale consistency.

## 4. Proposed seat and zone layout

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

| Zone | Placement and behavior |
| --- | --- |
| Deck | Left of center, aboutx=-4W; face down, exact public count and a separate HTML Draw card alternative |
| Public table | Center, allocated about 5W wide; bottom→top staggered stack, readable top face and bottom marker |
| Discard | Right of center, aboutx=+4W; closed pile plus public count, no browsing or remembered-face display |
| Stumps | Two separated backs per seat inward of its hand area; local backs have distinct reachable targets |
| Own hand | Dedicated viewer-facing tray below the circular play field; separate from stump/deck hit areas |
| Notices | HTML beside/below the table: actual draw actor, public reveal, private peek and command feedback retain their existing lifetimes |
| Procedures/chat | HTML alongside the field on wide screens, in normal document flow below it on smaller screens |

Keep the existing ordered HTML public-table list available so every current card and its bottom→top position is readable without unstacking the pile. Bottom pickup uses one explicit Take bottom card control, not a choice among public cards. Keep it reachable even with an empty table wherever the current browser contract permits attempts. Deck and discard cannot be mistaken for each other: labels, spacing and a plain discard marker distinguish them.

### Status and turn indicators

Use compact text for projected active/won/result status, connected/absent and human/bot controller. Never infer replacement readiness or add an absence countdown. Finished seats retain position and labels; their appearance does not change private visibility.

For ordinary play only, outline the projected current-turn seat and show “Turn”; between rounds show the projected leader as “Next lead”. These are descriptive, not enabled-card hints. Suppress a live “act now” treatment during suspension/procedures, while retaining readable round context. During dealing, show only the existing private initial-recipient notice and last actual draw feedback—no next-recipient arrow, rotating turn light or permanent trump badge.

### Large hands and overlap

Preserve current server-projected hand order; no automatic legality sorting, grouping or auto-selection. Use a shallow fan only while each exposed index/hit region stays readable and independently selectable. Pointer hit-testing chooses the visually frontmost exposed card; it must not target a covered card behind it.

When that fails, switch the local tray to a horizontal, non-overlapping scroll row with previous/next scroll buttons. Keep all cards reachable, including a possible 36-card hand, without reducing face size. No pagination that hides card count or requires remembering a selected card. The HTML alternative lists every card with its existing Play action. The public stack uses its ordered HTML list for inspection rather than opening a historical card gallery.

## 5. Proposed input presentation

Input semantics remain owned by [browser click play](browser-client.md#click-based-play-bottom-pickup-and-own-stump--97) and [drag equivalence](browser-client.md#deckhand-drag-equivalence--98). The following describes their visual adaptation, not new commands.

| Input | Proposed presentation |
| --- | --- |
| Deck click/tap | Attempt existing draw; deck never promises a hand destination rather than a stump |
| Own hand click/tap | Attempt existing play immediately; no select-then-confirm mode |
| Own stump click/tap | One deliberate existing open-stump attempt; no confirmation, eligibility badge, hover peek or long-press preview |
| Bottom pickup | Explicit labeled HTML button; no table-card selector |
| Hover | Thin outline and optional small lift of an available input source; never an auto-action, face reveal or legality hint |
| Drag | Intent/destination outline and status text only; no card relocation while held. Valid release attempts existing draw/play |
| Touch | Same single-tap semantics, no hover dependency; provide comfortably separated targets and click alternatives to drag |
| Keyboard | Native HTML controls provide Tab, Enter/Space; Escape cancels drag. No second canvas keyboard command system |

Preserve the existing 8 CSSpx drag threshold, post-drag pointer-click suppression, competing-contact cancellation and singleflight behavior. HTML/canvas inputs must not both dispatch for one physical action. A new accepted acknowledgment must not make a trailing pointer click eligible again. Opponent hands/stumps, discard and status labels have no gameplay hit targets.

Target interactive areas of at least 44×44 CSSpx where practical; never rely on sub-24px exposed fan slivers. Use the non-overlapping hand row/HTML alternatives when the scene cannot provide safe targets. Scroll outside gesture sources normally. A narrowly scoped drag source may capture the gesture as today; do not disable touch scrolling/zoom for the whole page or table overview. Keep the existing temporary destination strip for narrow/long pages.

## 6. Proposed animation and interruption policy

Motion explains **already committed** changes; it does not preview authoritative outcomes. Use short, restrained ease-out movement, no bounce/physics, camera motion or input locks tied to animation completion. Proposed durations: draw/play/pickup/transfer 180–240ms, discard 160–200ms, rejected-attempt settling 100–140ms. These are cosmetic, never gameplay deadlines.

| Change | Proposed visual treatment and privacy boundary |
| --- | --- |
| Dealing | Back travels toward actual observed actor's stump/hand zone after commit; owner hand face comes only from authorized current state. Wrong-turn feedback may show a brief back-return cue, never a face or invented reinsertion position |
| Play | Fresh public played-card observation animates to the table; handle a card that immediately leaves in the same atomic action |
| Rejected play | Small settle/return cue at its original own-hand slot; hand ownership was never changed. Accepted violation and technical rejection keep distinct text; uncertainty shows no invented return/success |
| Bottom pickup | Fresh manual/automatic observation moves the public card toward recipient; destination hand is face-down to other viewers |
| Stump opening | Only a committed legal open changes location. Other viewers see a back; private peek stays a notice and never flips/moves the stump |
| Discard | Animate authorized public stack departure when a contiguous public state transition and fresh play/pickup feedback establish it; do not invent a discarded-card event or animate resync count differences |
| Penalty | Only fresh completed transfers animate; face visible only to authorized donor/recipient. No movement from reservations and no speculative per-donor animation for uninvolved seats |

Use current authorized state for final placement and fresh observations for short explanatory overlays. A transient face must not remain visible after its corresponding feedback/disclosure is cleared. No count-difference inference for hidden draws/transfers. On missing/ambiguous movement detail, update the baseline without inventing a path or face. No new projection field is approved to improve animation fidelity.

**Interruption order:** cancel held input before every client publication as today; process current authorized state without waiting for visual work. Ordinary action→state delivery may finish its matching explanatory overlay once, but repeated publications must not restart it. A newer action supersedes unfinished overlays rather than building a replay queue. Same-head controls must not be ignored by a version filter.

Rollback, resync, epoch/game/branch replacement, assigned-null state, disconnect/uncertainty, suspension or unmount immediately cancel overlays/callbacks and discard transient visual references. Hide expired/suspended reveal or cleared peek immediately even mid-animation. Rebuild from the latest authorized baseline; state-only reconnect does not replay movement. Hidden tabs stop visual work; return renders current state, not missed animation. Resize cancels drag and snaps geometry to current positions without issuing commands.

Disclosures continue to use [D002](open-decisions.md#d002--transient-disclosure-presentation) and existing browser clocks/lifetimes, not the animation timeline. Retained chat and approved immutable retry references are not erased merely because the renderer resets.

## 7. Proposed viewport, accessibility and fallback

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

Keep native labeled forms/buttons and visible focus; the canvas is not the only route to information or action. Provide the same authorized current-state summary and gameplay alternatives in HTML without duplicate screen-reader announcements from decorative meshes. Do not hide focusable controls behind aria-hidden or canvas overlays. Focus follows ordinary HTML order and existing native modal behavior; renderer updates do not steal it. Show paused, unavailable and uncertain states as text, not merely dimming/color.

Respect prefers-reduced-motion: no travel/lift/fan transitions; snap to committed state with equivalent text feedback and unchanged disclosure deadlines. Default effects must not flash or loop while idle. No new sound/haptics requirement.

If WebGL initialization fails, context is lost or rendering is unavailable, cancel canvas input/effects and retain a usable HTML game. Offer explicit renderer recovery without reconnecting sockets or replaying actions; recovery reconstructs only current authorized data. No new persisted preference or recovery service is proposed.

## 8. Proposed assets and technical implementation limits

- Prefer an original small wood texture and original/procedural shared back pattern. Reuse geometry/materials and a compact face atlas; do not load an elaborate room or asset pack. Card edges, indices and backs must remain crisp at supported display densities.
- Source court/pip artwork from original work or a verified license allowing distribution/modification. Prefer CC0; do not assume “free download” permits shipping. No copied commercial deck branding or unverified generated artwork.
- Before final assets, record source URL/author, license/version, modification and required attribution for every shipped texture/illustration/font in an asset manifest with accompanying license files. Original assets also record authorship and grant. No asset is selected or created by this draft.
- Prefer local bundled assets and system UI fonts: no third-party runtime asset requests or credential-bearing fetches. Failed assets fall back to readable flat cards/backs and labels, not invisible controls.
- Stay at the existing seams: validated GameSnapshot/fresh observations from game-stream.ts and GameConnection state; existing drawCard(), playCard(), takeBottom(), openStump() and CardDrag semantics. No runtime imports of engine, server, history or persistence into the renderer.
- No additional socket, protocol/schema change, hidden-card knowledge cache, new request queue or command retries. Cosmetic callback completion cannot publish game state, reveal a face or send a command. Receipt handling remains independent of React/GPU work.
- Dispose textures/materials/geometries, cancel rendering work and release listeners/capture on teardown. Render on demand for state/input/resize and only while a bounded animation runs; no idle scene loop, rotating lights or breathing indicators. Resource/pixel-density tuning must follow measured evidence, not a new optimization framework.

## 9. Presentation acceptance evidence (not yet executed)

This adds presentation-specific checks to, rather than repeats, [Stage11 exit criteria](stages/stage-11.md) and [shared gates](stages/completion-gates.md):

- Review seat geometry for every count 2–8; inspect 2/4/8 at desktop and 360px portrait. Verify stable local orientation, readable counts/indices, bottom/top order and collision-free actual input targets, including a 36-card own hand.
- Inspect rendered surfaces as well as wire data: no private face on an opponent/back/discard surface; no hover peek, reveal overrun, permanent trump or dealing-turn hint. Test actor-only peeks and donor/recipient-only transfers before/after reset.
- Assert exact command counts through canvas click/drag and HTML alternatives, with touch, competing pointers, canceled drops and post-ack trailing clicks. Preserve intended punishable attempts and technical rejection/uncertainty distinctions.
- Interrupt each motion with rollback/resync/pause/disconnect/new epoch; verify no stale callbacks, returned private faces, replayed motion or commands. Verify immediate receipts during animation and fresh action/state delivery without duplicate effects.
- Check keyboard/focus, reduced motion, page zoom, source-scoped touch behavior, WebGL failure/context loss, asset failure, repeated mount/unmount, resize and idle rendering. Record actual resource/render evidence; no unmeasured FPS/heap guarantee.
- Extend existing dealing/play/drag/penalty/rollback/browser acceptance tests; retain the distinction between deterministic wire fixtures and real HTTPS/PostgreSQL UI-completed matches. Run full relevant gates at stage exit. DB checks require a confirmed disposable DB and serial mutating runners.
- Obtain human visual/interaction review of 2/4/8 layouts. Chromium/CDP automation alone is not native-device, assistive-technology or other-engine certification; report unavailable checks explicitly.

## 10. Unresolved design decisions requiring user approval

All recommendations in §§2–9 remain draft, including the following decision groups. Approval must name exceptions rather than treating numerical examples as already agreed requirements.

| ID | Decision | Recommended choice |
| --- | --- | --- |
| P1 | Exact materials, palette, typography and card artwork direction | Matte oak, navy symmetric backs, classic two-color indices/pips/courts; system UI font; no branding or environment |
| P2 | Camera/proportions, seat examples and zone arrangement | Orthographic 18° tilt from normal, 18W table, clockwise equal-angle seats, deck left/discard right, local tray below |
| P3 | Compact and large-hand interaction | Small fan only with safe exposed targets; otherwise non-overlapping scroll row. Below 600px use overview plus full-size HTML actions; no camera pan/zoom |
| P4 | Status, hover and hit treatment | Text plus quiet outlines; projected ordinary turn/leader only, no dealing-next indicator or legality colors; 44px target goal |
| P5 | Motion treatment, including rejection and partial observations | Short post-commit overlays and in-place rejected-return cue; no moving drag card, replay queue or invented hidden transfer; reduced motion snaps |
| P6 | Assets and fallback presentation | Original/procedural wood/back, licensed classic faces with manifest; full HTML fallback and explicit renderer-only recovery |

Any approved exceptions must preserve §1 and the linked contracts; a rule/API/privacy change requires its own decision, not a visual approval. After review, record approved choices here and update the checkpoint. **Stop before dependencies, final assets or 11.2 implementation until separately authorized.**
