# Stage11 — scene-first active-match shell proposal

**Status: earlier text proposal, with layout details superseded. Scene-first direction, ordering and the adjusted visual compositions/minimal scope are now approved as layout studies; bounded implementation is authorized but paused as uncommitted/unreviewed WIP.** The user requires a physical scene-presented primary hand, minimal HUD, secondary native HTML alternatives without duplicate visible gameplay UI, and stable camera composition. The [visual mockups and revised minimal scope](game-shell-mockups/README.md) supersede this document's separate native-hand dock and panel-triggered resize recommendations (§§2–3,5–6); those earlier layout examples are not the implementation target. The capability inventory, lifecycle/privacy/accessibility obligations and shell-before-art order remain. Wooden tabletop, classic faces, navy backs and warm restrained lighting are unchanged. Stage11a/12, rules, protocol, transport and persistence are outside scope.

## 1. Product decision and boundaries

**Recommendation:** one viewport-filling **game shell**, with the table as its visual anchor and native HTML as compact game HUD, hand dock and on-demand panels. Default match use requires no page scrolling to reach the table or primary actions. This is not a larger canvas embedded between the old headings/forms.

Use the available browser viewport, not mandatory browser Fullscreen API mode. Do not auto-request fullscreen, hide browser navigation or intercept browser Escape. No new environment, camera controls, framework, dependency or persisted preference. Keep the fixed shallow-overhead local-player orientation and existing table zones; fit the table to the usable play rectangle instead of retaining a square canvas inside a page column.

### Room versus match

- **Room:** create/join/restore, room reference/share, seat/role, agreements/acceptance and first-start controls retain a room-management presentation. Remove those headings, explanatory paragraphs and the site footer from the default active-match frame, not from the product.
- **Match:** enter the shell on an authoritative assigned game/state, including dealing, ordinary rounds, between rounds and suspension. Exited/won players keep the same shell and their existing visibility rights. An assigned null state, rollback-before-creation, disconnect or uncertain outcome shows a recovery state **inside the shell**, with cleared unauthorized scene/card content and explicit reconnect/resync. Missing state is not proof of an unassigned room.
- **Results:** retain the shell with an HTML results panel and existing successor controls. Do not introduce revision1.4 outcomes/minigames or automatic next-match navigation.
- **Room button during a match:** opens room information/agreements as secondary UI; it does not disconnect, leave a seat or reset a client. Keep the shared `GameConnection`, chat retry identity and agreements lifecycle mounted across layout/panel changes. First-start/successor retry behavior and server admission stay unchanged.

## 2. Desktop active-match layout

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Room · Seat 2 (you)   Connection / pause   Round / target / turn        │
│                              Table details · Procedures · Chat · Menu │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│                    DOMINANT WOODEN TABLE                              │
│        stable seats, stumps, deck / public stack / discard             │
│                                               ┌──────────────────┐   │
│  authorized current notice                    │ One opened panel │   │
│  (peek/reveal/feedback)                        │ chat/history/etc │   │
│                                               └──────────────────┘   │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│ Draw card / Take bottom card · own stumps · current action feedback    │
│          YOUR HAND — native card controls, fan or scroll row           │
└──────────────────────────────────────────────────────────────────────┘
```

- Shell fills the viewport; start with a 44–56px compact top HUD and roughly 140–180px total action/hand dock, allowing text-size/content adjustments. No marketing header, onboarding prose or debug reference list above the table.
- The canvas fills the central stage. The table is fitted as large as possible in the **unoccluded safe play rectangle**, with all seats and labels retained. At a normal 1440×900 desktop, the unobstructed stage should use roughly 70% or more of the viewport height; this is a starting design target, not a reason to clip controls or zoomed content.
- Chat/history/room/help open in **one secondary side panel at a time**, initially around 300–360px wide. Closed by default; no permanently expanded dashboard column. A slim labeled toolbar keeps entry points discoverable. Owner-only entries retain existing authorization/visibility.
- A panel occupies a reserved side lane inside the shell. Refit the stage without changing camera orientation; do not cover a playable card, target, seat label or notice. Cancel held gestures and settle/cancel cosmetic travel as on resize; do not replay consumed motion on close.
- Opaque quiet brown panels and high-contrast text, not translucent paragraphs over card faces. The wood/cards carry the visual identity; HTML is restrained game chrome, not a grid of webpage sections.

## 3. Narrow/mobile active-match layout

```text
┌──────────────────────────────┐
│ Room  Connected  Round/target│
│ Details · Procedures · Chat  │
├──────────────────────────────┤
│                              │
│     FULL-WIDTH TABLE STAGE    │
│      complete seat ring      │
│                              │
│ current authorized notice    │
├──────────────────────────────┤
│ primary actions / own stumps │
│ full-size hand ← scroll →    │
└──────────────────────────────┘
  Selected panel opens as an in-shell
  bottom sheet; long content scrolls there,
  not down a document beneath the table.
