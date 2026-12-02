# Penky — fresh-session handoff

## Objective / stop boundary

Ship the approved **playable, visually coherent multiplayer MVP**, one bounded increment at a time. Latest continuation completes **VF03/VF06 pre-game room/create/join coherence**, not whole-shell acceptance. **Stop after verification/review/documentation/publication; no wood/art/deployment implementation in this task.** [Roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [shared gates](docs/stages/completion-gates.md) and [D014](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) own scope/order.

Final-art replacement is optional if existing assets meet the required readable/coherent/natural-wood/immersive baseline. Preserve guest auth/revision1.3 results, intended punishable actions, authority/privacy/security/replay/persistence/recovery guarantees and critical regression gates. Stage11a/revision1.4 changes, username/PIN, devices/private-LAN HTTPS and expanded certification/capacity/perfection remain post-MVP. Secure deployment and a real manual multiplayer playtest are still required before release.

## Current implementation / evidence

[Room-shell report](docs/evidence/stage-11-shell-wip/room-shell/README.md) owns exact commands, captures, failed-run qualifications and review fixes. Task started at clean **`cbedfd0`**; after interruption the uncommitted implementation/evidence were preserved, not recreated.

- `App.tsx`: native Lobby access retains create/join/restore/canonical retry forms but closes after confirmed admission. Room focus follows confirmed lobby/seat changes only; expanded entry uses a secondary heading. Address-save warning is outside the disclosure and retains the correct share link.
- `GameConnectionView.tsx`: pre-game defaults to Room; other tools are on demand through the existing panels. Connect/start controls are primary, technical explanation disclosed. Same mounted client/panels and agreement/chat drafts; original busy/auth/consent/retry and active native Controls behavior unchanged. No automatic requests, new identity or server contract.
- CSS: existing warm palette, one native-scroll viewport workspace, no duplicate outer chrome after admission; narrow/enlarged controls fit and wrap between words. No camera, assets or game geometry change.
- New real-browser room tests cover explicit guest/join/accept/connect/start/draw, focus, drafts, disclosure safety,320px/200% root-text full bounds/overflow/keyboard access and address-save failure. Existing assertions were preserved; affected tests now navigate disclosures/panels explicitly.

## Verification actually executed

- Test-first long-page/inactive-controls/focus red, then tracer green and expanded wide/narrow flow passes. Review found hidden recovery warning and clipped enlarged-text control; both received failing regressions and fixes. A later review strengthened owner eligibility in the successor helper; all confirmed findings are resolved. Final focused independent review found **no issues**; read-only source/test/capture/log inspection, no independent runners, ancestry or provenance verification.
- Earlier lobby gate: **41 passed** after navigation updates. Latest wider batch: **58 passed/1 failed of59 in5.7min**, including one complete two-seat native UI match, real auth/chat/connection and result/layout/accessibility checks. The failure was a successor-fixture owner delivery fence during initial Node resync clock advances; product source did not change afterward.
- Final test-only successor helper freezes current-game observers **before Node activity**, explicitly requires owner inclusion, and waits for each initial resync/presence and accepted-command baseline. It never drops a later disconnected observer or relaxes production limits/timeouts. **Both complete real successor cases passed2/2 in3.0min** after this fix. **No fresh all-green59-case run is claimed.** Earlier failures/partial runs remain in the report, not rewritten as passes.
- **Fresh `npm run check` passed**: format/lint/types,572 Node passes/**9 explicit DB skips**, both builds;966.82KB chunk warning remains. First check stopped at a test style-handle TypeScript error; equivalent `parentNode.removeChild` cleanup fixed it. That final test-only cleanup has check/type verification, not a browser rerun.
- Broad selection excludes3 owner rollback-modal cases,2 real4/8 dealing-capture cases and complete4/8 native UI matches. Successor finished preconditions are authenticated Node-seat driven, not UI-completed matches. Full browser/motion/bootstrap-diagnostic suites, standalone destructive PostgreSQL gate, physical/native zoom/AT/other-engine, deployment and human multiplayer playtest were not run. R4/R7/12 mandatory gates remain due at their checkpoints.

Final documentation consistency review caught and corrected one coverage wording overstatement: agreement/chat drafts survive panel/disclosure changes, but only chat is asserted across match entry; agreement state still invalidates on game/branch adoption. No source rereview/runners or independent provenance verification in that follow-up.196 local documentation links/anchors and diff validation passed;13 captures retained. Publication ID/result belongs to the final response/Git history. No new runtime verification was repeated merely because of the resume.

## Remaining risks / next dependency-ready action

VF03/VF06 room usability, VF07 card comfort, VF02 whole-screen flicker and overall visual baseline still need **human running-game confirmation**. Automation/captures do not close them. The [public-card correction](docs/evidence/stage-11-shell-wip/public-readability/README.md) and [triage](docs/evidence/stage-11-shell-wip/mvp-triage/README.md) remain reusable evidence with their original limitations.

Next: bounded **R3b running-game wood/coherence review**, including outstanding room/card/flicker feedback. Natural-looking wood remains required; the repetitive procedural grain is an existing concern, not permission to replace all art. Apply only concrete needed local presentation changes; human proof/source/integration approval remains required if final assets are chosen. Do not reopen completed renderer/bootstrap/hand investigations without exact contradictory evidence. Do not advance automatically to R4/Stage12 or optional polish.

## Environment / publication

Browser runs used reconfirmed fixture-owned PostgreSQL18 **`penky-shell-test`**,127.0.0.1:55434, DB `penky_shell_test`, test-only credentials, serial runners. Image/env/loopback port/mount/readiness/database identity were checked before runs; inherited volume/`//var/lib/postgresql` tmpfs qualification remains: **do not assume stop erases data**. No storage change.

At the resumed publication checkpoint Docker's daemon was unavailable, so container status/stop could not be reconfirmed; **do not claim this task explicitly stopped it**. No restart was attempted solely to repeat completed verification. No task app/test process remained in the resumed process check. When Docker is next available, inspect the named container and reconfirm [disposal safety](docs/postgres.md) before any runner. Development stays loopback-only.

`AGENTS.md`, `.pi/` and global configuration are untouched. Preserve all related uncommitted work through final validation, commit/push the verified slice, report ID/result, and stop.
