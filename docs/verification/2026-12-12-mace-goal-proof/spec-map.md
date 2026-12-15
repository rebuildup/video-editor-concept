# Spec map — docs/concept/ cross-reference

Surveyed 2026-12-15 for video-editor-concept#513. Scope: `docs/concept/` at release-0-3-1 head (`c81dc85`).

## Document map

| Document | Role | Key terms / requirements |
| --- | --- | --- |
| `vision.md` | Product vision (frozen concept) | layer-first compositing, shared time axis, keyframes/graph editor, discipline vocabulary (コンポジション/レイヤー/プロパティ/キーフレーム/エフェクト/グラフエディター/マスク/マット/親子関係) |
| `product-definition.md` | Product definition | STRATA as layer-based compositing environment; scope vs. clip-editing tools |
| `information-architecture.md` | IA | workspace/panel information structure |
| `design-system.md` | Design system | tokens, semantic layers, component primitives |
| `visual-control-redesign/spec.md` (+ `acceptance.md`, `interaction-model.md`, `workspace-information.md`, `plan.md`, `future-concepts.md`) | v0.3.0 Visual & Control Redesign requirement | FR-xx acceptance rows, selected/focus/pressed state separation, 4 workspaces + index + catalog coverage |
| `modular-foundation/spec.md` (+ `contracts.md`, `acceptance.md`, `audit.md`, `plan.md`) | Modular foundation | standard contracts, independent features, MF-xx items, removal of legacy paths |
| `baseline-closure/spec.md` (+ `acceptance.md`) | v0.3.1 baseline closure | residual defect fixes tracked as BL-01〜BL-03 (row misalignment, floating badge, inspector surface inconsistency); issue-level tracking IDs like UP-08/09, SA-05 appear in issues (#518) not in the spec |
| `unified-production/spec.md` (+ `plan.md`) | Next requirement | production environment beyond baseline; explicitly out of patch scope |

## Term correspondence

- **層 / layer**: vision.md's first-class layer = modular-foundation's contract entities = mockups' `foundation/model.js` layer fixtures. The same term carries through spec → contract → mockup.
- **時間軸 / shared time axis**: vision.md §3 (viewer↔timeline same axis) ↔ visual-control-redesign workspace-information (viewer+timeline column pairing) ↔ mockups `foundation/` param/channel time model.
- **FR-xx / BL-xx / MF-xx**: each requirement area uses its own ID namespace — visual-control-redesign `acceptance.md` has FR-01〜12 rows, baseline-closure `spec.md` has BL-01〜03, modular-foundation `contracts.md` has MF-01〜12. There is no shared requirement ID space across specs.
- **variant**: mockups' `?variant=` mechanism is the rendering substrate the redesign's layout candidates (focus/rails/deck) were compared on; the term appears in redesign plan/acceptance docs as layout candidates, not as a spec-level requirement ID.
- **UP-xx / SA-xx**: issue-level tracking IDs, not spec IDs — #518 (baseline closure execution) references UP-08/09 and SA-05, while #462 (unified-production correction) uses UP-R1〜R3. The UP prefix spans two different item sets; readers should resolve these IDs in the issues, not in `docs/concept/`.

## Requirement flow

`vision.md`/`product-definition.md` (frozen concept) → `visual-control-redesign` (v0.3.0 controls) → `modular-foundation` (contracts/structure, gates v0.3.0 final candidate per AGENTS.md) → `baseline-closure` (v0.3.1 residual fixes, current release line `release-0-3-1`) → `unified-production` (next, not in patch scope).
