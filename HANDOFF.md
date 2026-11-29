# Penky — current checkpoint

**Purpose:** replaceable session state. Requirements/evidence belong to linked owners, not an accumulating journal.

## Status and baseline

Stages1–10 remain complete within their approved acceptance scope. This increment began at `6e82975` with a clean working tree. Use `git log -1` / `git status --short` for publication/current work. `.pi/` and global agent configuration remain out of scope.

**Bounded increments 11.1–11.3 are complete:** approved design, static foundation and click equivalence. The continuation request authorized the next dependency-ready slice. Stage11 as a whole is not complete; Stage11a/12 have not started. Current executable repetition results remain revision1.3.

## Delivered boundary and next step

[Table presentation](docs/table-presentation.md) owns approved P1–P6 and cosmetic tuning latitude. Deck/own-stump mesh clicks now use existing `GameConnection` methods; own hand-tray buttons remain HTML sources using `CardDrag`, not hand meshes. Original native controls remain available. Small/obscured/unpainted targets fail closed, with mouse/pen 24px and touch 44px minima; the confirmed lobby spans the main grid width. No turn/beat/stump-right solver or new server contract was added.

`GameConnectionView` cancels native and mesh input before every publication. `TableClick`/`useTableClick` implement click-only capture/cancellation; mesh admission also reserves the contact through `CardDrag.hold()` so mixed sources share cohort blocking and native trailing-click suppression. Do not fork that coordination or assume mesh dragging is already implemented.

[11.3 acceptance](docs/stage-11-3-acceptance.md) owns current gates, red runs, review fix and limits; it links [11.2 static evidence](docs/stage-11-2-acceptance.md). Provisional art is not final licensed artwork or completed visual acceptance.

**Next dependency-ready increment: 11.4 mesh drag equivalence and approved cosmetic pointer preview. Stop here; obtain authorization for that bounded slice.** Preserve existing CardDrag threshold, contact/click suppression, publication/reset fencing, privacy and exact command counts. No movement animations, final assets or Stage11a work should be combined into it.

## Verification and remaining gates

Normal `npm run check` passed (557 Node passes, 9 DB skips), full Chromium HTTPS/PG browser gate 108/108, dedicated PostgreSQL 219 passes/2 optional capacity skips. Independent review's P1 mixed-source takeover was reproduced with actual CDP touch, fixed through shared contact admission, and closed on focused follow-up. No transport deadline, quota or assertion was loosened.

All mutating checks used a task-created isolated tmpfs DB serially, never an inherited/shared database. Future DB checks still need confirmed disposability. Build retains a large client-chunk warning. Human/native touch/assistive-technology/other-engine acceptance is unverified. [Stage11 requirements](docs/stages/stage-11.md) and [shared completion gates](docs/stages/completion-gates.md) remain applicable; 11.3 does not complete Stage11 or milestone D. The final task report records commit/push and environment cleanup.
