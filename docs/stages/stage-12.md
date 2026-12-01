# Stage 12 — MVP release and post-MVP hardening

**Class:** Active planned specification; implementation has not started. **Owner:** release requirements and exit criteria; [roadmap](../../IMPLEMENTATION_PLAN.md) owns order/status. This planning update does not authorize implementation or deployment.

## 12-MVP — secure playable release

**Depends on:** Stage11 MVP shell acceptance and completed1–10 guarantees. **Stage11a is not a prerequisite.** Keep guest authentication and implemented revision1.3 results; the current successor flow does not wait for a minigame.

### Essential regression and integration gates

- [ ] Reconcile existing rule/scenario, adversarial, concurrency, generated-history and mixed-match evidence against the release diff. Reuse valid evidence; do not restart completed investigations. Keep all existing tests and essential CI/security gates.
- [ ] Run fresh `npm run check` and applicable critical browser/real HTTPS–PostgreSQL gates on the candidate. Whole-shell regression includes create/join/consent, dealing/play, procedures/intended violations, results/successor, chat/history/rollback, reconnect/reset/fallback/privacy. Run destructive DB suites only on confirmed disposable storage, serially.
- [ ] Preserve checks for guessed handles, owner authorization, duplicate messages, stale branches and hidden information in payloads/logs/history. Preserve serialized final-play/claim, timeout/vote, replacement/reconnect and rollback/pending-command behavior. Add focused tests only for concrete missing critical evidence or regressions.
- [ ] Verify ordinary dropped connection/refresh, process restart, timer restoration and rollback/recovery without duplicate actions, stale private UI or state loss. Existing multiple-disconnection/post-result rollback evidence remains relevant; rerun affected boundaries, do not waive guarantees.
- [ ] Validate practical2/4/8-seat desktop/narrow shell usability and retain supported2–8-seat match evidence. Profile only if a concrete playability/resource problem warrants it; existing bounded8-seat evidence is not fleet certification.

### Secure basic deployment — required, not infrastructure expansion

- [ ] Inspect current build/launcher/configuration seams; provide the smallest sufficient production startup and operations path. A production launcher/configuration is not yet delivered by `npm run build`.
- [ ] Configure TLS/HTTPS/WSS, secure guest cookies/secrets, exact allowed origins, existing authorization/rate/resource limits and restricted DB/network access. Do not expose development/test fixtures or raw authority.
- [ ] Verify migrations, backup and restore procedure, health checks, graceful shutdown and restart/recovery on the intended deployment. Keep state/history/randomness access restricted and production logs redacted.
- [ ] Document deployment, configuration/secrets, operational recovery and existing setup/test commands. Do not introduce accounts, orchestration, fleet services or major dependencies without a concrete blocker and approval.

### Real human release acceptance

- [ ] Complete a real manual multiplayer playtest on the intended deployment: create/join, complete match, ordinary interruption/rejoin and another match. Include house rules, deliberate violations, procedures, withdrawal, bots and owner rollback in a bounded session or targeted follow-ups.
- [ ] Record players/environment/observations, resolve critical findings and retain nonblocking visual/usability backlog. Automation is not a manual playtest.
- [ ] Complete the [shared MVP checklist](completion-gates.md) and obtain release approval.

**MVP exit:** essential CI/integration gates pass, implemented revision1.3 gameplay is playable online, human acceptance and secure deployment/recovery are demonstrated, and no known critical privacy/security/state-integrity/recovery issue remains. Do not require cosmetic perfection or claim deferred certification.

## Post-MVP production hardening

Approved deferrals: comprehensive cross-browser/expanded accessibility certification; physical-device/private-LAN HTTPS work; additional fleet-scale stress/capacity expansion; speculative optimization and nonessential effects. Basic public-deployment TLS above is **not** the deferred private-LAN development setup.

Additional deferrals approved by the user, unless a concrete MVP blocker requires them:

- New exhaustive automation of every documented scenario through every layer; existing engine/scenario coverage and critical browser paths remain release gates.
- Expanded generated/adversarial fuzz campaigns beyond existing conservation, turn/N, replay, rollback and security suites, unless a concrete gap threatens correctness/security.
- Mandatory new8-seat profiling/capacity certification absent evidence of a playability/resource blocker. Preserve existing limits and tests.
- Additional observability/fleet infrastructure beyond essential health, redacted logs, backups and recovery operations.

Stage11a and associated revision1.4 outcomes remain a separate post-MVP feature with unresolved decisions, not a hardening task or silent result change. Expanded work requires its own bounded scope/approval; defer additions, not working functionality or coverage.
