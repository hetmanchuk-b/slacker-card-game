# R3b — running-game visual-baseline review checkpoint

**Scope:** bounded observation increment on `c035a6d` (product source unchanged from `5889711`). No product source, dependency, permanent test, rule, authority, protocol, persistence, camera or artwork changes. The next approved work was running-game wood/coherence review, not automatic art integration or R4 closure. This report supplies fresh ordinary-play evidence; **human acceptance remains pending**.

## Observations and decision

| Concern | Current observation / evidence | Disposition |
| --- | --- | --- |
| Natural-looking wood / coherence | Real ordinary play at [4-seat desktop](ordinary-4-1440.png), [8-seat desktop](ordinary-8-1440.png), [4-seat narrow](ordinary-4-360.png) and [8-seat narrow](ordinary-8-360.png) retains a warm dimensional rim, but broad repeated smooth wavy bands dominate the wood. This repeats the prior agent concern, not a new human rejection | Ask for human running-game feedback before selecting a material correction. Existing procedural wood is the bounded seam if correction is needed; no new asset, camera, renderer or lighting system is justified by this batch |
| Public-card readability / VF07 | Real ordinary public faces are visibly distinct from stumps. Existing rendered-face size, stack-label placement and stump/seat non-overlap assertions pass at2/4/8 seats and1280/360/320px. [8-seat projected narrow pile](public-8-360.png) retains readable top-face indices; interior cards remain overlapped, with the ordered native list available | Technical regression passes, not human comfort acceptance or a claim that every covered rank is simultaneously visible |
| Open panel / VF04 | [4-seat Chat](ordinary-chat-4-1440.png), [8-seat Chat](ordinary-chat-8-1440.png): the real canvas bounds remain unchanged. Warm palette is consistent; explanatory copy remains dense. [35-card narrow](running-large-hand.png) retains full-size cards, scroll controls and native fallback/recovery | No new essential-control or panel-driven composition defect demonstrated; no speculative copy/UI redesign |
| Room usability / VF03/VF06 | Reused the current [room-shell captures and explicit-flow evidence](../room-shell/README.md#actual-browser-captures--acceptance-boundary); product source is unchanged. No new room acceptance claim | Human room/create/join confirmation remains required; do not repeat the completed admission investigation |
| Whole-screen flicker / VF02 | Fresh wide/no-preference and narrow/reduced-motion real pending-play regressions pass, retaining before/pending/settled captures. These assert unchanged hand/stump pixels and transparent pending masks, not all whole-screen temporal frames | Broader user recheck remains open. Static captures and these bounded tests cannot prove the report fully resolved; no new renderer diagnosis |

**No production correction selected in this increment.** The required visual baseline is not waived, but neither an agent aesthetic opinion nor passing automation grants human approval. Do not integrate the unaccepted Variant A proof to bypass that boundary. Stop here for the questions below; R4/R7/12 gates and release acceptance remain outstanding.

## Fresh execution and provenance

- [Selected browser batch](browser.log): **8 passed in3.6min**, one headless Chromium worker, zero retries. Existing large-hand/graphics fallback case, two real pending-play cases and three projected public-card cases, plus two temporary real4/8 ordinary-play probes.
- The probes create authenticated guests through real HTTPS/PostgreSQL UI, explicitly accept agreements/connect/start, draw all36 cards through native Draw controls, wait for the server-owned reveal deadline, then click one actual graphical-hand card. They verify acceptance, one-card hand decrease and the public card on every seat, stable canvas bounds when opening Chat, narrow containment, and ready painted geometry. These are **UI-dealt games with one ordinary play**, not completed matches, human interaction tests or natural-network capacity evidence. Existing injected rate-policy/browser clocks remain in use.
- Image inspection found [one initial4-seat screenshot still mid-motion](initial-mid-motion-4-1440.png), despite the first probe passing after a browser-clock advance. This is **insufficient capture readiness, not a product animation defect or a failed assertion**. The final probe waits for the actual `table-play-card` overlay to disappear instead of treating clock advancement as animation completion. [Final settled probes](settled-probe.log): **2 passed in2.0min**; all six ordinary-play captures were replaced with this final run's frames. No all8-case rerun after that probe-only correction is claimed.
- [Exact final temporary probe](probe.ts.txt) retained for reproduction; executable removed. To rerun, copy it to `tests/browser/r3b-review.probe.spec.ts` and remove it afterward. No permanent suite or production fix was added, so no regression red/green implementation is claimed.
- Retained23 PNGs before subsequent runners cleared disposable output: six final ordinary-play captures, one initial mid-motion qualification, nine2/4/8-seat projected public-stack captures, six real2-seat pending-play frames and one projected35-card capture. Real fresh shuffles differ between runs. Screenshots show authorized viewer faces only; no credentials, private wire/history dumps or traces retained. Viewports are emulation, not physical-device/AT/other-engine verification.
- Reconfirmed fixture-owned `postgres:18` container `penky-shell-test`, loopback127.0.0.1:55434, DB `penky_shell_test`, test-only credentials, image/env/port/mount configuration before starting. Actual storage still includes a Docker volume at `/var/lib/postgresql` plus inherited `//var/lib/postgresql` tmpfs declaration: **stopping is not proof of erasure**. Initial readiness immediately after start rejected connections during recovery; the next readiness/identity check succeeded before tests. All runners were serial. After runs, `docker stop penky-shell-test` succeeded and inspection showed `Exited (0)`.

```sh
# Only after confirming disposable fixture ownership/storage/identity.
PENKY_TEST_DATABASE_URL=postgresql://postgres:penky-shell-local@127.0.0.1:55434/penky_shell_test \
node node_modules/@playwright/test/cli.js test \
  tests/browser/r3b-review.probe.spec.ts tests/browser/table-public.spec.ts \
  tests/browser/table-feedback.spec.ts tests/browser/game-shell.spec.ts \
  --grep 'R3b real|public faces stay|real pending play|large scene hand' \
  --workers=1 --max-failures=1
# Final settled probe pair uses only r3b-review.probe.spec.ts, same environment/options.
```

[Format check](format-check.log), tracked diff whitespace checks,85 local Markdown target checks across affected documents,23-capture count and temporary-executable cleanup checks passed. Process inspection found no task app/Playwright runner remaining; unrelated managed-browser/Pi processes were left untouched. No fresh full `npm run check`, standalone destructive PostgreSQL gate, full browser/motion/bootstrap suite, reconnect/rollback/successor rerun, deployment or manual multiplayer playtest was run for this evidence-only increment. Prior room-shell58/59 plus final successor2/2 qualifications remain in their owning report; this batch does not supersede them. Critical R4/R7 gates are due at their checkpoints, not claimed here. Modern Web Guidance's color guide was consulted; no code or color changes applied.

## Independent review

Focused independent review found **no issues** in the affected documentation, logs, final probe and five selected captures; approved this bounded evidence checkpoint, not stage acceptance. Review was read-only, with no independent runners, Git ancestry, capture-provenance or Docker-lifecycle verification. No confirmed findings required fixes.

## Human feedback needed / next dependency

Review the fresh desktop/narrow ordinary-play captures above and the retained room captures, then confirm in a running game:

1. Is the wood natural-looking and the overall screen coherent enough for the MVP? If not, identify the distracting aspect; a bounded existing procedural-material correction is the next candidate, not final-art replacement.
2. Are the public rank/suit and own cards comfortable to read/use? Are create/join/room controls clear?
3. Does the **whole screen** still flicker after actions? If yes, record the exact action, viewport, motion preference and open panel; provide a frame sequence without credentials/private-history dumps.

Screenshots enable feedback but cannot replace human interaction or temporal flicker observation. Do not repeat these probes merely because the next session starts; select one necessary correction from concrete feedback, or proceed to the separately bounded shell-closure gate only after required human obligations are satisfied.
