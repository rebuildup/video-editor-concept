STRATA desktop video-compositing app mockup review.

Context: dark neutral pro-tool UI (AE-like layer/comp workflow). Evaluate rendered screenshots against these invariants:

Layout contract (critical):
- Menubar top, toolbar below, then main row (left Project panel | center comp viewer | right tabbed panel column), timeline spanning the FULL width at bottom. The timeline must NOT be squeezed into a narrow right-edge column.
- Panels separated by 1px hairlines; splitters visible between regions.
- All content within 1600x900 viewport; no unintended clipping or overflow.

Visual craft:
- Consistent 4px spacing rhythm; aligned edges; no cramped or floating elements.
- State expression: selected rows show accent tint + left accent bar; active tabs show accent underline; keyframed values show accent-colored mono text.
- Typography: sans for labels, mono tabular for timecode/numeric values; legible at 11-13px.
- Layer bars in timeline show trim handles and keyframe diamonds; audio shows waveform; playhead is a vertical accent line.
- Iconography: consistent 16px stroke icons, no missing/broken glyphs.

Content realism (app-composite only):
- Project panel lists footage/audio/compositions plausibly.
- Timeline shows a realistic motion-graphics layer stack (adjustment, text, shape, footage, audio).
- Effect Controls shows Text + Transform properties with keyed values.

Report findings as defects (layout breakage, clipping, illegibility, inconsistent styling, missing icons) vs suggestions. Do not penalize intentional dark pro-tool aesthetic.
