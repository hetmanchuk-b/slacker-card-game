# Documentation index

**Owner:** documentation routing, classification and ownership. This index is not another specification or progress journal. Change the owning document once; link it elsewhere instead of copying gate counts, requirements or histories.

## Progressive loading

1. Read [the checkpoint](../HANDOFF.md), user task and live Git status; identify the objective/approval boundary.
2. Use [the roadmap](../IMPLEMENTATION_PLAN.md) to identify the active/planned stage; read its detailed specification, not completed-stage diaries.
3. Select the relevant contract below. Search headings/symbols/callers before reading large files; read complete specifications when correctness requires it.
4. Read only relevant source/tests. Use historical evidence only for a concrete regression or provenance question, not to discover today's next action.
5. Delegate a bounded question with paths, constraints and expected findings, not the entire conversation or plan. [AGENTS.md](../AGENTS.md) owns execution/delegation rules.

**Classes:** authoritative = approved requirements/guarantees; active = current status or working contract; evidence = scoped verification, not universal certification; historical = superseded chronology, never active instructions. A completed stage's requirements remain approved, but its old “next/stop/pending” directives do not.

## Start here

| Document | Purpose / owner | When to read | Class |
| --- | --- | --- | --- |
| [HANDOFF.md](../HANDOFF.md) | Replaceable current checkpoint, blockers, next action | Fresh session or interruption | Active |
| [IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md) | Stage status/index, dependencies and approval gates | Identify task scope; do not derive interfaces here | Active roadmap |
| [AGENTS.md](../AGENTS.md) | Working practices and project invariants | Before repository work; shared child constraints | Active instructions |
| [README.md](../README.md) | Project purpose, stack, practical setup/commands | Environment onboarding, not design history | Active entry point |

## Stage specifications

| Document | Purpose / owner | When to read | Class |
| --- | --- | --- | --- |
| [Stage11](stages/stage-11.md) | Accepted/closed MVP shell requirements and retained regression/evidence boundaries | Concrete regression or acceptance provenance; do not reopen completed increments by default | Authoritative; approved MVP closed |
| [Table presentation](table-presentation.md) | Stage11 approved visual/interaction specification, P1–P6 decisions, cosmetic tuning latitude and drag-preview guarantees | An explicitly authorized Stage11 increment; design approval is not implementation permission | Authoritative approved presentation specification; 11.1 complete |
| [Stage11a](stages/stage-11a.md) | Preserved post-MVP result/minigame requirements, approved parameters and unresolved gates; not an MVP dependency | Only relevant post-game planning/decision work | Authoritative post-MVP, partially decision-gated |
| [Stage12](stages/stage-12.md) | Ordered preparation/deployment/real-playtest plan and approval gates | Local preparation; stop between increments; no public deployment | Authoritative; preparation active |
| [Stage12 network proposal](stages/stage-12-network-proposal.md) | Concrete12.1c app packaging/reachability scope, later trust boundary and outstanding CI signal | Review/approve next bounded implementation; no tunnel activation | Proposal; implementation approval pending |
| [Completion gates](stages/completion-gates.md) | MVP milestones and concise release checklist; preserved post-MVP obligations | Scope/exit review for a remaining stage | Authoritative cross-stage |

## Gameplay and decisions

| Document | Purpose / owner | When to read | Class |
| --- | --- | --- | --- |
| [Game rules](game-rules.md) | Complete approved gameplay revision1.4, including explicit future questions/parameters | Rule-affecting task; full relevant context, not excerpts that hide exceptions | Authoritative; future portions gated |
| [Scenarios](game-scenarios.md) | Complete worked scenarios and approved expected consequences | Gameplay/acceptance work; pair with rules | Authoritative examples |
| [Decision register](open-decisions.md) | D001–D014 approval scope/amendments; route open revision1.4 questions | Check a rule/design decision or contradiction; don't infer new approval | Authoritative decisions |
| [Capture ADR](transport-capture-adr.md) | Approved immutable ownership, timing, accounting, lifetimes and adopted bounds | Capture/publication/resource change or relevant regression only | Authoritative approved architecture |

Rules express approved product behavior, not automatic shipped status. The MVP explicitly retains executable revision1.3 results; gated Stage11a and associated revision1.4 changes are post-MVP, not release prerequisites. A historical decision's narrow original scope does not undo its recorded later amendments.

## Current architecture and contracts

