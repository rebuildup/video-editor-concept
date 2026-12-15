# Gap notes — inventory × spec-map cross-check

Surveyed 2026-12-15 for video-editor-concept#513. Compares `inventory.md` and `spec-map.md` against each other and against the specs they cite.

## Terminology drift observed

1. **層 / layer / channel / param**: vision.md and modular-foundation contracts say "layer" (層) is first-class, while the mockup foundation code splits the concept into `model.js` (param model from layer fixtures), `channels.js` (channel identity), and `params.js` (typed ParamDefs). The spec vocabulary (層) maps onto *three* code-level nouns (layer fixture, channel, param def) without an explicit glossary entry tying them together. A reader of `foundation/` alone cannot tell which code entity corresponds to the spec's "layer".

2. **variant vs. layout candidate**: the redesign docs discuss layout candidates (`focus`/`rails`/`deck`) in prose, while the mockups implement them as `?variant=` query values backed by `css/variants/*.css`. The term "variant" is used in both senses (mechanism vs. candidate) — `system.html` even uses `variant=current` for its default view, which is a third usage (current-state catalog view, not a layout candidate).

3. **workspace count**: visual-control-redesign acceptance refers to "app 4 workspace / index / system catalog" surfaces, but `mockups/` contains exactly 3 HTML entry pages (`index`, `app`, `system`). The "4 workspaces" are the four stage specs `composite`/`animate`/`finish`/`review` composed inside `app.html` (`CANVAS_STAGE_SPECS`/`DOCKWIN_STAGE_SPECS` → `composeStage`), not separate files — inventory and spec readers could easily miscount mockup surfaces.

4. **Requirement ID namespaces**: FR/SC live in `visual-control-redesign/spec.md` (FR-01〜12, SC-01〜05), MF/MS in `modular-foundation/spec.md` (MF-01〜12, MS-01〜05), FC in `visual-control-redesign/future-concepts.md` (FC-01〜13), and BL in `baseline-closure/spec.md` (BL-01〜03). `baseline-closure/spec.md` preserves the earlier "旧 FR/SC/MF/MS/FC" contracts by reference, and `modular-foundation/spec.md` MS-01 requires not shrinking them — but no document maps which BL items preserve or supersede which earlier IDs, so tracing a baseline-closure defect back to its originating FR/SC/MF requires reading multiple specs.

## Uncovered areas (spec → mockup direction)

- `docs/concept/unified-production/spec.md` has no mockup counterpart — expected, since AGENTS.md places it out of patch scope, but it means the mockup inventory cannot evidence any unified-production requirement.
- `docs/concept/modular-foundation/` contracts (ParamDef/Instance/Channel/Row/Panel/workspace) are partially realized in `mockups/foundation/` (model/channels/params/editors/panels) but there is no doc mapping which MF-xx items the mockup implements vs. defers — `contracts.md` itself notes "実装比較で判明した不足は M02 以降で本書を更新する", i.e. the contract doc is updated from implementation findings rather than driving mockup coverage.
- `information-architecture.md` and `design-system.md` are top-level concept docs with no acceptance.md; their requirements are only verifiable through the redesign/baseline specs that cite them.

## Uncovered areas (mockup → spec direction)

- `mockups/features/` modules are contract-grounded rather than spec-free: `effect.directional-blur.js` cites MF-06/07 (the independent-module spec requirements), `effect.wave-wrap.js` is the B04 add-only challenge module from the modules-contract verification records under `docs/verification/`, and `layer.camera.js` implements the `camera` layer type named in `product-definition.md` and FC-11 (`future-concepts.md`). The gap is narrower than it first appears: the specific fixture instances (directional-blur, wave-wrap) are challenge fixtures proving the module mechanism — no spec names those exact effects as requirements, which is expected since contracts.md §MF-06/07 require add-ability of arbitrary modules, not a fixed effect catalog.
- `mockups/css/variants/` keeps 11 variant stylesheets while the redesign records discuss 3 candidates (focus/rails/deck); the other 8 (baseline/canvas/dockwin/editorial/precision/signal/slate/workbench) are preserved as reproduction diffs but are not enumerated in any spec — their retention rationale lives only in code comments and verification records.
