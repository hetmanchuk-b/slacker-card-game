# R4 localized queued-age correction — delivered technical scope

**Approved correction, not Stage11/R4/R7 exit.** Following the [bounded A/B proposal](../README.md), the user explicitly approved changing only the default queued-age budget2000→5000ms, preserving receipt timing/caps and all existing guarantees. This correction starts at `7899a40` on clean `main`.

## Change and retained guarantees

- The only production-code change is `src/server/transport.ts`: `DELIVERY.queuedAgeMs: 5000`. `ackTimeoutMs` remains2000; every count/byte limit is unchanged. No new environment switch, dependency, architecture or optimization.
- Existing packet order, fresh authorization/privacy, generation/epoch/branch fences, receipt nonce, cancellation-until-settlement accounting, runtime serialization, atomic durability and recovery paths are untouched. The larger budget tolerates finite waiting; it neither makes delivery faster nor authorizes persistent backlog.
- The original `tests/browser/claims.spec.ts` and all browser fixtures/helpers are byte-for-byte unchanged. Native simultaneous voting, two FIFO claims, own-only ballots, exact acknowledgments, final-head barriers, abstention/no-punishment and deduplication assertions all remain. No retries or deadline changes.
- The existing final-state age/lifetime regression now runs twice: explicit2000ms preserves its previous bound/assertions; omitted queued-age configuration verifies the actual5000ms default. Both still prove expiry **without a new arrival or state emission**, no receipt timer required, and active capture charges retained until preparation settles. The default regression failed before the production change, then passed after it. The existing40ms age override is untouched.
- The existing independent-sender burst/withheld-receipt test additionally verifies the unchanged default receipt timeout, complete normal live drain and stable idle retention before closing healthy sockets. All prior exact delivery/isolation assertions remain.

Owning [transport contract](../../../../transport.md) and [capture ADR](../../../../transport-capture-adr.md) now say5000ms queued age, independent of2000ms receipts. [Stage10.9 acceptance](../../../../stage-10-acceptance.md) retains its historical original limits/results with a link to this superseding localized correction.

## Actual verification

| Check | Result / qualification |
| --- | --- |
| [Test-first default regression](red-default-selected.log) |Expected failure at old2000ms: `queued wait uses the default five-second bound`; one failing leaf plus its failing parent, not two independent failures |
| [Probe-free unchanged ordered2/4/8 browser voting](browser-probe-free.log) |**3/3 passed**, real Chromium/HTTPS/PostgreSQL, one worker/no retries;8-seat case18.8s including setup, not a publication-latency measurement |
| [Initial focused transport selection](transport-focused.log) |**17 leaf cases passed** plus parent; before the final quiet-window/receipt-duration additions |
| [Final focused transport selection](transport-final.log) |**17 leaf cases passed** plus parent (Node reports18 passes), no retries; real HTTPS/Socket.IO/PostgreSQL |
| [Repository check](check-final.log) |**591 passes /18 explicit DB skips**; formatting/lint/types and both builds passed; existing>500KB bundle warning retained |
| Independent review |Read-only final code/evidence review found no issues; approved this correction only, with final critical gates/R4/R7/human acceptance still open. Reviewer ran no tests |

The17 final focused cases cover: queued-age expiry and final-packet rearming; default5-second expiry; withheld/forged receipts; independent-sender burst/healthy-peer isolation; live resource drain and active invalidation settlement; logical capture overflow; concurrent-match progress; fresh seat-private peeks/transfers and writer recovery; same-branch reveal suppression; rollback/resync cancellation; revocation/expiry; delayed resync across handoff; failed durable command recovery/original-ID retry; emission-time delayed-auth reveal privacy. Selection omissions are not DB skips counted as verification.

### Live drain / persistent-backlog check

The final default-bound TLS burst offered12 intents at20ms cadence through six independent singleflight senders, with one150ms delayed authorization and one withheld-receipt peer. All12 accepted action IDs reached every healthy peer in exact order with contiguous stream sequences. Seven healthy peers remained connected:

