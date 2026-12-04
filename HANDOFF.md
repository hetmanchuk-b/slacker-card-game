# Penky — fresh-session handoff

## Objective and boundary

**MVP-03a is technically verified/reviewed; stop before MVP-03b.** The user authorized60000ms penalties and explicitly waived compatibility with obsolete unreleased10-second development histories. The former compatibility approval blocker is resolved, not a reason to add legacy readers or repeat that investigation.

The [roadmap](IMPLEMENTATION_PLAN.md#ordered-remaining-increments) owns order/status, [Stage11](docs/stages/stage-11.md) owns concise requirements and [shared gates](docs/stages/completion-gates.md) owns acceptance. [MVP-03a evidence](docs/evidence/stage-11-shell-wip/penalty-60s/README.md) owns current behavior, TDD/review, failed runs and data incompatibility. Whole-shell/Stage11 acceptance remains open.

## Current implementation and preserved work

Task began on clean `main` at `6d555a3`, matching upstream. No unrelated `.pi/` work was present or touched. This increment changes the penalty start duration to60000ms, the client penalty-only timer bound, the current history archive version and affected tests/contracts. No UI-overlay implementation, new event field, configuration framework, dependency, SQL or outer frame/state/cache/checkpoint format change.

**History archive v2 is the only supported version; v1 is rejected by both recovery paths.** No legacy reader, compatibility migration or saved-data conversion exists. Existing development v1 matches cannot recover and may require a separately approved match/lobby-data reset or fresh games/lobbies. No existing accounts, databases, lobbies or matches were deleted/reset. Preserve this warning before any future destructive operation.

Current-format replay and snapshot recovery agree. Immediate all-answer completion, last-card/stump/refusal restrictions, private stationary reservations until atomic transfer, exact authoritative expiry, nested timer suspension, disconnect/restart/reconnect, rollback and branch fences remain. Claim/withdrawal/replacement/reveal timers are unchanged; browser countdown remains display-only.

MVP-01 automatic entry and accepted MVP-02c name/PIN flows remain intact. [Auth human-correction evidence](docs/evidence/stage-11-shell-wip/player-auth-client/human-corrections/README.md) owns prior launcher/identity/privacy qualifications; face/flicker acceptance remains bounded, not wood/coherence/whole-shell acceptance.

## Executed verification

- Test-first: engine3 red failures →6/6 pass; archive-version regression1 red →10/10 pass; client60000ms fixture3 red failures →green.
- Final `npm run check`:589 Node passes/18 explicit DB skips; format/lint/types and both builds passed. Existing>500KB bundle warning remains.
- Full real PostgreSQL/HTTPS suites:232 passes/2 optional skips. The initial tool caller timed out while its runner continued; the process was awaited to completed results before the next mutating workload.
- Final relevant browser gate:35/35 passed across penalty/native/graphical/private-transfer, claims, withdrawal, rollback and presence with real/projected distinctions retained. Earlier32/35 and focused2/3 failures are preserved in the evidence. Two local-clock test assumptions were corrected; the eight-seat claim disconnect has no independently diagnosed production cause despite a passing probe and final full gate. Do not claim a universal transport fix.
- Independent read-only review found no issues; reviewer ran no tests. Documentation link/diff checks passed. No full-stage/human visual acceptance is claimed.

## Environment and exact next step

A fresh isolated PostgreSQL18 container `penky-mvp03a-test`, database `penky_mvp03a_test`, loopback127.0.0.1:55435 supplied verification. It is now stopped (`Exited(0)`); its anonymous volume remains. Existing stopped `penky-shell-test` and unrelated containers/storage were not started or changed. No test/app/dev writer remains. Reconfirm [disposable DB safety](docs/postgres.md) before future mutating tests and serialize workloads; stopping is not erasure.

Wait for separate authorization of **MVP-03b centered penalty responses**, using existing60000ms timer/commands and approved names. Then MVP-04 public-card placement/readability →05 wood →06 central final-dealt-card reveal →R4/R7 current-tree/human acceptance. Preserve D002/lifetime/privacy and accessible alternatives for06. No automatic Stage11a/release, Chat restoration, account recovery, physical-device/private-LAN HTTPS or expanded certification work.
