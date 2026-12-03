# Player-facing Chat exclusion — bounded increment

## Scope and implementation

Implements only [D014's](../../../open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) approved player-facing Chat exclusion, based on `a3ee68b`. No penalty, artwork, gameplay-rule, identity, wire, persistence or storage change. Human face/flicker acceptance remains recorded; this increment is not R4/R7/Stage11 acceptance.

- Default `GameConnectionView` omits the Chat navigation button and entire mounted `LobbyChatView` section, rather than hiding an available control. Default `ClaimsView` omits the retained-chat evidence option while preserving spoken/action choices and existing server evidence rules.
- `LobbyChatView`, shared client connection/methods, strict decoders, original context/receipt/retry behavior, backend storage and claim-evidence validation remain intact. No test or assertion was deleted.
- `retained-chat-test-ui.ts` is false unless both development mode and an explicitly defined boolean test constant are true. `startBrowserDevServer` exposes that composition only as an internal caller option; the CLI/default server never enables it. `envPrefix: []` remains unchanged. No player URL, browser storage, window global or server environment flag enables Chat. Production builds strip the UI/test switch.
- `legacyChatTest` explicitly opts retained chat/claims/rollback/acceptance/game-shell/room-shell/shell-accessibility suites into the isolated development composition. These tests preserve original functionality and are **not current default-MVP UI coverage**. Default exclusion, table-hand keyboard and public-pile tests use the default-off fixture. The public-pile panel check now opens Procedures, retaining the same layout/privacy assertions; keyboard traversal follows the current four-button owner HUD.

## Test-first evidence and qualifications

- New default exclusion tests initially failed4/4: the Chat button still existed after membership confirmation. Minimal conditional omission corrected this. Final4/4 default checks pass at1440×900 and360×900, covering entry, room creation, graphical match, procedure evidence choices/focus restoration, WebGL-loss native fallback and disconnected recovery. They assert DOM absence, including hidden controls/messages/options, not just visual hiding.
- Original no-game chat test then failed as expected because the default client no longer offers Chat. The explicit legacy test composition restored it without changing its assertions or enabling Chat in the product. Combined default/retained-chat batch8/8 passed.
- Broad affected browser batch: **45 passed/1 failed out of46**. Real8-seat legacy spoken claims failed while observing the next queued ballot; the final page was disconnected. Its unchanged focused rerun passed1/1. The cause remains undiagnosed; no production fix or clean46-case gate is claimed. No assertions/timeouts/limits were weakened, and all runners settled before the next workload.
- Retained full-match coverage then passed **3/3 real HTTPS/PostgreSQL2/4/8-seat matches** in the legacy composition. Four-seat coverage included exact chat/context retention, claim/vote/withdrawal, replacement/handback, intended violations, penalty reservations/refusal/transfer, owner history/rollback and continued completion. Eight-seat coverage included narrow/emulated touch. These are real UI-completed games, not injected game states, but remain retained-UI regression evidence rather than default-MVP full-match/manual acceptance.

## Executed checks

Node26.13.1/npm12.2.2; isolated Chromium, TLS fixture certificate only in test contexts, serial PostgreSQL18 runners. Before use, inspection reconfirmed the known disposable `penky-shell-test`, its `_test` database, fixture credentials, anonymous data volume and loopback55434 binding. Final explicit stop succeeded:Exited(0). Stop does not prove data erasure; inherited volume/tmpfs qualifications remain. No unrelated container/database was used or removed.

```sh
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/chat-exclusion.spec.ts tests/browser/chat.spec.ts
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/chat-exclusion.spec.ts tests/browser/chat.spec.ts tests/browser/claims.spec.ts tests/browser/rollback.spec.ts tests/browser/game-shell.spec.ts tests/browser/room-shell.spec.ts tests/browser/shell-accessibility.spec.ts tests/browser/table-hand.spec.ts tests/browser/table-public.spec.ts
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/claims.spec.ts -g 'real 8-seat manual'
PENKY_TEST_DATABASE_URL=<confirmed-disposable-loopback-test-db> npx playwright test tests/browser/acceptance.spec.ts
npm run check
git diff --check
```

- Results:8/8 focused;45/46 broad with qualification above;1/1 unchanged claim follow-up;3/3 retained full matches.
- `npm run check` passed formatting/lint, server/client typechecks,579 Node tests with9 explicit DB-environment skips and both builds. No DB URL was supplied to that command. Browser runners above used actual PostgreSQL; no standalone destructive PostgreSQL suite was newly run.
- Production output inspection asserted that all built client JS omits `Retained lobby chat`, `Post chat message`, `Read chat from beginning` and `PENKY_RETAINED_CHAT_TEST_UI`. Existing protocol/client chat support is intentionally retained. JS1064.48KB/gzip267.66KB; existing>500KB warning remains. No speculative performance work.
- Independent read-only review found no issues in default-off/production isolation, omission of entry points, preserved implementation/tests or coverage labeling. Reviewer executed no runners and reviewed the working diff, not a committed range. No confirmed review fixes were required.

## Captures and remaining boundary

[Desktop1440×900](no-chat-match-1440.png) and [narrow360×900](no-chat-match-360.png) show the actual default graphical match with Room/Procedures/Controls/History and no Chat. These are real guest/start HTTPS/PG captures from the exclusion tests, before graphics-loss injection, not physical-device or new whole-shell visual acceptance.

Broader interaction/wood/coherence/room/whole-shell acceptance, R4/R7/release, whole-browser/bootstrap/successor, deployment/recovery and real manual multiplayer gates remain open. Earlier face/continuity test qualifications remain in their owning reports. The undiagnosed8-seat claim disconnect remains a regression-gate qualification, not a proven Chat-exclusion defect or resolved transport cause. Stop after publication. Next approved increment: penalty dim/prompt/eligible donor hand-click response only, preserving refusal/restrictions/deadlines/reservations/server completion/privacy and existing rules.
