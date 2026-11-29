# Stage 11 — detailed requirements

**Class:** Active stage specification; bounded increments 11.1–11.9 (approval, static foundation, click/drag equivalence, dealing/play/bottom-pickup/legal-stump-opening/penalty-transfer motion and rejected-play settling) are complete, not the stage exit. [Table presentation](../table-presentation.md) owns the approved design and tuning latitude; [11.9 acceptance](../stage-11-9-acceptance.md) records current transfer checks, review correction and failed-run qualifications, links earlier evidence and identifies remaining gates. **Owner:** this file owns the stage requirements/dependencies/exit criteria below; the [roadmap](../../IMPLEMENTATION_PLAN.md) owns current status. Consult [shared completion gates](completion-gates.md) and the [documentation index](../INDEX.md) for applicable contracts.

The following requirements were extracted from `IMPLEMENTATION_PLAN.md` at `9de7104`. Only the first checkbox has since been updated to record 11.1 user approval; the remaining full implementation/acceptance gates are unchanged and incomplete. The static/input/dealing/play/pickup/opening/transfer slices do not certify final layout usability, the remaining movement-animation types or stage-exit gates. Resolve open decisions through [the decision register](../open-decisions.md) and the referenced approved rules; never infer them from an archive.

---

## Stage 11 — Three.js table and interaction polish

**Depends on:** Stage 10 and a complete functional client.

- [x] Agree on the visual direction and interaction details before building final assets.
- [ ] Render a circular table for 2–8 seats with local-player orientation, private hands, stumps, deck, table stack, and discard pile.
- [ ] Implement raycast selection and drag gestures that reuse the existing command interface.
- [ ] Animate dealing, legal play, rejected card return, bottom pickup, penalty transfer, and discard.
- [ ] Make dealing actors observable without revealing hidden faces or adding forbidden turn hints.
- [ ] Ensure illegal own-stump peeking uses the same deliberate click semantics as the specification, not an unagreed confirmation mechanic.
- [ ] Handle rollback/resync by canceling stale animations and rebuilding from the latest authorized view.
- [ ] Reuse card assets/materials, manage GPU resources, resize correctly, and avoid unnecessary rendering while idle.
- [ ] Preserve accessible HTML controls for chat and procedures; support keyboard alternatives, touch, and reduced motion where practical.

**Exit criteria:** all previously working browser flows still pass; 2-, 4-, and 8-seat layouts are usable without secret leakage, duplicated commands, or animation-driven rules.

<!-- End of requirements originally extracted from the roadmap. -->
