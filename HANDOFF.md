# Penky — fresh-session handoff

## Objective / Git / boundary

Continue **Stage11 / R2 queued-publication wait diagnosis**, not R3. Follow `AGENTS.md`, [Stage11 requirements](docs/stages/stage-11.md#remaining-work-from-the-unpublished-shell-checkpoint) and [completion gates](docs/stages/completion-gates.md).

Application checkpoint **`c84ace8`**, tested failure recorder **`6d1a829`** and first disconnect evidence **`10a1f52`** are pushed to `origin/main`. This increment identifies the initiating server stop for two new failures; **no product/test fix or R2 acceptance**. Publication result belongs in the final report. Preserve the unrelated `AGENTS.md` language-policy edit; keep `.pi/`/global configuration out of scope.

Do not rebuild the fullscreen scene-first shell, physical hand/fan/scroll, mounted client/draft ownership, HUD/panels, native alternatives, graphics recovery or reviewed R1/R2 corrections. Compositions are layout studies, not final graphical targets. [R2b evidence](docs/evidence/stage-11-shell-wip/r2b/README.md), [table presentation](docs/table-presentation.md) and D002 retain their contracts. No rules/backend/protocol/persistence/dependency/rendering change here.

## Confirmed new finding

[Initiating-stop evidence](docs/evidence/stage-11-shell-wip/bootstrap-stop/README.md) owns commands, two pre-cleanup viewer/server captures, exact timing qualifications and checks. [Earlier capture](docs/evidence/stage-11-shell-wip/bootstrap-race/README.md) and [recorder evidence](docs/evidence/stage-11-shell-wip/bootstrap/README.md) remain historical evidence, not investigations to repeat.

- Temporary bounded **in-memory** probes reproduced two literal-Paused eight-seat bootstraps: pickup seat2/page1 and presentation seat6/page5. Both first server stops originate in `PenkyTransport.#publication`'s **enqueue-time queued-publication deadline** (current uninstrumented `transport.ts:1192–1194`), with one publication queued.
- Forced Engine.IO close follows2–3ms later; receipt timeout occurs895/1095ms **after** the initiating stop. Thus receipt timeout is not established as the initiating cause. Other viewers authoritatively project the stopped seat absent/Paused. This is not owner/page0-specific; a shared cause for every older failure is still unproven.
- Why work exceeded its queued-age budget remains unknown: the failed probe did not distinguish prior wire-credit waiting from scheduler/auth/observation preparation delay. Do not claim a frozen-clock, renderer, environment, rate/quota or receipt-timeout cause.
- First diagnostic prefix:43 passed/2 bootstrap failures plus max-failure-stop error. A richer send/receipt/generic-ACK timeline probe then passed45 and supplied **no failed timeline**; its overhead/pass is not a fix or full58-case gate. The previously observed native-discard head stall passed these runs, without a diagnosed fix or universal resolution.
- All temporary server/fixture/helper probes were removed. Central `git diff --quiet -- src tests` confirms those trees match `10a1f52`; no public diagnostic seam/global or test behavior is published. No raw credentials/nonces/cards/authority were archived.
- Final `npm run check`:572 passed,9 DB skips; format/lint/types/both builds passed,965.61KB chunk warning unchanged. No dedicated destructive DB/full58-case gate, whole-shell/human acceptance or R2 closure. Focused independent evidence review: **no confirmed issues**, read-only artifact/source review without runners/reproduction; exact removed-probe generated-line offsets were not independently reconstructible. No source/test delta confirmed independently.

## Exact next dependency-ready increment

Establish **why the identified publication waits beyond its queued-age budget**. Correlate bounded server emission/receipt/preparation milestones with generic browser receive/ACK-frame timing on an actual failure. No payloads, credentials or nonce values; generic ACK count alone cannot prove a matching receipt. The richer probe passed and supplied no failure timeline—do not accumulate bare prefix/isolated passes or repeat presence/camera/hand/history investigations. Once the waiting path is demonstrated, add a failing observable regression at its existing boundary and the smallest contract-preserving fix. Do not raise limits/timeouts, weaken Running, suppress required resync, substitute trusted bootstrap or infer a fix from the fired deadline. Stop for approval if significant architecture/public-contract changes become necessary. Keep the native-discard observation qualified before R2 acceptance.

R2 closure, R3 responsive/accessibility/composition, R4 whole-shell/browser/real-DB gates and human acceptance remain pending. Variant A remains unaccepted/unintegrated; no final assets or Stage11a/12. Stop after the next bounded increment.

Disposable PostgreSQL18 **`penky-shell-test` is stopped**, not removed (loopback55434, `penky_shell_test`, fixture credentials/tmpfs). Reconfirm safety/state via [PostgreSQL operations](docs/postgres.md) before serial mutating runners; fixtures migrate explicitly. No task app/dev/test runner remains; no shared/valuable DB used. Do not assume tmpfs data survives restart.
