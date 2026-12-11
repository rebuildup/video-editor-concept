/* STRATA foundation — row/field-group renderer (contracts.md §3,
   MF-03/MF-04). Renders ParamDef+instance into the shared .prop/.pg-rows
   markup: label / key action / value / axis / unit / aux / status are
   separate slots; numeric anchor is the glyph right edge and never
   moves with unit/axis/key/aux presence. Semantic layout (surfaces,
   pairs) comes from the group def, not display names. */
window.STRATA_ROWS = (() => {
  const C = window.STRATA_CHANNELS;
  const icon = (id, px = 11) =>
    `<svg style="width:${px}px;height:${px}px"><use href="icons.svg#${id}"/></svg>`;
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const pidOf = (def) => def.id.split('.').pop();

  /* ---------- editors (MF-03): one scalar NumberField primitive;
     vec/range/slider/color compose it; choice/text/color/reference/
     readout are independent components ---------- */

  const pvE = (txt, ax) => `<span class="pv-e" contenteditable="true" tabindex="0" spellcheck="false"${ax ? ` data-ax="${esc(ax)}"` : ''}>${esc(txt)}</span>`;

  function vecCells(def, ownerId, propId, inst, env) {
    const d = C.displayParam(ownerId, propId, env);
    const parts = d.ok ? d.parts : def.axes.map(() => ({ text: '—', unit: '' }));
    const editable = !!(def.editable && !inst.state.readonly);
    return parts.map((pt, i) => {
      const ax = def.axes[i].id;
      /* B03: editable vec cells compose the same .pv-e NumberField
         primitive as scalar — one markup, one commit/scrub path */
      const vn = editable ? pvE(pt.text, ax)
        : `<span class="pv-vn" data-ax="${ax}">${esc(pt.text)}</span>`;
      return `<span class="pv-v" data-ax="${ax}">${vn}<i class="pv-unit">${esc(pt.unit)}</i></span>`;
    }).join('');
  }

  /* value cell per type. data-param carries the def id for commit and
     command binding; never display names. */
  function valueHtml(def, ownerId, propId, inst, env = {}) {
    const keyed = !!inst.state.keyed;
    const editable = !!def.editable && !inst.state.readonly;
    const attrs = ` data-param="${esc(def.id)}"`;
    /* MF-07: def.editor names a module-registered editor extension.
       Registered → dedicated cell that opens the extension; missing →
       standard editor below (local fallback; diagnostic recorded by
       STRATA_MODULES.editorFor at bind time). */
    if (def.editor && window.STRATA_MODULES &&
        STRATA_MODULES.editorInfo && STRATA_MODULES.editorInfo(def.editor)) {
      const d = C.displayParam(ownerId, propId, env);
      const text = d.ok ? d.parts[0].text : '—';
      const unit = d.ok ? (d.parts[0].unit || '') : (def.unit || '');
      /* icon leads the cluster so .pv-edtext's right edge abuts the
         fixed unit slot exactly like .pv-e — the numeric anchor
         contract (R03c) measures glyph right edges per group */
      return `<span class="p-value pv-num pv-editor${keyed ? ' keyed' : ''}${editable ? ' editable' : ''}"${attrs} data-editor="${esc(def.editor)}">`
        + `<svg class="pv-edicon" width="9" height="9"><use href="icons.svg#i-twirl"/></svg>`
        + `<span class="pv-edtext">${esc(text)}</span><span class="pv-unit">${esc(unit)}</span></span>`;
    }
    switch (def.type) {
      case 'vector2': case 'vector3': {
        const cells = vecCells(def, ownerId, propId, inst, env);
        /* B03a: the link toggle is a cluster-level control at the
           LEADING edge of the value — a row/axis sibling, never
           inside an axis cell. The slot is reserved for every vector
           (empty when the def is not linkable) so X/Y columns and
           numeric anchors stay identical across linked/unlinked and
           linkable/non-linkable rows. on/off/disabled share the slot. */
        const linked = !!(def.linkable && inst.state.linked);
        const link = def.linkable
          ? `<button type="button" class="pv-link${linked ? ' on' : ''}" data-link`
            + `${editable ? '' : ' disabled'} title="${linked ? 'Linked — click to unlink' : 'Link axes'}">${icon('i-link')}</button>`
          : '';
        return `<span class="p-value pv-num pv-vec${keyed ? ' keyed' : ''}${editable ? ' editable' : ''}"${attrs}>`
          + `<span class="pv-linkslot">${link}</span>${cells}</span>`;
      }
      case 'number': case 'integer': case 'percent': case 'angle': case 'distance': {
        const d = C.displayParam(ownerId, propId, env);
        const text = d.ok ? d.parts[0].text : '—';
        const unit = d.ok ? d.parts[0].unit : (def.unit || '');
        const slider = def.slider && typeof pslider === 'function' ? pslider(def.slider) : '';
        const body = editable ? pvE(text) : esc(text);
        return `<span class="p-value pv-num${keyed ? ' keyed' : ''}${editable ? ' editable' : ''}"${attrs}>${slider}${body}<span class="pv-unit">${esc(unit)}</span></span>`;
      }
      case 'choice': {
        const text = esc(C.displayParam(ownerId, propId, env).text);
        /* B03: non-editable defs render the read-only form — the
           chevron/editable affordance is not unconditional */
        if (!editable)
          return `<span class="p-value pv-read"${attrs}><span>${text}</span></span>`;
        return `<span class="p-value pv-choice editable${keyed ? ' keyed' : ''}"${attrs}><span>${text}</span>${icon('i-chev-d', 9)}</span>`;
      }
      case 'text': {
        const t = C.displayParam(ownerId, propId, env).text;
        return `<span class="p-value pv-text${keyed ? ' keyed' : ''}${editable ? ' editable' : ''}"${attrs}>${editable ? pvE(t) : esc(t)}</span>`;
      }
      case 'color': {
        const t = C.displayParam(ownerId, propId, env).text;
        const sw = `<span class="pv-swatch" style="background:${esc(t)}"></span><span class="pv-hex">${esc(t)}</span>`;
        /* B03: non-editable color keeps the swatch as display but
           drops the editable face and the eyedropper affordance */
        if (!editable)
          return `<span class="p-value pv-color"${attrs}>${sw}</span>`;
        return `<span class="p-value pv-color editable${keyed ? ' keyed' : ''}"${attrs}>${sw}<svg class="eyedrop" title="Eyedropper"><use href="icons.svg#i-drop"/></svg></span>`;
      }
      case 'boolean':
        return `<span class="p-value pv-read"${attrs}><span>${C.displayParam(ownerId, propId, env).text ? 'On' : 'Off'}</span></span>`;
      case 'reference': {
        const text = esc(C.displayParam(ownerId, propId, env).text);
        if (!editable)
          return `<span class="p-value pv-read"${attrs}><span>${text}</span></span>`;
        return `<span class="p-value pv-choice editable${keyed ? ' keyed' : ''}"${attrs}><span>${text}</span>${icon('i-chev-d', 9)}</span>`;
      }
      default:
        /* readout and unknown-but-registered types render read-only;
           unregistered types never reach here (registry rejects them) */
        return `<span class="p-value pv-read"${attrs}><span>${esc(C.displayParam(ownerId, propId, env).text)}</span></span>`;
    }
  }

  /* ---------- rows ---------- */

  function affixFor(def, inst) {
    if (!def.keyable || inst.state.readonly) return '';
    return inst.state.keyed ? ' on' : ' keyable';
  }

  const stopwatch = (affix) =>
    `<span class="p-stopwatch${affix}">${affix.includes('on') ? '<svg><use href="icons.svg#i-key"/></svg>' : ''}</span>`;

  function isAnimated(def, ownerId, propId, env) {
    /* vec channels live under axis keys; probe 'x' when null misses */
    let r = C.evaluateChannel(ownerId, propId, null, env);
    if (!r.ok) r = C.evaluateChannel(ownerId, propId, 'x', env);
    return r.ok && r.animated;
  }

  function instanceOf(ownerId, propId) {
    const ch = C.getChannel(ownerId, propId, 'x') || C.getChannel(ownerId, propId, null);
    return ch ? ch.inst : { defId: '', state: {} };
  }

  /* one .prop row. */
  function renderParam(def, ownerId, propId, inst, env = {}) {
    const affix = affixFor(def, inst);
    const dyn = isAnimated(def, ownerId, propId, env) ? ' dyn' : '';
    const vh = valueHtml(def, ownerId, propId, inst, env);
    return `<div class="prop i3${dyn}">${stopwatch(affix)}<span class="p-label">${esc(def.label)}</span>${vh}</div>`;
  }

  /* group → .pg-rows honoring units (surfaces) and pairs by prop id.
     Unlisted params append as plain rows, matching legacy EC_UNITS
     semantics. */
  function renderGroup(ownerId, groupEntry, env = {}) {
    const { def: gd, params } = groupEntry;
    const byPid = new Map(params.map(d => [pidOf(d), d]));
    const instOf = (pid) => instanceOf(ownerId, pid);
    const used = new Set();
    const emitRow = (pid) => {
      const d = byPid.get(pid);
      if (!d || used.has(pid)) return '';
      /* declared pair: emit .ppair when partner is present */
      const pairDecl = (gd.pairs || []).find(([a]) => a === pid);
      if (pairDecl && byPid.has(pairDecl[1]) && !used.has(pairDecl[1])) {
        used.add(pid); used.add(pairDecl[1]);
        const dB = byPid.get(pairDecl[1]);
        return `<div class="prop ppair">${cell(d, pid)}${cell(dB, pairDecl[1])}</div>`;
      }
      used.add(pid);
      return renderParam(d, ownerId, pid, instOf(pid), env);
    };
    const cell = (d, pid) => {
      const affix = affixFor(d, instOf(pid));
      return `<span class="ppc"><span class="p-label">${esc(d.label)}</span>${stopwatch(affix)}${valueHtml(d, ownerId, pid, instOf(pid), env)}</span>`;
    };
    const unitHtml = [];
    if (gd.units && gd.units.length) {
      for (const u of gd.units) {
        const inner = u.params.map(emitRow).filter(Boolean).join('');
        if (inner) unitHtml.push(u.surface ? `<div class="pu">${inner}</div>` : inner);
      }
    }
    for (const d of params) {
      const pid = pidOf(d);
      if (!used.has(pid)) unitHtml.push(emitRow(pid));
    }
    /* layoutMode (contracts.md §3): host declares full|narrow|dense;
       the renderer re-flows slots semantically — narrow moves the
       label to its own row so X/Y keep column identity, dense tightens
       row rhythm. Never label truncation or value shrink. */
    const mode = env.layoutMode && env.layoutMode !== 'full' ? ` lm-${env.layoutMode}` : '';
    return `<div class="pg-rows${mode}">${unitHtml.filter(Boolean).join('')}</div>`;
  }

  return { valueHtml, renderParam, renderGroup, affixFor, stopwatch, pvE,
    instanceOf, pidOf };
})();