```

- At **360×800**, the initial shell shows connection/pause and round context, complete table overview, current notice, primary action controls and an independently scrollable hand. The table occupies the largest remaining central region; it must not become a small thumbnail above a stack of forms. Roughly half or more of the unobstructed viewport height is a starting stage target; typography/safe-target needs govern actual fit.
- Keep the game background/canvas viewport-sized; maximize the circular table within the safe stage without cropping seats or stretching its geometry. No square-aspect-ratio page box or requirement to scroll past room setup to reach the match.
- Secondary panels become **one bottom sheet at a time**, with labeled open/close controls and internal vertical scrolling. A nonmodal partial sheet reserves its area and refits the stage; it never leaves active card targets behind it. Long forms can expand to a full-height modal sheet: the table remains the visual context but is deliberately noninteractive behind it. Explicit close/return always restores the game, not a document page.
- Native virtual-keyboard opening, browser bars, landscape, safe-area insets and zoom can reduce space. Keep the focused field/submit/close controls visible; let an open panel take priority rather than shrink cards to tiny targets or lock scrolling globally. A compact short-height layout can use the same modal panel treatment. Do not require orientation change.
- Keep full-size native hand cards; use non-overlapping horizontal scroll plus previous/next controls when fan targets are unsafe, including 36 cards. Tiny scene overview targets remain noninteractive; HTML Draw/Take/stump controls stay reachable without opening a menu.

## 4. Visibility and control placement

| Existing capability | Default match placement / always visible | Secondary or expanded presentation |
| --- | --- | --- |
| Connection, pause/uncertainty, seat identity | Compact HTML HUD, explicit unavailable/uncertain text | Connect/resync remains directly available when needed; disconnect and detailed references in Connection/Menu panel |
| Phase, round/fixed target/turn or next lead, public zone counts | HUD/zone labels with readable HTML equivalents | Full authorized seat/count/presence summary in Table details; no dealing-next hint or permanent trump |
| Own hand and draw/take/stump attempts | Persistent native HTML bottom dock, phase-appropriate controls and existing enablement | Text-card labels/Play actions remain available; no legality sorting, select-then-confirm or extra stump confirmation |
| Draw actor, initial-recipient notice, current move/draw/transfer feedback | Compact current-feedback area; expand wrapping as needed rather than silently omit feedback | Longer nonprivate explanations in Help; no copied observation journal |
| Temporary public reveal / private peek | Dedicated nonmodal notice above the dock, visible regardless of selected panel, with existing peek dismissal | **Never hidden in a closed drawer, extended, reopened or retained as history**; expire/clear exactly as today (D002) |
| Ordered current public table + all authorized counts | Always-reachable **Table details** button | Native ordered bottom→top list in details sheet, including full stack inspection; no gallery or choice-based bottom pickup |
| Claims, voting, withdrawal, penalty contribution/refusal, replacement voting | Always-visible **Procedures** entry; active/pending state and existing projected timer/paused indication promoted into a compact procedure strip | All existing forms/evidence/answers in procedure panel; a new response-required procedure gets a direct labeled response entry and projected timer outside closed menus |
| Presence / bot replacement proposals | Seat status and suspension text remain visible | Full presence list/proposal controls in Players/Procedures panel; no invented absence countdown/readiness |
| Chat | Always-reachable labeled Chat entry | Retained chat/paging/post/retry forms in side panel/sheet; do not add unread counts requiring new read-tracking semantics |
| Owner history / rollback | Owner-only Menu entry, selected-history status when relevant | Existing metadata timeline and rollback controls, with the existing native rollback confirmation modal; not a private history browser |
| Agreements / room references / sharing | Room entry | Existing room/agreements UI as a panel, retaining disabled-during-match rules and current draft/epoch invalidation |
| Results / successor retry | Prominent existing result summary when authoritative result exists | Existing next-match/agreement controls in Results/Room panel; do not auto-start |
| Instructions / diagnostics / renderer status | Problems shown inline when actionable | Help/Connection details rather than persistent implementation prose; renderer recovery and **HTML controls** entry always discoverable |

**Notice layering:** a modal sheet must reserve space for the same current authorized notice and its existing dismissal control within the modal's accessible context. Do not leave a peek/reveal hidden behind a modal or duplicate it in two live trees. The notice itself stays nonblocking; a peek/reveal never opens a modal, extends a lifetime or moves a stump. Closing the sheet cannot resurrect cleared content.

**Procedure attention:** opening/closing panels cannot pause timers or infer eligibility. A new procedure promotes its timer/paused state and direct Open procedure control into the essential strip; expand the response form automatically only when the secondary area is idle. If another panel holds focus or a draft, do not switch or hide it automatically: keep the procedure alert/direct response entry visible, with no auto-vote/confirmation or draft loss. If a modal is already open, keep that alert in its accessible context and offer an explicit Cancel/close and open procedure action; do not stack modals or silently confirm/cancel the existing task. All concurrent/nested projected procedures remain reachable, including replacement votes during suspension and paused original ballots. Existing native rollback confirmation stays a separate explicit user action. Never hide or change the command enablement of intended punishable attempts to make the game look cleaner.

## 5. HTML, keyboard and fallback guarantees

- The canvas is **visually primary, not the sole information/input route**. Keep labeled native buttons/forms and the native hand controls. No keyboard-command engine, synthetic canvas focus system or Three.js text HUD is required.
- Logical landmarks/order: status → primary actions/hand → current feedback/procedure alert → secondary panel controls/content. Provide a skip-to-actions/table-controls link. Closed panel contents are not invisible Tab stops. Nonmodal panels do not trap focus; modal sheets use native dialog focus/inert behavior, explicit close and return to opener. Escape cancels drag first; modal Escape/cancel must never dispatch a gameplay action.
- Panel expansion must not consume a timer or require pointer input. No renderer update, receipt or unsolicited procedure steals focus. Prevent pointer fall-through and duplicate HTML/canvas dispatch; repositioning/closing a panel requires a fresh press for another gesture.
- Panel visibility is local presentation state, **not a component lifetime or authority boundary**. Existing subscriptions, retry references, procedure draft fences and transient clear/reset rules continue even when panels are closed. Do not keep old private notices in hidden DOM/alternate layouts or remount them into fresh lifetimes.
- Provide an always-reachable **HTML controls** mode within the same game shell, prioritizing native authorized summaries/lists and forms. WebGL failure/context loss automatically exposes usable HTML controls and explicit graphics recovery without reconnect/replay. Accessible text/zoom/fallback may prioritize content over the canvas: this is a deliberate alternative, **not the default mobile match layout**.
- Reserve space for the dock and notices; do not blanket `overflow: hidden` or disable touch scroll/zoom to simulate a game. Internal panels/hand rows scroll normally, focus remains reachable at zoom/reflow, controls aim for 44px targets, and reduced motion preserves existing snap/text behavior. No new auto-dismiss timers, flashes or animated panel entrance requirement.

## 6. Concrete Stage11 changes and ordering

Source inspection confirms why CSS-only canvas enlargement is insufficient: `App.tsx` wraps room/setup and match together; `GameConnectionView.tsx` renders a long sequential stack; `TablePresentation.tsx` embeds a square `.table-field`; HTML hand/action content is split across `DealingView`, `PlayView` and the tray. The remaining capability components already exist and should be reorganized, not rewritten.

### Proposed next bounded increment (only after approval)

1. Add a thin client-only match-shell composition and mode derivation at the `App.tsx` / `GameConnectionView.tsx` seam. Keep the same mounted connection, motion consumer, shared busy guard and retry owners. Use existing confirmed assignment/current state, not a new socket/router/store or inferred unassignment.
2. Restructure `TablePresentation.tsx` and scoped `style.css` layout for viewport stage + safe HTML docks/panel slots. Adapt `table-scene.ts` fit/resize to the safe play rectangle and current overlay label/raycast geometry. No camera control/renderer redesign; preserve on-demand work and resource disposal.
3. Place existing `DealingView` / `PlayView` notices/actions and native hand capabilities in the dock/details slots; remove redundant **presentation wrappers**, not functional controls. Reuse `ClaimsView`, `PenaltyView`, `PresenceView`, `LobbyChatView`, `OwnerHistoryView`, `RollbackView`, `ResultsView` and `LobbyAgreements` within accessible panels. Preserve element identities/ref targets and the intentional procedure/reset keys; do not mount duplicate live control trees or add a second input coordinator.
4. Test first at existing browser/user-observable seams: enter/recover/finish shell; every capability accessible via keyboard/touch/native alternatives; no duplicate commands; 2/4/8 usable layouts, all counts 2–8 geometry and a 36-card hand; panel open/close, resize/zoom/virtual keyboard, procedure priority and native modal focus; no remount loss of chat retries/drafts or stale peek/reveal on reset; WebGL fallback and reduced motion. Keep fixture versus real-match evidence distinct.

**Ordering changes:** do the functional scene-first shell **before final-art integration**, using the current provisional textures. Human approval must confirm that the composition actually feels like a game before artwork is used as polish. Variant A selection, source/license and complete proof remain valid work, but proof artwork is still unaccepted/unintegrated; the new request does not approve it. After shell acceptance, return to human art-proof acceptance and a separately bounded asset-integration increment. Previously completed 11.1–11.10 functionality is not reopened; no completed engine/bot/runtime stage is repeated. Stage dependencies and Stage11a/12 boundaries do not change.

This changes **presentation composition/layout and remaining Stage11 increment ordering**, not game rules or network/runtime architecture. On approval, amend the owning presentation specification's §4 notices/procedures/hand placement and §7 page-column/mobile-flow model; preserve §§5–6 input/disclosure/reset guarantees, §8 resources/sourcing and §9/Stage11/shared exit gates. Internal client component props may change; public protocol, transport, persistence and authority must not.

## 7. Approval and acceptance boundary

Please approve this shell layout, panel/attention/fallback behavior and shell-before-art ordering before implementation. No code, assets or runtime processes are changed by this proposal.

For the future shell increment: run `npm run check`, affected presentation/input/procedure/chat/history/results browser tests and relevant real HTTPS/PostgreSQL integration gates using a confirmed disposable database; obtain independent review. Full relevant stage-exit gates remain mandatory at stage exit. Human review of desktop and 360px portrait **in the running match**, with panels closed and procedures/panels open, must confirm the table dominates and every capability remains practical. A compliant checklist or a larger canvas alone does not establish product acceptance. Record unavailable native-device, assistive-technology and other-engine checks rather than claiming certification.

This proposal's documentation checks and independent review are recorded in the current [checkpoint](../../HANDOFF.md); no runtime verification, human layout acceptance or Stage11 completion is claimed.
