# Penky — fresh-session handoff

## Objective and Git

Deliver the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md), [shared completion gates](docs/stages/completion-gates.md) and [D014 approvals](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary).

**Implementation checkpoint `5889711` is committed and pushed to `origin/main`.** `main` tracks that upstream; the working tree was clean before this handoff refresh. No unfinished implementation or pre-existing uncommitted work needs settling. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

Latest increment: **VF03/VF06 pre-game room/create/join coherence**, technically verified within its bounded scope, not whole-shell acceptance.

- `App.tsx` retains entry/restore/canonical-retry forms behind native Lobby access after confirmed admission. Focus follows confirmed lobby/seat changes; address-save warnings remain visible outside the disclosure.
- `GameConnectionView.tsx` defaults to Room before assignment, with other tools on demand. The client/panels remain mounted. Agreement/chat drafts survive visibility changes; **agreement state still invalidates on game/branch adoption**, while chat retention across match entry is tested.
- Pre-game uses the existing warm palette and a native-scroll viewport workspace. Narrow/enlarged-text controls fit and wrap between words. Explicit guest consent, ownership, busy locks, retries and active native Controls remain unchanged; no automatic requests or server/protocol/storage changes.

[Room-shell evidence](docs/evidence/stage-11-shell-wip/room-shell/README.md) owns commands,13 captures, failed-run qualifications and review fixes:

- Latest broad browser batch: **58 passed/1 failed of59**, including a complete two-seat native UI match. The successor-fixture failure exposed missing browser delivery fencing before initial Node resync clock advances.
- The corrected **test-only** helper freezes current-game observers before Node activity, requires the owner, and awaits initial/move baselines without dropping later disconnected observers or relaxing production limits. Final real successor pair: **2/2 passed**. **No clean59-case rerun is claimed.** Successor finished preconditions are Node-seat driven, not UI-completed matches.
- Fresh `npm run check` passed: format/lint/types, **572 Node passes/9 DB skips**, both builds;966.82KB chunk warning remains. Final equivalent test cleanup received type/check verification, not another browser run.
- Confirmed review findings—hidden warning, clipped control, owner eligibility and coverage wording—were resolved. Final focused reviews found no remaining issues; read-only, without independent runners/provenance verification.196 documentation links/anchors and diff checks passed.

Full browser/motion/bootstrap-diagnostic and standalone destructive PostgreSQL gates were not run. Excluded owner rollback-modal, real4/8 dealing-capture and complete4/8 native-match cases remain qualified. R4/R7/12 gates are not waived.

## Remaining requirements and exact next step

**Next: bounded R3b running-game wood/coherence review**, including human VF03/VF06 room usability, VF07 card comfort and VF02 whole-screen flicker confirmation. Start with retained room/public-card/triage captures and existing coverage; obtain concrete running-game observations before selecting one necessary correction. If flicker persists, record exact action, viewport, motion setting and panel state. Do not reopen renderer/bootstrap/hand investigations without contradictory evidence.

Natural-looking wood, coherent styling, readable cards and immersive presentation remain mandatory; final-art replacement is optional. Separate proof/source/integration approval still applies if final assets are chosen. Preserve guest auth/revision1.3 results and all security/privacy/rules/replay/persistence/recovery guarantees. Stage11a/revision1.4 changes, username/PIN, devices/LAN and expanded certification remain deferred. Secure deployment and a real manual multiplayer playtest remain release requirements. Do not start optional polish or advance stages automatically.

## Environment

Tests used disposable PostgreSQL18 `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, serial runners. Its inherited volume/tmpfs configuration means **stop must not be assumed to erase data**. At the last resumed check Docker was unavailable; container shutdown was **not reconfirmed**. No task app/test process remained. Before another runner, inspect container status and reconfirm [disposal safety](docs/postgres.md). Development remains loopback-only.
