# Historical documentation router

**Class: historical evidence router.** These files retain prior scopes, requirements, approvals, investigations, measurements, failures and review outcomes. They do **not** authorize implementation or describe the current system unless confirmed by a current owner. Old “next/stop/pending”, unchecked tasks and candidate limits describe their checkpoint. Do not concatenate these archives into a startup context.

Current requirements/status: [roadmap](../../IMPLEMENTATION_PLAN.md), [stage specifications](../INDEX.md#stage-specifications), [contract index](../INDEX.md#current-architecture-and-contracts). Current scoped verification: [Stage10 acceptance](../stage-10-acceptance.md), [coverage index](../rule-test-matrix.md). Complete approved rules/scenarios remain at their original paths.

## Archive owners

| Document | Purpose / owner | Read only when | Classification |
| --- | --- | --- | --- |
| [Implementation history](implementation-history.md) | Original plan through completed Stages1–10, dependencies/exit criteria, approvals, changed-file inventories and recorded gates | Trace a completed requirement or a specific regression; search its stage/increment heading | Historical, not active instructions |
| [Browser verification](browser-verification.md) | Relocated browser per-increment counts, fixtures, review fixes, measurements and failed/skipped outcomes | Need the precise trust/verification boundary of a named old UI case | Historical supporting evidence |
| [Coverage verification](coverage-verification.md) | Relocated capture/bot and Stage8/9 coverage/gate chronology, including superseded status inventories | Need provenance of a coverage claim or failed prior gate | Historical supporting evidence |
| [Architecture/transport evidence](architecture-and-transport-history.md) | Superseded architecture scope, capture migration/root cause/candidates, host/transport verification and old Stage10 checkpoint | Need a specific approved migration's context or past experiment; do not restart settled investigations | Historical supporting evidence |

Sources are the named files at commit `9de7104`; Stage10 acceptance implementation is `d795539`. Relative Markdown links were rebased when relocated; source-relative inline code paths still name repository paths. Future Stage11/11a/12 bodies and global milestone/completion requirements were extracted unchanged into `docs/stages/`, **not** silently archived as completed work. The [documentation audit](../documentation-audit.md) records preservation checks and size/context estimates.

Historical numbers are nonadditive snapshots. An older exclusion such as “UI not implemented” does not negate later shipped behavior; an older passing slice does not prove manual/native/fleet acceptance. Retain failed-run qualifications with their evidence. Approved normative decisions remain owned by the current decision register/ADR and focused contracts; archives are provenance, not competing authorities.
