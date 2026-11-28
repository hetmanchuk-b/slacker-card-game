# Documentation/context migration audit

**Class: supporting migration evidence, not runtime instructions.** Scope: project Markdown at repository root and under `docs/`, baseline `9de7104` (Stage10 acceptance `d795539`). Dependencies, generated/build/test artifacts and installed agent-skill metadata are excluded. `.pi/` is explicitly excluded: its contents/references were not audited or changed. No global configuration, application source, tests, dependencies, gameplay or architecture decisions changed.

## Findings and ownership changes

- The old1,263-line plan mixed the initial baseline, completed Stages1–10, old “next/stop” prompts, inventories, failed experiments and future requirements. Unqualified statuses contradicted later completion. It was too costly to use as a startup document or forward to a child.
- README repeated most of that chronology and ended with obsolete integration exclusions. It now owns only purpose/status, stack, setup/commands and entry links; interfaces belong to architecture/contract owners.
- HANDOFF duplicated acceptance metrics, resolved failures and temporary-log inventories. It is now a replaceable checkpoint, linking the complete unchanged Stage10 report; its prior unique artifact/measurement details are preserved in the architecture/transport ledger.
- Browser and coverage documents mixed current behavior/requirement tables with per-increment test totals and next-step histories. Diaries moved intact to two clearly historical ledgers. Complete current interaction/privacy contracts and both specification/scenario coverage tables remain at their stable paths. General “UI pending”/“bot memory not implemented” claims were corrected using completed-stage evidence; per-fixture exclusions remain scoped.
- Architecture contained obsolete global “not externally playable” scope, old capture candidates and deferred publishers despite completed later sections. Its current overview names owners; detailed normative constraints remain. Runtime/protocol/host/storage tense now distinguishes implemented adapters from a private library's non-goals. Approved timing/ownership text, decision bodies, determinism, atomic consequences, timer/storage/identity and repetition constraints were not shortened away.
- No redesign was inferred from the audit. Stage11/11a/12 remain unimplemented; revision1.4 product approval is distinguished from shipped revision1.3 repetition outcomes. D001–D013 are approved records, not new tasks; remaining §16.5 questions stay decision-gated.

