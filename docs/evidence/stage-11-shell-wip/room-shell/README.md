# VF03/VF06 — coherent pre-game room and entry

**Bounded Stage11 increment, not whole-shell or release acceptance.** Started at `cbedfd0`, following the approved [room triage](../mvp-triage/README.md) and public-card correction. The later user resume preserves this work and authorizes finishing documentation/publication, not a new feature slice. No server, rules, protocol, persistence, guest-credential, dependency, camera or artwork change.

## Behavior

- `App.tsx` retains the existing create/join/restore forms and canonical creation reference behind native **Lobby access** after authenticated membership confirmation. Opening/closing it issues no request and does not remount the room client or its drafts. Explicit create/join/retry behavior and one-attempt new-guest consent remain unchanged. Changing confirmed membership still invalidates the old widget as before.
- Admission moves focus to **Your lobby** only when confirmed lobby/seat identity changes. Panel/background updates do not refocus it. Entry has one primary heading; expanded access uses a secondary heading under the confirmed room. A confirmed lobby's address-save failure remains a visible alert outside the closed disclosure, with the correct existing share link.
- `GameConnectionView.tsx` shows **Room** by default before assignment and exposes Chat/Controls/Procedures/owner History through the same panel navigation. All components remain mounted; inactive match forms no longer fill the room document. Connect/start controls precede the room slot; detailed connection/retry explanation is a native disclosure. Existing explicit connect/accept/start operations and server-owned admission checks are unchanged; no mount requests, polling, auto-readiness or auto-start.
- Pre-game CSS uses the existing brown/off-white/gold palette and one viewport workspace with native vertical scrolling. The confirmed room reuses its branded HUD rather than duplicate outer masthead/footer. Enlarged-text buttons fit the actual scroll container and wrap between words, not inside their labels. Narrow layouts retain the whole form/control tree, not clipped overflow. Active match/native fallback behavior and client/feedback/draft ownership remain unchanged.

## Test-first development and review fixes

`tests/browser/room-shell.spec.ts` exercises real HTTPS/guest/PostgreSQL flows, no projected gameplay state. Wide1280×900 and narrow360×800 cases cover create, explicit consent/join, primary room/hidden inactive forms, focus, retained agreement/chat drafts, keyboard disclosure, no disclosure-triggered mutation, explicit agreement acceptance/connect/start, one actual draw and retained chat draft after match entry. The narrow case also checks320×640/200% root text with sequential Tab access, full control bounds, workspace and text overflow, hit point, and unfragmented label words. This is **root-text emulation**, not native browser zoom/OS text scale/AT/device certification.

- [Original red](red.log), [capture](red-room-owner-wide.png): the long inactive document, visible match forms, offscreen connection control and missing admission focus failed before production edits. [First tracer green](green-first.log):1 passed. [Expanded flow green](focused-first.log):2 passed.
- [Heading red](heading-red.log): expanding access initially exposed two primary headings. The entry heading now becomes secondary after membership confirmation; the same regression remains.
- Independent review found **two P2 production/test gaps**: address-save warning hidden by the disclosure, and an enlarged-text button clipped inside the scrollable main despite the document/center-point check passing. [Review red](review-red.log) reproduces both; [clipped capture](review-red-320-text-200.png) retained. Alert relocation, workspace sizing/compact chrome and stronger full-bounds/overflow/word checks fixed them. [Final focused room cases](review-room-final.log):3 passed; all three also passed in the later broad batch.
- Existing lobby/chat/connection tests now navigate the disclosure and panels explicitly. No auth/privacy/exact retry/consent/busy-lock assertions were removed. [First navigation batch](browser-first.log):17 passed/2 failed/22 unrun; two old assertions attempted hidden access controls. [Second](browser-navigation-2.log):40 passed/1 hidden-checkbox assertion failed. After visible-route updates, [lobby gate](lobby-green.log):41 passed. These are retained failed runs, not product-rule failures or clean gates.

## Successor fixture delivery fence — test only

The selected integration gate exposed a real test-driver observation problem, not a reason to relax production transport. The Node-seat precondition advanced the injected rate-policy clock before browsers had observed each resync/move. Both browser baselines disconnected while Node peers continued to finish; see [first broad failure](browser-successor-failure.log) and retained [owner failure context](failure-successor-real-real-HTTPS--e6684-al-lost-ack-and-exact-retry.md) / [race context](failure-successor-real-real-HTTPS--23739-ts-without-clearing-consent.md).

`tests/browser/successor-helpers.ts` now freezes current-game observing browsers **at entry, before Node connections/clock advances**, explicitly requires the owner, verifies Node baselines are for that observed game, and waits for these browsers' public version after **initial resync/presence baselines and every accepted command**. Initially unattached/wrong-game guests are not delivery observers; a captured observer is never dropped later to hide disconnection. All original server operations and assertions remain. No sleeps, automatic browser reconnect/retry, enlarged timeouts/quotas or production changes.

Intermediate qualifications: [all-pages observer failure](observer-scope-failure.log) had7 passes/1 failure when a legitimate unattached third guest was incorrectly awaited; [initial scoped successor green](successor-final.log) passed2. Review then required explicit owner inclusion rather than merely a nonempty list. The stronger guard in the [59-case batch](browser-owner-fence-failure.log) exposed that selection still happened after initial resync advances. Moving selection before all Node activity and fencing initial baselines completed the correction. [Final full successor pair](successor-final-fenced.log):**2 passed in3.0min**, including new member/consent reset, denial, lost acknowledgment/exact retry/historical adoption and rollback-vs-held-start. These tests use authenticated Node-seat finished preconditions; they are **not UI-completed matches or human playtests**.

