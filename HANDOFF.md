# Penky — fresh-session handoff

## Objective and Git state

Finish the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md), [D014 approvals](docs/open-decisions.md#d014--playable-mvp-product-priority-and-release-boundary) and [completion gates](docs/stages/completion-gates.md).

**Implementation checkpoint `e6e0fcf` is committed and pushed to `origin/main`.** At this refresh, `main` and upstream were equal and the working tree was clean. No unfinished implementation or uncommitted work needs settling. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

Latest increment: **penalty dim/prompt and eligible donor hand-click response**.

- Graphical penalties show a nonmodal prompt and slight pointer-transparent background dimming. Eligible unanswered donors can click/tap/Space/Enter an own-hand card using the existing penalty response. Ordinary deck/stump/play remain blocked; native Procedures retains select/submit/refusal.
- Live-view/deadline/busy guards, last-card/empty-hand/closed-stump restrictions, explicit refusal, reservations until server completion and privacy remain. No rule/protocol/persistence/dependency change, automatic response or optimistic transfer.
- Review's P1 narrow prompt/private-peek overlap was reproduced and fixed: one feedback surface shares the prompt scroll area without extending disclosure lifetime. Contrast and recipient/responded wording were corrected test-first. Independent follow-ups found no remaining issues; reviewers ran no checks.

[Penalty evidence](docs/evidence/stage-11-shell-wip/penalty-hand/README.md) owns seven new tests, six captures, failed runs and corrections. Reuse [Chat exclusion](docs/evidence/stage-11-shell-wip/chat-exclusion/README.md), [face integration](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md) and [committed-table continuity](docs/evidence/stage-11-shell-wip/committed-table/README.md) evidence within its recorded limits. The user accepted **face appearance and reported flicker**; do not reopen without regression evidence. Chat remains excluded; legacy Chat-specific test composition is not default-MVP coverage.

## Verification limits and remaining requirements

- Broad browser selection: **101/102 passed**, including all78 table cases. One pre-existing ambiguous timer selector was scoped without weakening pause/remainder/expiry/transfer assertions. Focused22/22 passed after contrast/selector fixes; final wording/capture-readiness update passed10/10 penalty/native cases. **No clean final102-case gate is claimed.**
- Final `npm run check` passed formatting/lint/types, **579 Node passes/9 DB skips** and both builds. JS1065.27KB/gzip267.89KB retains the>500KB warning; no speculative optimization.
- New real HTTPS/PostgreSQL coverage verifies UI-dealt hand reservation and authoritative completion. Arranged edge cases remain engine/projector fixtures; touch/viewports are emulation, not physical-device certification.
- Human penalty usability and broader interaction/wood/coherence/room/whole-shell acceptance remain pending. R4/R7/12 critical gates, deployment/recovery and real manual multiplayer remain incomplete. No standalone destructive DB, whole-browser/bootstrap/full-match/successor gate was newly run. Earlier Chat46-case disconnect and85-case qualifications remain in their reports.

## Exact next approved step

**Bounded coherent-shell acceptance reconciliation (R3b/R4), not another feature.** Obtain human running-game penalty/hand-interaction and whole-shell/wood/coherence/room feedback. Reconcile existing evidence against applicable Stage11/completion gates; use `docs/INDEX.md` only to locate contracts needed for missing critical browser/real-PostgreSQL checks. Fix only concrete MVP playability/privacy/state/recovery regressions, using TDD and focused independent review. Preserve qualifications, update the checkpoint, commit/push verified work and stop. Do not mark Stage11 complete before human and applicable critical gates pass.

Back/wood integration is unapproved. Preserve guest auth/revision1.3 results and privacy/replay/durability/recovery guarantees. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification remain deferred. No automatic Stage12/deployment advancement.

## Environment

Node26.13.1/npm12.2.2; known disposable PostgreSQL18 `penky-shell-test`, loopback127.0.0.1:55434, DB `penky_shell_test`. Serial runners only. Last explicit stop succeeded: **Exited(0)**; not rechecked for this documentation refresh. Inherited anonymous volume/tmpfs means **stop does not prove erasure**. Reconfirm [disposal safety](docs/postgres.md) before another runner. Development stays loopback-only.
