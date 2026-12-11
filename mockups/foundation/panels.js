/* STRATA foundation — panel/workspace composition (contracts.md §5,
   MF-08). Panel content is a module: it knows its own render and its
   view-local state, never topology, siblings or placement. A shell
   owns slot geometry only. A workspace spec maps slot → PanelInstance;
   compose() is the single path from descriptor to DOM. Shared state
   (time, selection, channel values) arrives through ctx; view-local
   state (zoom, scroll, expansion) lives on the instance. */
window.STRATA_PANELS = (() => {
  const panels = new Map();
  const shells = new Map();
  const errors = [];

  function registerPanel(def) {
    const errs = [];
    if (!def || typeof def.id !== 'string' || !def.id) errs.push('panel: missing id');
    else if (panels.has(def.id)) errs.push(`${def.id}: duplicate panel id`);
    if (typeof def.render !== 'function') errs.push(`${def.id || '?'}: render must be a function`);
    if (errs.length) { errors.push(...errs); return false; }
    panels.set(def.id, def);
    return true;
  }

  /* shell: { id, slots:[names], wrap(slotHtml) → html }.
     wrap receives {slotName: renderedHtml} and owns only geometry. */
  function registerShell(def) {
    const errs = [];
    if (!def || typeof def.id !== 'string' || !def.id) errs.push('shell: missing id');
    else if (shells.has(def.id)) errs.push(`${def.id}: duplicate shell id`);
    if (!Array.isArray(def.slots) || !def.slots.length) errs.push(`${def.id || '?'}: slots required`);
    if (typeof def.wrap !== 'function') errs.push(`${def.id || '?'}: wrap must be a function`);
    if (errs.length) { errors.push(...errs); return false; }
    shells.set(def.id, def);
    return true;
  }

  const panel = (id) => panels.get(id) || null;
  const shell = (id) => shells.get(id) || null;

  /* spec: { shell, slots: { <slot>: { panel, viewState? } | panelId } }.
     Returns { ok, html, missing[] } — unknown panels/slots degrade to
     a skipped slot plus diagnostic; other slots still render. */
  function compose(spec, ctx = {}) {
    const sh = shells.get(spec.shell);
    if (!sh) return { ok: false, html: '', missing: [`unknown shell "${spec.shell}"`] };
    const slotHtml = {};
    const missing = [];
    for (const slot of sh.slots) {
      const inst = spec.slots?.[slot];
      if (!inst) continue;                       /* slot intentionally empty */
      const ref = typeof inst === 'string' ? { panel: inst } : inst;
      const p = panels.get(ref.panel);
      if (!p) { missing.push(`${slot}: unregistered panel "${ref.panel}"`); continue; }
      const viewState = { ...(p.viewState || {}), ...(ref.viewState || {}) };
      try {
        slotHtml[slot] = p.render({ id: ref.id || slot, panel: ref.panel, viewState }, ctx);
      } catch (e) {
        missing.push(`${slot}: panel "${ref.panel}" render failed: ${e && e.message || e}`);
      }
    }
    return { ok: true, html: sh.wrap(slotHtml), missing };
  }

  return { registerPanel, registerShell, panel, shell, compose,
    _panels: panels, _shells: shells, _errors: errors };
})();