The [index](INDEX.md) owns routing/classification; the short [roadmap](../IMPLEMENTATION_PLAN.md) owns status/dependencies; [stage files](INDEX.md#stage-specifications) own remaining requirements; focused contracts own behavior; [the test matrix](rule-test-matrix.md) owns coverage routes; acceptance reports own executed evidence; [archives](archive/README.md) own chronology. No archive or full large contract is a mandatory startup input. Small focused contract files were not fragmented merely to reduce size.

## Size inventory

Byte sizes and line counts are measured file data, not model context usage. Token counts are **estimates**, rounded Unicode characters/4 after LF normalization, not a tokenizer measurement or billing claim. This heuristic can differ materially for Ukrainian, code, tables and long paths. Before byte sizes are the task-start working files; before normalized text is from `9de7104`. After sizes are the final migration files. Labels/owner pointers can make a contract slightly larger: correctness and meaningful disclosure take priority over numeric targets.

| Document | Bytes before → after | Est. tokens before → after | Lines before → after |
| --- | ---: | ---: | ---: |
| `AGENTS.md` | 7,468 → 8,557 | 1,864 → 2,137 | 56 → 47 |
| `README.md` | 31,458 → 4,433 | 7,819 → 1,107 | 167 → 62 |
| `HANDOFF.md` | 8,882 → 3,965 | 2,217 → 989 | 73 → 31 |
| `IMPLEMENTATION_PLAN.md` | 260,821 → 6,406 | 64,801 → 1,588 | 1263 → 45 |
| `docs/architecture.md` | 57,564 → 59,913 | 14,309 → 14,963 | 281 → 301 |
| `docs/browser-client.md` | 57,077 → 38,445 | 14,200 → 9,602 | 234 → 205 |
| `docs/game-host.md` | 20,314 → 20,182 | 5,074 → 5,041 | 75 → 75 |
| `docs/game-rules.md` | 49,417 → 49,417 | 6,882 → 6,882 | 407 → 407 |
| `docs/game-scenarios.md` | 28,045 → 28,045 | 4,066 → 4,066 | 326 → 326 |
| `docs/guest-access.md` | 14,538 → 15,146 | 3,632 → 3,784 | 67 → 71 |
| `docs/history.md` | 16,438 → 16,916 | 4,106 → 4,225 | 81 → 83 |
| `docs/lobby-persistence.md` | 10,378 → 10,768 | 2,592 → 2,690 | 33 → 35 |
| `docs/open-decisions.md` | 19,000 → 19,877 | 4,697 → 4,908 | 133 → 137 |
| `docs/postgres.md` | 15,256 → 15,998 | 3,812 → 3,998 | 105 → 109 |
| `docs/protocol.md` | 25,708 → 26,450 | 6,420 → 6,605 | 147 → 149 |
| `docs/rule-test-matrix.md` | 71,362 → 21,241 | 17,756 → 5,300 | 264 → 91 |
| `docs/runtime.md` | 31,750 → 32,345 | 7,930 → 8,079 | 163 → 165 |
| `docs/stage-10-acceptance.md` | 10,429 → 10,429 | 2,606 → 2,606 | 91 → 91 |
| `docs/transport-capture-adr.md` | 19,067 → 10,277 | 4,765 → 2,568 | 90 → 63 |
| `docs/transport.md` | 49,242 → 43,147 | 12,302 → 10,779 | 221 → 203 |

### New navigation, specifications and archives

| New document | Bytes | Est. tokens | Lines |
| --- | ---: | ---: | ---: |
| `docs/archive/architecture-and-transport-history.md` | 34,724 | 8,672 | 204 |
| `docs/archive/browser-verification.md` | 20,844 | 5,189 | 94 |
| `docs/archive/coverage-verification.md` | 51,690 | 12,910 | 197 |
| `docs/archive/implementation-history.md` | 252,604 | 63,070 | 1190 |
| `docs/archive/README.md` | 3,022 | 753 | 18 |
| `docs/documentation-audit.md` | 14,331 | 3,541 | 104 |
| `docs/INDEX.md` | 7,631 | 1,906 | 69 |
| `docs/stages/completion-gates.md` | 2,138 | 530 | 28 |
| `docs/stages/stage-11.md` | 2,169 | 541 | 25 |
| `docs/stages/stage-11a.md` | 4,677 | 1,166 | 38 |
| `docs/stages/stage-12.md` | 2,228 | 556 | 26 |

### Reading-set totals

| Set | Before bytes / est. tokens | After bytes / est. tokens | Interpretation |
| --- | ---: | ---: | --- |
| Four root entry documents | 308,629 / 76,701 | 23,361 / 5,821 | 92.4% fewer bytes; 92.4% lower estimated whole-file loading cost |
| Non-archived documentation | 804,214 / 191,850 | 475,131 / 110,157 | Includes full contracts, future specs and this audit; not a recommended startup bundle |
| All scoped Markdown (20 → 31 files) | 804,214 / 191,850 | 838,015 / 200,751 | 4.2% byte growth from preservation/routing metadata; not a token-saving claim for reading everything |

Measured root sizes include a 62-line README and 456-word checkpoint. The roadmap/agent-guide character heuristic sits slightly above the suggested token bands; those were guidelines, and retained approval/security detail takes precedence. Most savings come from avoiding completed histories and duplicated verification diaries, not compressing requirements.

Archives retain complete evidence, including failures and scoped exclusions, so total repository documentation need not shrink. Savings concern the **active reading set**, especially startup/delegation, rather than deleting history or shrinking authoritative specifications. Rules, scenarios and Stage10 acceptance are unchanged; the architecture overview intentionally adds navigation while preserving substantive contracts.

## Estimated context budgets

These are documentation/brief budgets, **not measured runtime token use**. Source/test/diff volume is task-dependent. Before figures distinguish a tempting whole-file/history load from a previously possible targeted read; old instructions did not require every full file. Never report these estimates as observed model billing or a guarantee.

| Workflow | Estimated recommended context | Before/interpretation |
| --- | --- | --- |
| Fresh main-agent session | About **6,620 tokens** for AGENTS + checkpoint + roadmap + complete router; less with selected router entries. README setup is optional (~1,107 extra). | Loading the four old root documents cost ~76,701 estimated tokens; that was a possible whole-file antipattern, not an old mandate. A previously targeted read could be much smaller. |
| Starting Stage11 planning | About **10,000–14,000 tokens** including main bundle, unchanged Stage11 (541)/global gates (530), architecture overview and relevant browser input/reset/privacy/rule sections. Source/tests are additional. | Avoid old whole-plan + whole-architecture + whole-browser loading. Detailed contracts still require full relevant context; no arbitrary hard cap is imposed. |
| Focused implementation delegation | About **3,600–4,900 documentation/brief tokens**, including shared AGENTS, Stage11 scope, a150–300-token brief and selected contract sections; roughly **6,000–13,000** with a task-dependent2–8k source/test slice. | Forwarding old plan + shared AGENTS alone would cost ~66,665 estimated tokens before source. This contrasts bad full-plan forwarding, not every historical delegation. |
| Focused independent review | About **4,000–8,000 tokens** including shared AGENTS, bounded brief, affected contract and a1–4k relevant diff/test slice; no transcript/history preload. | Same full-plan-forwarding risk avoided; final size depends on actual change, not a fixed test/review budget. |

These budgets exclude model/system/tool-schema overhead, conversation history and unselected documents. They are planning estimates, not enforced quotas or measured savings on a particular API call.

The new workflow does not require children to read the checkpoint/router/roadmap or complete conversation when their bounded brief already identifies the task. Give paths and relevant contract headings, approval/edit boundaries, expected concrete findings and verification expectations. Scouts return references rather than code dumps; reviewers inspect affected diff/contracts/tests; planners do not reopen settled investigations. Follow-up review is limited to changed areas unless evidence justifies broadening it.

## Preservation and verification

- The original plan was partitioned into its complete pre-Stage11 body plus Stage11, Stage11a, Stage12 and global milestone/completion sections. Completed history is preserved with only relative-link rebasing. All four remaining-stage/gate bodies compare **exactly after LF normalization** with the original slices; all checkboxes, dependencies, open questions, approval parameters and exit criteria are retained. New wrappers explicitly grant no implementation permission.
- `game-rules.md`, `game-scenarios.md` and `stage-10-acceptance.md` are unchanged. D001–D013 bodies are unchanged beneath the new register preface. Capture ADR timing and six ownership obligations are unchanged; only already-adopted quota numbers/timing tense replace old candidates in the current resource section, with original candidates retained historically.
- Original architecture determinism, base/scoped projection, timer, storage, guest identity, atomic consequence, claims/withdrawal and D001 repetition sections remain unchanged. Targeted edits elsewhere remove proven obsolete global status/tense, not guarantees.
- Every moved browser/coverage source range is retained intact (apart from rebased relative Markdown links), including failure/skipped-run and fixture qualifiers. Host/transport/capture checkpoint evidence and original HANDOFF are labeled historical. No old passing result is promoted into new acceptance.
- Local Markdown target/fragment links, moved references and old-plan dependencies were checked within scope, including archive links. Literal old plan references were reviewed: detailed stage/evidence references now route to their owners; generic roadmap references remain valid. External bookmarks and `.pi/` references were not audited.
- Source verification was limited to concrete existing interface symbols and command declarations where needed for accurate setup/architecture descriptions. Runtime tests/build/DB/browser gates were **not rerun** for this docs-only migration; their last executed results remain in the unchanged acceptance report. `git diff --check` and documentation-only staged-path checks are separate from runtime verification.
- One focused independent read-only review found **no issues** and returned **merge OK** for routes/ownership, future approval boundaries, capture guarantees and qualified context claims. Exact extraction/partition/link conclusions relied on the main agent's supplied verifier artifacts; the reviewer did not independently rerun those comparisons or runtime tests. Main-agent verification remains the executed evidence.

## Remaining boundaries

No known approved requirement was waived or silently resolved. Stage11 still needs visual/interaction and increment approval; Stage11a's §16.5 questions and Stage12's release/manual obligations remain open exactly as before. The underlying earlier Windows browser/worker crash cause is still unproven in the acceptance report, not newly diagnosed here. Historical/third-party external links and unknown bookmarks are not a promise of online availability.

Concurrent `.pi/` modifications appeared in Git metadata during this task. Their contents were not inspected, they were not altered/staged by this migration, and they must remain outside its commit. No other active task or broader agent configuration change is authorized.

## Recommended fresh Stage11 startup prompt

> Follow AGENTS.md. Read HANDOFF.md and the short IMPLEMENTATION_PLAN.md, then docs/stages/stage-11.md and docs/stages/completion-gates.md. Use docs/INDEX.md to select only the relevant current browser/input/reset/privacy and architecture sections; inspect the corresponding source/tests/callers. Stage10 is complete at d795539; do not repeat its investigations without concrete regression evidence. Propose one small dependency-ready Stage11 increment, including visual/interaction decisions, acceptance criteria, verification and risks. Preserve all existing work and the functional multiplayer contracts. Do not change gameplay, begin minigame work or implement Stage11 until I approve the proposal. Do not inspect or optimize .pi/ or global agent configuration.
