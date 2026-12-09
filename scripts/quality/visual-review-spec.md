STRATA desktop video-compositing app mockup review.

Context: dark neutral pro-tool UI (layer/comp workflow in the After Effects
family). Evaluate the rendered screenshot against these invariants. The
canonical source for the structural rules is
`docs/concept/design-system.md` §5.4 plus the adopted v0.3.0 contract
(ADR-0008 topology, §1.17 information placement, Issue #399 R01–R07 /
R01a–R07a); the review should agree with them, and report where the
screenshot departs from them. This spec judges the ADOPTED surfaces —
`app.html` default (`?variant=current`) and the `canvas` / `dockwin`
variants, plus `system.html`. Do not apply the old v0.2.0 contracts
(§1.16 decorative selection outlines, classification rails, permanent
operation columns, full-timecode ruler ticks) to these surfaces; where a
reproduction variant is reviewed on purpose, say so and judge it against
its own recorded contract.

Layout contract (critical):
- Menubar top, toolbar below, then main row: left Project rail | center
  column | right rail. The center column stacks the comp viewer tab strip,
  the viewer, and (where the preset has one) a bottom strip — timeline or
  scopes band. The timeline is NOT required to span the full window width;
  the adopted rails layout keeps it inside the center column. A squeezed or
  missing bottom strip where the preset defines one is a defect.
- Panels separated by 1px hairlines; splitters visible between regions.
- All content within 1600x900 viewport; no unintended clipping or overflow.

Structural contract (critical — this is what recurs):
- Timeline: the layer-name column and the track column are the SAME rows at
  the SAME heights. Every layer bar is centred in its row and shorter than
  the row. A bar that sits above or below its name is a defect.
- Timeline ruler: second markers are evenly spaced along one time axis. If
  the gaps between the 00:00 / 00:01 / 00:02 labels are visibly different,
  that is a defect.
- Timeline: the playhead is one vertical line, and it lines up with the
  same instant in the ruler, the layer bars and the viewer timecode.
- Property rows (canonical: design-system.md §5.4.3 / §1.17): alignment is
  defined per operation group, not by one fixed 3-column grid. Within a
  group, labels, values, units and the keyframe affordance must line up
  consistently; values must not drift sideways between sibling rows of the
  same group. Each editable value is ONE continuous value face — number,
  unit, sync/link and keyframe affordance sit in independent slots that do
  not shift the value's trailing edge. The keyframe affordance sits in the
  group's shared affix column next to the values — its exact x is NOT
  required to be left of the label. Long values ellipsize inside their
  column; they must not widen the column or spill over the panel edge.
- Project rows (adopted IA): the item NAME is the primary content and must
  be readable at the default panel width — a name truncated mid-string with
  no visible full-text path is a defect. Kind/duration may appear as compact
  secondary cues; type/size/spec belong behind explicit disclosure, not a
  permanent second line. Classification is a small chip cue, NEVER a thin
  colored rail/bar at the row's leading edge.
- Timeline head (adopted IA): by default the head carries layer identity and
  the vis/solo/lock switches only. Permanent operation columns (transfer,
  timing, per-prop ops) are off by default; their absence is correct, not a
  missing feature. The head is compressed (~200px), not the old fixed width.
- Timeline ruler (adopted IA): major ticks use adaptive SHORT labels that
  change precision with zoom. The same full timecode repeated on every tick
  is a defect. The precise editable timecode lives in the viewer; the
  statusbar may mirror it read-only.
- Timeline rows: content must stay reachable — no decorative bottom fade or
  mask that leaves the last visible row dimmed or its controls unreachable.
  Scrollable overflow is fine; unreachable content is not.
- Status bar / timeline footer (adopted IA): no repeated explanatory
  parameter readouts that duplicate the inspector or viewer. The EC closed
  count lives in the Effect Controls panel head, not the statusbar.
- Graph editor channels (Animate): each channel shows marker, name and
  value as independent columns — names share a common left edge, values a
  common right edge, markers their own column.
- Tabs: one line each, never wrapped onto a second line. The active tab is
  shown by a rounded selection surface (design-system.md §5.4.2 / §1.16),
  not by an underline.
- Comp viewer: no checkerboard behind an opaque composition. The checkerboard
  means transparency, so it must not appear as a background texture.
- Graph editor (Animate preset): states which property it is graphing, and
  both axes carry labels and units (value axis in the property's unit, time
  axis in seconds). A curve with no axis labels is a defect.

Visual craft:
- Consistent 4px spacing rhythm; aligned edges; no cramped or floating
  elements.
