# VF02 — distinguish an observing state gap from recovery

**Bounded follow-up on `016956c`, not Stage11/whole-shell acceptance.** The user confirms the full-table flash is gone, but the top-left **Current game unavailable** panel briefly appears during card interactions. The preceding [table-continuity report](../table-continuity/README.md) deliberately retained that panel; this concrete human observation identifies it as the remaining distracting error presentation, not a new renderer failure.

## Behavior and TDD

`GameConnectionView.tsx` now derives `updating` only when a match is assigned, connection status is `observing` and its view is temporarily absent. This displays passive **Updating game** text in the existing HUD, rather than mounting the recovery overlay/Connect game action. It is not a new live region, timer, debounce, delayed receipt, cached state or automatic retry. Disconnect, uncertainty/failure and other actual unavailable connection states still show the recovery panel; a baseline whose game state is null still shows its separate rollback explanation, not Updating game.

No stream, renderer, card/motion/input availability, disclosure/privacy, protocol, rules, persistence, dependency or asset changes. Previous state-gap clearing remains immediate. No old hand, card targets or motion is retained to mask the gap. This corrects the reported false recovery overlay; human recheck and broader visual acceptance remain open.

- [Red](red.log): existing real held-state desktop draw fails because **Updating game** is absent; no product edits preceded it. The preceding checkpoint's [gap capture](../table-continuity/gap-draw-1440.png) retains the unwanted panel.
- The six existing real draw/play continuity cases now require Updating game, **no unavailable heading or Connect game** during held state, and removal of Updating game after the next baseline. They retain canvas identity/bounds/wood-pixel, empty targets/hand/motion, own-face pixel clearing and synthetic-hidden-return assertions. After explicit disconnect they require the real recovery heading, enabled Connect game and table teardown.
- The existing real connection/rollback test also asserts an assigned-null baseline does not show Updating game. No fixture/state/transport limits or existing privacy assertions were weakened.

Focused independent source/log review found **no issues** and confirmed that actual failure/disconnect/uncertainty and assigned-null distinctions remain intact. Review was read-only, with no independent runners, log-provenance verification or committed-range comparison. No confirmed findings required fixes.

## Executed gates / evidence

- [Browser gate](browser.log): **19 passed in2.2min**, one headless Chromium worker, zero retries. Six continuity cases plus all six connection cases (including real reconnect/exact retry, missing receipts, expired auth, Origin rejection and assigned-null rollback), five selected shell cases and two active-panel accessibility cases. Some shell/panel scenarios use existing engine/projector fixtures; continuity cases use real UI-created/dealt games with one ordinary play, not completed matches. Hidden events/360px viewports and200% root text are emulation, not physical-device/background-tab/native-zoom/AT certification. Expected rejection/socket-hang-up output remains in the log.
- [Fresh `npm run check`](check.log), DB environment unset: format/lint/types, **572 Node passes/9 explicit DB skips**, both builds passed.967.14KB chunk warning remains.
- Six fresh held-gap screenshots retained before another runner could clear output: [draw desktop](gap-draw-1440.png), [play desktop](gap-play-1440.png), [draw narrow](gap-draw-360.png), [play narrow](gap-play-360.png), [hidden draw return](gap-draw-1440-hidden.png), [hidden play return](gap-play-1440-hidden.png). They show the neutral table plus compact Updating game HUD without the recovery panel. Held deliveries are deliberate test conditions, not ordinary-latency measurements. No credential/raw authority/history/wire dumps or traces retained.

```sh
# Configure only after reconfirming fixture ownership/storage/readiness/identity.
PENKY_TEST_DATABASE_URL=postgresql://postgres:penky-shell-local@127.0.0.1:55434/penky_shell_test \
node node_modules/@playwright/test/cli.js test \
  tests/browser/table-continuity.spec.ts tests/browser/game-connection.spec.ts \
  tests/browser/game-shell.spec.ts tests/browser/shell-accessibility.spec.ts \
  --grep-invert 'owner rollback modal|real [48]-seat dealing to graphical shell' \
  --workers=1 --max-failures=1
```

Reconfirmed fixture-owned `postgres:18` container `penky-shell-test`,127.0.0.1:55434, DB `penky_shell_test`, public fixture credentials, actual image/env/port/mount configuration before starting. `pg_isready` and SQL database/user identity succeeded before serial runners. Existing `/var/lib/postgresql` Docker volume plus inherited `//var/lib/postgresql` tmpfs declaration remains: **stop is not proof of erasure**. After verification, explicit stop succeeded and status was `Exited (0)`. Process inspection found no remaining task app/Playwright runner.193 affected-document local Markdown targets, six-capture count and diff whitespace checks passed.

No full motion/table/browser/bootstrap or standalone destructive PostgreSQL suite, excluded owner rollback-modal/real4/8 shell-capture cases, completed matches/successors, deployment or manual multiplayer playtest was run here. Earlier64/30-case continuity qualifications remain in their owning report, not upgraded by this focused gate. R4/R7/12 checkpoints remain due.

Modern Web Guidance's accessibility guide informed keeping the interstitial HUD text passive: **“Don't use live regions for interstitial states”**. Existing connection/feedback status regions and genuine recovery controls remain unchanged. No new platform API, framework or dependency.

Stop after publication. The existing36 Variant A faces remain the next approved implementation; player-facing Chat exclusion and the penalty dim/prompt/hand-click change remain queued separately. Back/wood integration and whole-shell acceptance remain gated.