## Executed gates and limits

All browser runners were serial, one headless Chromium worker, zero retries, on reconfirmed disposable PostgreSQL18 `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, fixture-only credentials. Image/env/port/mount, readiness and database identity were checked before runs; existing fixtures migrated explicitly. The inherited Docker volume/`//var/lib/postgresql` tmpfs qualification from [triage](../mvp-triage/README.md#reproduction-and-artifact-provenance) remains; do not assume stopping erases data.

| Gate | Actual result / boundary |
| --- | --- |
| [Latest broad browser batch](browser-owner-fence-failure.log), also retained as `browser-final.log` | **58 passed/1 failed of59 in5.7min.** Passed real lobby/auth/agreements/chat/connection, five shell safety cases, active panel accessibility,2/4/8 public-card layouts, result fixtures and **one complete two-seat native UI match**. Remaining failure was the pre-resync owner delivery fence described above. **No fresh all-green59-case run is claimed** |
| [Final successor pair](successor-final-fenced.log) | **2 passed**, after the test-helper-only initial delivery correction. Product source did not change after the59-case batch. Earlier broad selection had53 passes/2 successor failures/3 unrun; it remains in `browser-successor-failure.log` |
| [Fresh `npm run check`](check.log), DB environment unset | Format/lint/types, **572 Node passes/9 explicit DB skips**, both builds passed.966.82KB chunk warning and npm configuration warnings remain. [First check](check-first.log) stopped at TypeScript because the style handle was typed as `Node`; test cleanup now uses equivalent `parentNode.removeChild` instead of `remove`. This final test-only cleanup received type/check verification, not another browser rerun |
| Independent review | Initial two P2 findings and later owner-eligibility assertion finding were fixed. Final bounded source/test/capture follow-up found **no issues; confirmed findings resolved**. Read-only, no independent runners, committed ancestry or environment/capture-provenance verification. Final documentation review corrected a coverage wording overstatement: agreement/chat drafts survive panel/disclosure changes; only chat retention is asserted across match entry, while agreement state invalidates on game/branch adoption |

The broad command selected these existing suites plus the new room cases:

```sh
# Configure only after confirming this is the disposable fixture database.
PENKY_TEST_DATABASE_URL=postgresql://postgres:penky-shell-local@127.0.0.1:55434/penky_shell_test \
node node_modules/@playwright/test/cli.js test \
  tests/browser/room-shell.spec.ts tests/browser/lobby-creation.spec.ts \
  tests/browser/lobby-membership.spec.ts tests/browser/lobby-agreements.spec.ts \
  tests/browser/chat.spec.ts tests/browser/game-connection.spec.ts \
  tests/browser/game-shell.spec.ts tests/browser/shell-accessibility.spec.ts \
  tests/browser/acceptance.spec.ts tests/browser/successor-real.spec.ts \
  tests/browser/results.spec.ts tests/browser/table-public.spec.ts \
  --grep-invert 'owner rollback modal|real [48]-seat dealing to graphical shell|acceptance native UI completes isolated [48]-seat match' \
  --workers=1 --max-failures=2
```

The final focused successor command uses `tests/browser/successor-real.spec.ts --workers=1 --max-failures=1` with the same confirmed disposable DB. The complete native match uses seat-local DOM/public observations; result and late-layout fixtures retain their explicit synthetic boundaries. Three owner rollback-modal cases, two real4/8 dealing-capture cases and complete4/8 native matches were excluded; full browser/motion/bootstrap-diagnostic suites, destructive standalone PostgreSQL gate, public deployment, native devices and human multiplayer acceptance were not run. R4/R7/12 gates remain due at their checkpoints. Socket hang-up and deliberate private-source/Origin rejection output remains in logs without new production causal claims.

Final publication validation:196 local Markdown links/anchors resolved;13 captures retained. Generated evidence trailing whitespace was normalized for diff checks only; failed-run content/qualifications were preserved. No runtime verification was repeated merely because of the user resume.

## Actual-browser captures / acceptance boundary

Current captures: [entry wide](entry-1280.png), [entry narrow](entry-360.png), [owner wide](owner-1280.png), [owner narrow](owner-360.png), [joined wide](joined-1280.png), [joined narrow](joined-360.png), [started wide](started-1280.png), [started narrow](started-360.png), [320px/200% text](room-320-text-200.png), [address-save warning](address-save-warning.png). Copied before subsequent runners cleared output. `green-room-owner-wide.png` is the earlier tracer before compact-chrome refinements, not the final layout. These show disposable authorized lobby/seat references, not credentials/raw authority. No traces/private wire dumps retained.

Modern Web Guidance informed native disclosure, heading/focus preservation and moving secondary content out of the primary workflow. No new platform API/polyfill, external asset or framework was added. Agent image inspection is not human visual/interaction approval. VF03/VF06 remain open for running-game human confirmation; VF02 flicker, VF07 card comfort and natural-looking wood/coherence remain pending. Do not restart completed renderer/bootstrap investigations without concrete contrary evidence.

At the resumed publication checkpoint, Docker's daemon was unavailable; container status/stop could not be independently reconfirmed, and no restart was attempted merely to repeat verification. Check task-process absence before publication; when Docker is next available, inspect the named fixture container and disposal safety before running anything. Do not claim this task explicitly stopped it.

Next: bounded R3b running-game visual-baseline review, especially natural-looking wood/coherence and the user's outstanding room/card/flicker feedback. Apply only concrete needed presentation corrections at existing seams, with human approval before final-asset integration. Stop this increment at publication; no wood/art/deployment implementation begins automatically.
