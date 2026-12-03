STRATA design-system component catalog (system.html) review.

Context: dark neutral pro-tool UI kit catalog for an AE-like layer/comp video tool. The page presents reusable components (buttons, inputs, panels, tabs, property rows, timeline rows, icons) as a living spec, not a marketing page.

Evaluate the rendered screenshot against these invariants:

Catalog structure (critical):
- Components are organized into a systematic, scannable grid or sectioned catalog with consistent specimen sizing.
- Each component group has a clear heading and consistent internal alignment; specimens align to shared edges.
- No component is orphaned or floating without grouping context.

Visual craft:
- Consistent spacing rhythm (4px base); aligned edges within and across specimens.
- State expression: selected/active/focus/disabled states are visibly distinct and consistent.
- Typography: labels vs values vs mono numeric use consistent scale and font roles.
- Inputs, buttons, toggles, selects render at production-realistic density (pro-tool compactness, not marketing-page looseness).
- Icons: consistent stroke weight/size, no missing or inconsistent glyphs.
- Timeline/property specimens match the same structural contracts as the app (row heights, accent bar, mono values).

Craft bar (baseline: Figma/Blender/Cavalry component panels):
- The catalog should look like a tool's internal design-system page — dense, precise, confident — not a Dribbble-style showcase.
- Flag generic/placeholder-looking specimens (empty boxes, lorem text, unstyled divs presented as components).

Report findings as defects (layout breakage, clipping, illegibility, inconsistent styling, missing icons, placeholder content) vs suggestions. Do not penalize intentional dark pro-tool aesthetic.
