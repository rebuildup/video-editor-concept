/* STRATA foundation — typed parameter definitions (contracts.md §1, MF-01).
   ParamDef is the single semantic source: stable id, type, default, unit,
   precision, range/step, axes, editable/animatable. Display strings are
   produced by formatters; domain values are never parsed back from them
   outside an explicit input commit. */
window.STRATA_PARAMS = (() => {
  const PARAM_TYPES = new Set([
    'number', 'integer', 'percent', 'angle', 'distance',
    'vector2', 'vector3', 'color', 'boolean', 'choice',
    'text', 'reference', 'readout',
  ]);
  const NUMERIC = new Set(['number', 'integer', 'percent', 'angle', 'distance']);
  const isVec = (t) => t === 'vector2' || t === 'vector3';
  const AXIS_ID = { vector2: ['x', 'y'], vector3: ['x', 'y', 'z'] };

  const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

  /* Native ParamDef normalization (MF-01). Fixture/module `def`
     blocks already carry type/default/unit/constraints; this fills
     derived axes for vector types (shared unit → per-axis unit) and
     boolean capability flags. Identity (id/label) is stamped by the
     model builder, never inferred from names here. */
  function normalizeDef(def) {
    const d = { ...def };
    d.editable = !!d.editable;
    d.animatable = !!d.animatable;
    d.keyable = !!d.keyable;
    d.linkable = !!d.linkable;
    if (isVec(d.type) && !d.axes) {
      const unit = d.unit ?? null;
      d.axes = AXIS_ID[d.type].map(a => ({ id: a, label: a.toUpperCase(), unit }));
    }
    return d;
  }

  /* ---- legacy adapter: comparison-history reproduction only ----
     Current/catalog execution paths build native defs directly and
     never call these. Kept so legacy variant fixtures can still be
     materialized for A/B comparison. */
  const LEGACY_TYPE = { vec: 'vector2', num: 'number', pct: 'percent',
    text: 'text', choice: 'choice', color: 'color', read: 'readout' };

  function defFromLegacy(ownerId, groupId, p, index) {
    const type = LEGACY_TYPE[p.t] || 'readout';
    const id = `${ownerId}.${groupId}.${p.id || `p${index}`}`;
    const def = {
      id, type,
      label: p.name,
      unit: type === 'percent' ? '%' : (p.u || null),
      default: null,           // resolved by instance builder from p.v
      editable: !p.ro && ['number', 'percent', 'vector2', 'text',
        'choice', 'color'].includes(type),
      animatable: !!(p.keyable || p.kf || p.sw),
      linkable: !!p.link || undefined,
      precision: type === 'number' ? 1 : 0,
    };
    if (NUMERIC.has(type)) {
      def.range = p.sl ? { min: 0, max: 100 } : undefined;
    }
    if (isVec(type)) {
      def.axes = AXIS_ID[type].map(a => ({ id: a, label: a.toUpperCase() }));
      def.unit = null;         // vec components carry their own unit suffix
    } else {
      /* display precision follows the fixture's own decimals so static
         values render verbatim ("0" stays "0", "0.0" stays "0.0") */
      const dec = String(p.v ?? '').match(/\.(\d+)/);
      def.precision = dec ? Math.min(dec[1].length, 2) : 0;
    }
    def.keyable = !!p.keyable;
    if (p.sl) def.slider = p.sl;
    if (p.editor) def.editor = p.editor;
    if (type === 'choice' && p.choices) def.choices = p.choices;
    return def;
  }

  /* MF-01 validation: type/default/unit/constraint/choice consistency,
     duplicate ids, unknown types are rejected — never silently readout. */
  function validateParamDef(def, seen = new Set()) {
    const errors = [];
    if (!def || typeof def !== 'object') return ['param def is not an object'];
    if (!def.id || typeof def.id !== 'string') errors.push(`${def.id}: missing stable id`);
    else if (seen.has(def.id)) errors.push(`${def.id}: duplicate id`);
    else seen.add(def.id);
    if (!PARAM_TYPES.has(def.type)) errors.push(`${def.id}: unknown type "${def.type}"`);
    if (def.type === 'choice' && def.choices !== undefined &&
        (!Array.isArray(def.choices) || !def.choices.length))
      errors.push(`${def.id}: choice with empty choices`);
    if (def.unit !== undefined && def.unit !== null && typeof def.unit !== 'string')
      errors.push(`${def.id}: unit must be string or explicit null`);
    if (isVec(def.type) && (!def.axes || def.axes.length !== AXIS_ID[def.type].length))
      errors.push(`${def.id}: ${def.type} requires ${AXIS_ID[def.type].length} axes`);
    if (NUMERIC.has(def.type)) {
      if (def.range && !(def.range.min < def.range.max))
        errors.push(`${def.id}: invalid range`);
      if (def.default !== null && def.default !== undefined && def.range &&
          (def.default < def.range.min || def.default > def.range.max))
        errors.push(`${def.id}: default outside range`);
    }
    return errors;
  }

  /* Input commit parse: raw text → structured value. Returns
     {ok:true,value} or {ok:false,error}. Reject policy: out-of-range is
     clamped to range; unparseable is rejected (never silent clamp of text). */
  function parseScalar(def, text) {
    const n = parseFloat(String(text).replace(/[^0-9eE+\-.]/g, ''));
    if (!Number.isFinite(n)) return { ok: false, error: 'not a number' };
    let v = n;
    if (def.type === 'percent' || def.unit === '%') v = v; // value already in %
    if (def.range) v = Math.min(def.range.max, Math.max(def.range.min, v));
    return { ok: true, value: v };
  }

  function parseParamValue(def, text) {
    const t = String(text).trim();
    if (def.type === 'number' || def.type === 'integer' ||
        def.type === 'percent' || def.type === 'angle' || def.type === 'distance') {
      const r = parseScalar(def, t);
      if (!r.ok) return r;
      return { ok: true, value: def.type === 'integer' ? Math.round(r.value) : r.value };
    }
    if (isVec(def.type)) {
      const parts = t.split(',').map(s => s.trim());
      if (parts.length !== def.axes.length) return { ok: false, error: `expected ${def.axes.length} components` };
      const vals = [];
      for (const p of parts) {
        const m = p.match(/^(-?[\d.]+)\s*(.*)$/);
        if (!m) return { ok: false, error: `bad component "${p}"` };
        let v = parseFloat(m[1]);
        if (def.range) v = Math.min(def.range.max, Math.max(def.range.min, v));
        vals.push({ value: v, unit: m[2] || def.axes[vals.length]?.unit || '' });
      }
      return { ok: true, value: vals };
    }
    /* text/choice/color/reference/readout/boolean: identity for the mock;
       choice validity is checked against def.choices when present. */
    if (def.type === 'choice' && def.choices &&
        !def.choices.some(c => c.label === t || c.id === t))
      return { ok: false, error: `unknown choice "${t}"` };
    return { ok: true, value: t };
  }

  /* Legacy display string → structured default value (build-time only,
     never on the interactive path). */
  function valueFromLegacy(def, raw) {
    if (raw === null || raw === undefined) return def.default ?? null;
    if (isVec(def.type)) {
      const parts = String(raw).split(',').map(s => s.trim());
      return def.axes.map((a, i) => {
        const m = (parts[i] || '').match(/^(-?[\d.]+)\s*(.*)$/);
        return { value: m ? parseFloat(m[1]) : 0, unit: m && m[2] ? m[2] : (a.unit || '') };
      });
    }
    if (NUMERIC.has(def.type)) {
      const m = String(raw).match(/(-?[\d.]+)/);
      return m ? parseFloat(m[1]) : 0;
    }
    return String(raw);
  }

  return { PARAM_TYPES, NUMERIC, isVec, slug, normalizeDef, LEGACY_TYPE,
    defFromLegacy, validateParamDef, parseParamValue, valueFromLegacy };
})();
