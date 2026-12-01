# Shared milestones and completion gates

**Class:** Active cross-stage acceptance requirements. **Owner:** shared milestones and MVP checklist; the [roadmap](../../IMPLEMENTATION_PLAN.md) owns status/order. The playable-MVP product amendment supersedes the former mandatory11→11a→12 release chain. No checkbox below is a completion claim.

## Milestones

| Milestone | Stages | Demonstrable result |
| --- | --- | --- |
| A — Rules engine | 1–5 | Deterministic core rules and punishments |
| B — Recoverable runtime | 6–7 | Correct timers, durable branches, restart and rollback |
| C — Functional online game | 8–10 | Multiplayer, chat, history, reconnect and bots |
| D — Playable coherent shell | 11 MVP scope | Readable, stable, fullscreen tabletop with practical controls |
| E — MVP release | 12-MVP after D | Secure deployment and real multiplayer playtest; **no11a dependency** |
| Post-MVP | 11a, deferred11/12 work | Revision1.4 minigame/results, final polish and expanded hardening |

## MVP acceptance checklist

- [ ] Real guests can create a room, share/join it, agree terms and start; current guest/session-to-seat authority remains secure.
- [ ] A full match and successor match work through the current UI with revision1.3 results. Core rules and intended punishable actions remain available; procedures/results are understandable.
- [ ] Current2/4/8-seat desktop/narrow checks demonstrate readable cards/state, stable presentation, reachable controls and large-hand access. Practical keyboard/HTML fallback and reduced motion remain usable; no disruptive known flicker. Human running-game review confirms coherent styling, natural-looking wood, comfortable/intuitive card interactions and immersive wooden-table/fullscreen presentation. Existing assets are acceptable if they meet that baseline; replacement and pixel-perfect art are not mandatory.
- [ ] Hidden information remains private in live views, errors, reconnect, logs and history/rollback; no known critical security defect remains.
- [ ] Existing deterministic replay, atomic persistence, receipts, branches, randomness, timers, rollback, reconnect and recovery guarantees remain intact; ordinary interruption/rejoin works without duplicate actions or stale UI.
- [ ] Fresh repository checks and applicable critical multiplayer/browser/real-PostgreSQL gates pass on the release candidate. Retain all existing tests; reuse valid unchanged evidence and explicitly list skips/fixtures/unavailable checks. Any critical privacy/state/recovery regression blocks release.
- [ ] Secure basic deployment verifies TLS, credential/origin controls, restricted/redacted data/logs, migrations, backups/restore, health and graceful restart/recovery; development/test fixtures are not exposed.
- [ ] A real manual multiplayer playtest on the intended deployment completes a match, interruption/rejoin and another match; bounded checks cover house rules, deliberate violations, procedures, withdrawal, bots and rollback. Record findings and fix release-critical issues.
- [ ] Documentation/coverage match shipped scope, deferred work is explicit, focused review findings are settled and release approval is recorded.

Supported2–8-seat engine/match evidence remains valid within its recorded boundaries;2/4/8 presentation checks do not shrink supported player counts. The checklist requires critical integration evidence, not a new exhaustive certification campaign.

## Preserved post-MVP obligations

- Every approved future rule/scenario eventually receives executable coverage or a documented manual social-rule check. Existing core coverage remains mandatory; future revision1.4 rules are not MVP behavior.
- Stage11a's confirmed strike/dodge/count/multiple-loser rules and revision1.4 outcomes remain specified and decision-gated, **not MVP exit checks**. Its future next-match gate does not apply to the current successor flow.
- Physical-device testing/private-LAN HTTPS, comprehensive cross-browser and expanded accessibility certification, extra fleet-scale stress, speculative optimization and nonessential effects are deferred, not passed.
- Approved additional deferrals: mandatory final-art replacement/optional dimensional perfection and new exhaustive scenario/fuzz/capacity campaigns beyond existing evidence and critical regression gaps. The required visual baseline above is not deferred. Do not disable tests or waive concrete defects to fit the MVP.