- State expression: selection is expressed per target type via surface,
  lightness and text (design-system.md §1.17 / ADR-0008) — distinguish
  selected, hover, pressed, keyed and solo states; do not expect one
  identical left-edge bar on every kind of row. A decorative four-sided
  frame, colored outline, inset ring or leading-edge rail on a selected
  row/bar is a defect. Keyboard `:focus-visible` outlines and the canvas
  editing bounding box are functional exceptions, not decoration.
- Typography: sans for labels, mono tabular for timecode/numeric values;
  legible at 11-13px.
- Layer bars in timeline show trim handles and keyframe diamonds; audio shows
  a waveform with visible peaks and troughs, not a flat band of equal-height
  blocks; playhead is a vertical accent line.
- Iconography: consistent 16px stroke icons, no missing/broken glyphs, and
  every icon reads as what it names (a magnet reads as a magnet, not a cross).

Content realism (app-composite only):
- Project panel lists footage/audio/compositions plausibly, with a thumbnail
  that reads as an image rather than an empty placeholder box.
- Timeline shows a realistic motion-graphics layer stack (adjustment, text,
  shape, footage, audio).
- Effect Controls shows Text + Transform properties with keyed values.
- The composition in the viewer must read as a FINISHED motion-graphics
  frame — a designed title card, a real layout, deliberate typography. Flag
  any view that is still an abstract rectangle or placeholder shape.

Report findings as defects (layout breakage, clipping, illegibility,
inconsistent styling, missing icons, placeholder content) vs suggestions. Cite
the screen region and the visible evidence for every defect. Do not penalize
the intentional dark pro-tool aesthetic.

## Scope note — the workspace presets

The four screens are **presets**, and they deliberately differ. Judge each
against its own preset definition, not against a single layout:

| Preset | Bottom strip of the center column | Right rail |
| --- | --- | --- |
| Composite | Timeline | Effect Controls (inspector) |
| Animate | Timeline in **graph** mode (the layer stack is replaced by the graph, not shown alongside it) | Effect Controls, focused on the animated property |
| Finish | Scopes band — **no timeline by design** | Render Queue |
| Review | Timeline with layer groups collapsed by default (prop rows hidden, layer bars remain) | Preview / Markers / Work Area |

So "there is no timeline or scopes strip" is a defect only where the preset
defines one, and "there is no Effect Controls" is a defect only on
Composite and Animate. Flagging a preset for not containing a panel its own
definition excludes is a scope error, not a design defect — do not report it.

What *is* in scope everywhere: the panels that are present must be built to
the same structural contracts as the app screens, and the composition must
fill its region without leaving unexplained dead space.

## Scope note — the index page

`index.html` is a navigation index, not an application screen. The layout
contract above describes the app screens and does not apply to it. For the
index page, judge it as an index page:

- it is composed across the viewport, not confined to a corner with the rest
  of the canvas empty;
- the destinations read as links (a chevron, an arrow, a hover state), not as
  disabled panels;
- the document list is visually attached to the heading it belongs to;
- it uses the same tokens and type scale as the rest of the system.

Say so plainly in the summary that this is the index, and judge it by the
rules above rather than by the app-screen contract.

## Verification discipline — what a capture can and cannot show

The viewport screenshots are 1600x900 with 1x pixel density; `system-full` and
`index` are full-page captures and much taller, so their small text is
effectively below the legibility floor. UI text is 9-11px, so the rendered
glyphs are at the limit of legibility. Three classes of finding are therefore
common and usually wrong:

- **Spelling of small text.** A 10px label can be misread letter by letter.
  If you are not certain of the exact string, write the finding as
  `needs-verification` and name what you read, rather than asserting a typo.
- **Clipping at the window edge.** Panels run to the viewport edge by
  design; the last column of values ends a few pixels before it. Text that
  ends close to the edge is not clipped unless you can see that a glyph
  itself is cut in half.
- **Scrollable panels.** A fade at a panel edge means more rows exist beyond
  the capture. Do not report hidden rows as missing; judge only the visible
  structure and note uncertainty as `needs-verification`.
- **Column alignment.** A right-aligned value column looks ragged when the
  *text* lengths differ, even though the cells share one x. Judge alignment
  by the cell edges (the shaded rectangles), not by the text.

State the confidence you have: `confirmed` (clearly visible), `needs-verification`
(likely but at the resolution limit), or `suggestion`. A defect must be
`confirmed` to be counted as a defect; the rest are recorded separately.