| Document | Purpose / owner | When to read | Class |
| --- | --- | --- | --- |
| [Architecture](architecture.md) | Current module/data-flow map and cross-module invariants/constraints | Interface/seam design; overview then relevant heading | Active authoritative architecture |
| [Runtime](runtime.md) | Serialization, timers/presence, admission/receipts, memory, subscriptions, recovery | Runtime/runner/queue or timer interaction | Active authoritative contract |
| [History](history.md) | Actions, branches, rollback/closure/audit, snapshots/replay and owner selectors | Persistence/recovery/history/rollback work | Active authoritative contract |
| [PostgreSQL](postgres.md) | SQL/migrations/frames/recovery limits and disposable DB operations | Storage changes or actual DB commands; heed safety first | Active contract + operations |
| [Lobby persistence](lobby-persistence.md) | Retained chat/context and atomic old/new-game handoff/receipts | Lobby/chat/successor storage | Active authoritative contract |
| [Guest/named access](guest-access.md) | Guest/name-PIN credentials, cookie rotation/revocation/throttling, stable seat/owner binding and admission/acceptance transactions | Identity/lobby security, expiry/revocation | Active authoritative contract |
| [Protocol](protocol.md) | Exact external DTOs, validators, safe envelopes, staleness/retry responsibilities | Wire input/output or client decoder | Active authoritative contract |
| [Transport](transport.md) | HTTPS/socket authentication/origin, admission, ordered-or-reset delivery and bounds | Network, reconnect, auth/receipt/overflow behavior | Active authoritative contract |
| [Browser client](browser-client.md) | Identity/workflow/card/drag/procedure/history/reset privacy and local HTTPS setup | UI/presentation integration; read relevant interaction headings | Active authoritative contract + operations |
| [Production operations](deployment.md)    | Local HTTPS launcher, private persistent Compose storage, Windows secret/init/migration/backup/isolated-restore runbook and pending app/tunnel trust | Production preparation only; no public exposure before approval | Active operations                          |

Do not shorten these contracts merely to fit a context budget. A module's non-goal means another implemented module owns it; it does not imply the whole system lacks the feature. Component origin-stage labels are provenance. Preserve behavior and use section-based reads.

## Coverage, evidence and audit

| Document | Purpose / owner | When to read | Class |
| --- | --- | --- | --- |
| [Two-player playtest](evidence/two-player-playtest/README.md) | Explicit owner-approved temporary deployment, public smoke, rollback-test synchronization and operation limits | Current playtest evidence; not formal release or general proxy-trust approval | Supporting deployment evidence |
| [Rule/test matrix](rule-test-matrix.md) | Complete spec/scenario-to-test index, real versus fixture boundaries | Acceptance planning, regression test selection and coverage updates | Current supporting index |
| [Stage12.1b storage evidence](evidence/stage-12-private-storage/README.md) | Private Compose rehearsal, repository/audit checks, independent review and historical evidence qualifications                | Verify storage/operator scope; not application connectivity or deployment readiness                    | Supporting increment evidence            |
| [Stage10 acceptance](stage-10-acceptance.md) | Final executed gates, genuine seed/multi-match/burst metrics, failed-run diagnoses and exclusions | Verify Stage10 claims or bounded operational evidence | Supporting acceptance evidence |
| [Stage11.2 acceptance](stage-11-2-acceptance.md) | Read-only static table scope, executed gates, failed runs, review fixes and exclusions | Verify static presentation claims; not full Stage11 or native/manual certification | Supporting increment acceptance evidence |
| [Stage11.3 acceptance](stage-11-3-acceptance.md) | Raycast/native click equivalence, shared contact cohort, gates and review fixes | Verify that click increment's input/reset/privacy claims | Supporting increment acceptance evidence |
| [Stage11.4 acceptance](stage-11-4-acceptance.md) | Mesh deck drag/native hand previews, gates and graphics-loss review fix | Verify that input increment's drag/preview/reset/privacy claims | Supporting increment acceptance evidence |
| [Stage11.5 acceptance](stage-11-5-acceptance.md) | Back-only post-commit dealing motion, gates and reviewed lifecycle/head-matching fixes | Verify that dealing increment's motion/reset/privacy claims | Supporting increment acceptance evidence |
| [Stage11.6 acceptance](stage-11-6-acceptance.md) | Committed public-play motion, actor-only rejection settling, current gates and review | Verify play/return/reset/privacy claims; not remaining motion types or completed Stage11 | Supporting increment acceptance evidence |
| [Stage11.7 acceptance](stage-11-7-acceptance.md) | Committed manual/automatic bottom-pickup groups, recipient-only overlay faces, current gates and review | Verify pickup/round/reset/privacy claims; not completed Stage11 or final assets | Supporting increment acceptance evidence |
| [Stage11.8 acceptance](stage-11-8-acceptance.md) | Committed legal stump-opening motion, owner-only face/opponent back, D002 no-motion boundary and current gates/review | Verify opening/source/reset/privacy claims and failed-run qualifications; not completed Stage11 | Supporting increment acceptance evidence |
| [Stage11.9 acceptance](stage-11-9-acceptance.md) | Completed penalty-transfer groups, donor/recipient-only faces, source-only penalty baselines and current gates/review | Verify reservation/transfer/reset/privacy claims and failed-run qualifications; not completed Stage11 | Supporting increment acceptance evidence |
| [Stage11.10 acceptance](stage-11-10-acceptance.md) | Committed public-stack discard proof, back-only grouped cue, fixed-target/empty-pickup distinctions and current gates/review | Verify discard/reset/privacy claims and evidence qualifications; not final assets or completed Stage11 | Supporting increment acceptance evidence |
| [Documentation audit](documentation-audit.md) | Migration inventory/sizes, preservation checks and context estimates | Review this reorganization, not ordinary development | Supporting migration evidence |
| [Archive router](archive/README.md) | Completed-stage/history ledger directory and source provenance | Only a concrete old requirement, gate or regression question | Historical evidence router |

[Archive entries](archive/README.md#archive-owners) explain each historical file's purpose and read trigger. They retain failed/partial runs and old proposals without turning them into today's commands. No archive is part of the default startup bundle. `.pi/` and global agent configuration are outside this migration.
