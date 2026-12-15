# Mockup inventory — STRATA concept mockups

Surveyed 2026-12-15 for video-editor-concept#513. Scope: `mockups/` at release-0-3-1 head (`c81dc85`).

## Entry pages

| File | Title | Purpose | Design area |
| --- | --- | --- | --- |
| `mockups/index.html` | STRATA — Concept Mockups | Landing/index page linking the mockup variants | Wayfinding / concept entry |
| `mockups/app.html` | STRATA — Main_Comp | Main compositing workspace mockup (the primary screen) | Production workspace (viewer + timeline + panels) |
| `mockups/system.html` | STRATA — Component Catalog | Component/system catalog screen | Design-system documentation surface |

All three pages accept `?variant=` to switch layout studies. The variant stylesheets live in `mockups/css/variants/`:

`baseline.css`, `canvas.css`, `deck.css`, `dockwin.css`, `editorial.css`, `focus.css`, `precision.css`, `rails.css`, `signal.css`, `slate.css`, `workbench.css` (11 variants; `focus` is the adopted direction per `docs/concept/visual-control-redesign/` records, `rails`/`deck` kept as comparison studies).

## Supporting assets

- `mockups/css/tokens.css`, `mockups/css/ui.css` — token layer and shared UI chrome
- `mockups/foundation/` — `params.js`, `channels.js`, `model.js`, `modules.js`, `editors.js`, `panels.js`, `rows.js`, `commands.js`, `interact.js`: the mockup's interactive foundation layer (parameter model, channel/layer model, editors, panel wiring)
- `mockups/features/` — `builtins.js`, `capabilities.js`, plus per-feature modules `effect.directional-blur.js`, `effect.wave-wrap.js`, `layer.camera.js`
- `mockups/comp-art.js`, `mockups/ui-kit.js`, `mockups/icons.svg` — component art, UI kit primitives, icon set

## Coverage notes

- The mockups realize the "layer-first compositing" claim of `docs/concept/vision.md`: `mockups/foundation/model.js` builds the parameter/channel model from layer fixtures (per its header comment, contracts.md §1/§2, MF-01/MF-02), `channels.js` owns channel identity, and `editors.js` covers the value-editing surface.
- Variant CSS files are the durable record of layout exploration referenced by `docs/concept/visual-control-redesign/` (the redesign records compare `focus`/`rails`/`deck` candidates rendered via `?variant=` and adopt the focus composition).