| Final focused-run observation | Value |
| --- | --- |
| Healthy peers reached final accepted head |581.47ms after offered-burst start |
| Withheld peer reset |2024.54ms after burst start |
| Actual withheld receipt wait before reset |2002.89ms; assertion1900≤wait<4500ms distinguishes the unchanged2-second receipt guard from5-second queue age |
| Live drain after burst/presence settlement |2088.17ms after burst start |
| Store high-water |8728690B /13 roots /13 publications /78 handles /1 game |
| Live post-drain retention |46500B /1 root /1 publication /1 handle /1 game /0 constructing |
| Quiet retention check |Same complete ledger after250ms, healthy sockets and host still live |
| After healthy peers disconnect |Zero store bytes, as asserted before fixture host/transport shutdown |

The single retained handle/publication/root is the **normal live host owner**, not queued/in-flight delivery debt. The live owner-only count, unchanged quiet ledger and delivered final heads establish finite drain for this bounded workload; the test does not manufacture a green result by shutting down the server. The probe-free voting case separately reached every final acknowledged head and duplicate rejection without disconnection. It does not expose private internal queue metrics; the prior bounded A/B numeric timings/queue depths remain [diagnostic evidence](../README.md), not remeasured production-default browser percentiles.

No persistent backlog, missing ordered delivery, receipt-budget increase or accounting leak was observed in these focused gates. This does not establish a global memory ceiling, sustained-load capacity or a5-second latency SLO. Longer retention under a future stalled preparation remains the explicit tuning risk. Stop and diagnose concrete MVP regression evidence rather than raising another limit or optimizing speculatively.

### Failed/partial invocation qualifications

- The initial [red selector invocation](red-default.log) inadvertently selected all children through the parent name and hit the90s tool timeout before the intended new regression. Its36 reported child passes are **not a complete gate**. The task process tree was gone and PostgreSQL showed zero other clients before another runner started. No competing mutating runner overlapped.
- Several CLI selector attempts selected no leaf tests; [representative output](red-default-focused.log) reports a file wrapper pass, **not a passing regression**. The final commands use an anchored full-child skip pattern; actual named leaves/counts are retained in the logs. No empty invocation is counted as red/green evidence.
- The first added [live quiet-window check](transport-live-drain.log) failed because socket disconnection preceded its ordinary committed detach publication: the retained owner changed from45794 to46500B, while both samples still had exactly one handle/publication/root. The test now waits for every healthy peer to receive that expected disconnected-seat state before checking idle retention. The strict byte/count quiet assertion is retained, not weakened; no production change resulted. Final17/17 includes this corrected barrier and all original burst assertions.

## Reproduction and environment

Node26.13.1, Windows, existing Playwright Chromium. Confirmed task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, volume `penky-r4-claims-test-data`. Database identity and zero other clients checked before mutating runners; serial runners only. Final SQL again showed zero other client connections, container stopped, volume retained. No unrelated database/container/account/match started, deleted or reset. Follow [DB safety](../../../../postgres.md).

```sh
export PENKY_TEST_DATABASE_URL='postgresql://postgres:penky-local-test@127.0.0.1:55440/penky_r4_claims_test'
npm run test:browser -- tests/browser/claims.spec.ts --grep 'manual spoken claims'
node --test --test-skip-pattern='^HTTPS and Socket.IO authenticated resync (?!(?:default five-second queued age|each later packet gets|queued age resets|default coupled quotas sustain|resync keeps invalidated receipt|forged transport receipts|bounded private capture overflow|failed durable gameplay|fresh peeks and completed transfers|rollback and explicit resync|resync projects at emission|revocation disconnects all tabs|idle validation never|a resync delayed across|a later same-branch claim|logical capture debt refusal|concurrent matches progress))' src/server/transport.postgres.test.ts
env -u PENKY_TEST_DATABASE_URL npm run check
```

Publication checks confirmed the browser scenario/helpers and other delivery-path modules unchanged,122 local Markdown link targets present, and `git diff --check` clean. Archived terminal logs normalize trailing whitespace only; numeric evidence/failures are unchanged.

No temporary delivery probes were applied. No full browser, full transport, destructive standalone PostgreSQL, long-match/fleet or R4/R7 stage-exit campaign was repeated. Previous diagnostic/control failures and the old49/50 gate remain historical qualifications, not silently erased. This bounded correction has current focused technical evidence; final whole-shell/critical-gate reconciliation and human acceptance remain open. Stop after review/publication; no next increment or performance work is authorized.
