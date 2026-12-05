# Penky — fresh-session handoff

## Objective and approval boundary

Stage11 remains active. **The bounded delivery-budget investigation/proposal is delivered; stop for approval before changing production defaults or architecture.** The user explicitly authorized a temporary5000ms diagnostic experiment, superseding the previous proposal boundary's insistence on preserving2000ms during investigation. Production is restored to2000ms; receipt timeout/caps and every security/durability/recovery guarantee remain unchanged.

Start with [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments), [R4/R7 gates](docs/stages/stage-11.md#acceptance-work-and-mandatory-gates), [delivery-budget proposal/evidence](docs/evidence/stage-11-shell-wip/delivery-budget/README.md) and [INDEX](docs/INDEX.md). Reuse the prior claim diagnosis and Stage10.9 evidence through that proposal; do not repeat broad historical campaigns.

## Delivered proposal and evidence

Recommendation: approve one localized `delivery.queuedAgeMs` default change2000→5000ms plus owning contract/focused tests, not a transport redesign. No concrete accounting/lifecycle defect or safe localized correctness correction was established. Host serialization is a material cost, not a demonstrated bug to bypass.

At base `6a89357`, four serial real Chromium/HTTPS/PostgreSQL ordered2/4/8 sequences used identical reversible bounded numeric probes, changing only the candidate budget:2000 /5000 /5000 /2000. Results: **2/3,3/3,3/3,2/3**. Both control failures were8-seat queued-age expiries (1 and7 participant streams);5000ms had no queued-age failures. One successful5000ms queue wait needed2247ms; publication fanout to final browser transport receipt peaked2448ms. Every original simultaneous-voting/FIFO/own-only/receipt/deduplication assertion and deadline remained intact.

At5000ms, peak peer jobs7/64, capture debt588366B/32MiB; max wire reservation2 packets/131072B within32/262144B. Sampled store stayed below8.7MB; all ledger counters were zero after shutdown. Receipt max1001ms under unchanged2000ms timeout. CPU/event-loop samples show no seconds-long stall; physical RSS varied up to629.6MB and is not covered by logical caps. Longer queued retention and ~2.4s burst delivery remain explicit risks; no fleet/latency certification or proof of pre-shutdown steady drain.

All temporary source/test probes were removed and existing files restored byte-for-byte. Only proposal/evidence/status documentation is retained. The evidence directory includes four logs, twelve numeric JSON records and a reversible diagnostic patch; not a production environment flag/feature. Temporary instrumentation typecheck passed. No broad repository/browser/transport/destructive PostgreSQL campaign was repeated for this documentation-only increment. **No R4/R7 clearance:**10 targeted passes/2 preserved failures are diagnostic comparison, not a fixed production tree.

## Exact next action

Ask for approval of the localized5000ms tuning increment and the proposal's focused verification plan. If approved, preserve separate2000ms receipt timeout, all memory/count caps, exact ordered action/state delivery, fresh emission-time authorization/privacy, runtime serialization, atomic durability/recovery and writer/branch/reset fences. Keep the original simultaneous-voting scenario. Verify finite backlog/latency/resources and adverse-delivery reset/isolation; do not hide persistent near5s latency, missing delivery or increasing debt behind a further timeout increase. No automatic architectural work or stage advancement.

The MVP-03b49/50 qualification, claim blocker and final R4/R7 critical gates/human whole-shell acceptance remain open. MVP-02c/03b/04/05/06 and face/flicker human acceptances remain bounded; do not reopen them absent regression evidence. No Stage11 completion, Stage11a/release, Chat restoration, recovery-feature expansion, LAN/device or broad certification is authorized.

## Environment and publication

Task-owned disposable PostgreSQL18.7 `penky-r4-claims-test` / `penky_r4_claims_test`, loopback55440, volume `penky-r4-claims-test-data`: identity and zero other clients checked before serial runners; SQL again showed zero other client connections afterward. Container stopped, volume retained. No unrelated DB/container/account/match reset/deleted/started. Reconfirm [DB safety](docs/postgres.md) before any later mutating runner.

Independent proposal/evidence review and documentation publication checks are recorded in the proposal; no reviewer execution is assumed. The current delivery proposal does not upgrade the last repository gate (591 Node passes/18 DB skips plus formatting/lint/types/builds) or prior full-gate qualifications.
