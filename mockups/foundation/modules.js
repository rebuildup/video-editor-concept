/* STRATA foundation — independent feature modules (contracts.md §4,
   MF-06/MF-07). Every feature — built-in or added later — registers
   through registerModule(): stable id, kind, capabilities, optional
   param groups and special-editor extensions. The registry rejects
   duplicate/invalid definitions; consumers resolve by id and never
   branch on feature names. Unknown modules/editors degrade to a local
   fallback plus a diagnostic, leaving other modules untouched. */
window.STRATA_MODULES = (() => {
  const MODULE_KINDS = new Set(['effect', 'layer', 'tool', 'command', 'panel-content', 'capability']);
  const KNOWN_CAPABILITIES = new Set(['inspector', 'timeline', 'graph', 'catalog', 'viewer']);

  const modules = new Map();
  const editors = new Map();   /* editorId → { factory, moduleId } */
  const diagnostics = [];

  const diag = (d) => { diagnostics.push(d); if (typeof console !== 'undefined') console.warn('[strata]', d); };

  /* module.params entries are group definitions whose props declare
     native typed defs (`def`) plus instance state (`inst`), the same
     shape as layer fixtures (MF-01). build() normalizes them. */
  function validate(def) {
    const errors = [];
    if (!def || typeof def.id !== 'string' || !def.id) errors.push('module: missing id');
    else if (modules.has(def.id)) errors.push(`${def.id}: duplicate module id`);
    if (!MODULE_KINDS.has(def.kind)) errors.push(`${def.id || '?'}: unknown kind "${def.kind}"`);
    if (!Array.isArray(def.capabilities) || !def.capabilities.length)
      errors.push(`${def.id || '?'}: capabilities must be a non-empty array`);
    else for (const c of def.capabilities)
      if (!KNOWN_CAPABILITIES.has(c)) errors.push(`${def.id}: unknown capability "${c}"`);
    /* B04a: `uses` composes shared capability modules. Shape is
       validated here; resolution happens at build time because used
       modules may register after this one. */
    if (def.uses !== undefined &&
        (!Array.isArray(def.uses) || def.uses.some(u => typeof u !== 'string' || !u)))
      errors.push(`${def.id || '?'}: uses must be an array of module ids`);
    if (def.params !== undefined) {
      if (!Array.isArray(def.params)) {
        errors.push(`${def.id || '?'}: params must be an array of group defs`);
      } else {
        /* B04: structural validation up front — a malformed params
           block rejects the whole module, never a partial register */
        def.params.forEach((g, gi) => {
          const gid = `${def.id || '?'}.params[${gi}]`;
          if (!g || typeof g !== 'object') { errors.push(`${gid}: not a group def`); return; }
          if (typeof g.id !== 'string' || !g.id) errors.push(`${gid}: missing group id`);
          if (!Array.isArray(g.props)) { errors.push(`${gid}: props must be an array`); return; }
          g.props.forEach((p, pi) => {
            if (!p || typeof p.id !== 'string' || !p.id)
              errors.push(`${gid}.${g.id || gi}: props[${pi}] missing stable id`);
            else if (!p.def || typeof p.def !== 'object')
              errors.push(`${gid}.${g.id || gi}.${p.id}: missing def object`);
          });
        });
      }
    }
    if (def.editors !== undefined) {
      if (typeof def.editors !== 'object' || def.editors === null) {
        errors.push(`${def.id || '?'}: editors must be a record of factories`);
      } else for (const [eid, f] of Object.entries(def.editors)) {
        if (typeof f !== 'function') errors.push(`${def.id}: editor "${eid}" is not a factory`);
        /* B04: an editor id collision rejects the whole module —
           no partial registration of the remaining editors */
        else if (editors.has(eid))
          errors.push(`${def.id}: editor "${eid}" already registered by ${editors.get(eid).moduleId}`);
      }
    }
    if (def.render && def.render.fallback !== undefined && def.render.fallback !== 'readout')
      errors.push(`${def.id}: unsupported fallback "${def.render.fallback}"`);
    return errors;
  }

  function register(def) {
    const errors = validate(def);
    if (errors.length) { errors.forEach(diag); return false; }
    modules.set(def.id, def);
    if (def.editors) {
      for (const [eid, factory] of Object.entries(def.editors)) {
        if (editors.has(eid)) { diag(`${def.id}: editor "${eid}" already registered`); continue; }
        editors.set(eid, { factory, moduleId: def.id });
      }
    }
    return true;
  }

  const get = (id) => modules.get(id) || null;
  const list = (kind) => [...modules.values()].filter(m => !kind || m.kind === kind);

  /* Editor resolution (MF-07): a ParamDef.editor names an extension
     id. Missing/invalid registrations return null — the caller falls
     back to the standard editor locally and records a diagnostic. */
  const reportedEditors = new Set();
  function editorFor(editorId) {
    const e = editors.get(editorId);
    if (!e) {
      if (!reportedEditors.has(editorId)) {
        reportedEditors.add(editorId);
        diag(`editor "${editorId}": unregistered — standard fallback`);
      }
      return null;
    }
    return e.factory;
  }
  const editorInfo = (editorId) => editors.get(editorId) || null;

  return { register, get, list, editorFor, editorInfo, diagnostics: () => [...diagnostics],
    _modules: modules, _editors: editors };
})();
