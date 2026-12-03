# Penky — fresh-session handoff

## Objective and Git state

Finish the approved **playable, visually coherent online multiplayer MVP**, one bounded increment at a time. Follow `AGENTS.md`, the [roadmap](IMPLEMENTATION_PLAN.md), [Stage11](docs/stages/stage-11.md), [presentation contract](docs/table-presentation.md) and [completion gates](docs/stages/completion-gates.md).

This checkpoint implements approved **penalty dim/prompt and eligible donor hand-click response only**, based on `ddc1b10` on `main`. Publication commit/result is reported in the continuation's final response; confirm using live Git status/log. No unrelated work was present at entry. Keep `AGENTS.md`, `.pi/` and global configuration untouched.

## Verified progress

- Default graphical penalties show a nonmodal prompt and slight pointer-transparent background dimming, leaving the foreground hand accessible. Eligible unanswered donors can click/emulated-touch/Space/Enter an own-hand card using the existing penalty response. Ordinary deck/stump/play remain blocked; native Procedures retains select/submit/refusal.
- Existing live-view/deadline/busy/client guards, last-card/empty-hand/closed-stump restrictions, explicit refusal, reservations until server completion and privacy remain. No rule/protocol/persistence/dependency change, automatic response or optimistic transfer.
- Review's P1 narrow prompt/private-peek overlap was reproduced and fixed: one existing feedback surface shares the prompt scroll area, preserving current disclosure dismissal/lifetime/no replay. Rendered instruction contrast and recipient/responded wording were corrected test-first; independent focused follow-ups found no remaining issues. Reviewers executed no checks.
- Final `npm run check` passed format/lint/types, **579 Node passes/9 DB skips** and both builds. Client JS1065.27KB/gzip267.89KB retains the>500KB warning; no speculative optimization.

[Penalty evidence](docs/evidence/stage-11-shell-wip/penalty-hand/README.md) owns seven new tests, six captures, red/green/review fixes and real-versus-fixture boundaries. Prior [Chat exclusion](docs/evidence/stage-11-shell-wip/chat-exclusion/README.md), [face integration](docs/evidence/stage-11-shell-wip/variant-a-faces/README.md) and [committed-table continuity](docs/evidence/stage-11-shell-wip/committed-table/README.md) remain valid within their recorded qualifications. The user accepted **face appearance and reported flicker** after `9c6eb41`; do not reopen without concrete regression evidence. Default Chat stays excluded; legacy Chat-specific suites remain explicitly isolated, not default-MVP coverage.

## Verification limits / blockers

- Broad affected browser selection **101/102 passed**, including all78 table tests. One native penalty timeout case failed a page-wide timer selector: attention and penalty details both already exposed that status. Scoped assertions retain pause/frozen/remainder/expiry/transfer checks. Final focused22/22 passed after contrast/selector fixes; final copy/capture-readiness update passed all10 penalty/native cases. **No clean final102-case gate is claimed.**
- The new real HTTPS/PostgreSQL test deals through the UI and verifies hand reservation before authoritative completion. Arranged restrictions/reset/expiry/layout cases remain engine/projector fixtures. No physical-device/other-engine certification.
- Human penalty usability and broader interaction/wood/coherence/room/whole-shell acceptance remain pending. R4/R7/12 critical gates, deployment/recovery and real manual multiplayer remain incomplete. No standalone destructive DB, whole-browser/bootstrap/full-match/successor gate was newly run. Prior Chat46-case/8-seat disconnect and earlier85-case qualifications remain in their evidence reports, not resolved by this increment.

## Exact next approved step

**Bounded coherent-shell acceptance reconciliation (R3b/R4), not another invented feature.** Obtain human running-game penalty/hand-interaction and whole-shell/wood/coherence/room feedback. Reuse existing accepted face/flicker and scoped layout/input/resource evidence; use `docs/INDEX.md` to locate only contracts needed for missing critical browser/real-PostgreSQL gates. Address only concrete MVP playability/privacy/state/recovery regressions. Keep test-composition distinctions and failed-run qualifications explicit; do not mark Stage11 complete while human/applicable critical gates remain open. Verify/review/update checkpoint/commit/push, then stop at the agreed bounded increment.

Back/wood integration is unapproved; do not regenerate assets or redesign the renderer/camera. Keep guest auth/revision1.3 results and privacy/replay/durability/recovery guarantees. Stage11a/revision1.4, username/PIN, physical-device/LAN and expanded certification stay deferred. Stage12/deployment follows Stage11 MVP acceptance, not automatic continuation.

## Environment

Node26.13.1/npm12.2.2. Confirmed known disposable PostgreSQL18 `penky-shell-test`: loopback127.0.0.1:55434, DB `penky_shell_test`, fixture credentials. All runners serial. One later red test initially encountered the already-stopped container; after restart actual red/green and final gates ran, then explicit stop succeeded. Final status **Exited(0)**. Inherited anonymous volume/tmpfs means **stop does not prove erasure**. Reconfirm [disposal safety](docs/postgres.md) before another runner; no unrelated database/container was used or removed. Development stays loopback-only.
