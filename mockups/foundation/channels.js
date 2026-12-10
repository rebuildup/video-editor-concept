/* STRATA foundation — param instances, channels, and the single value
   evaluator (contracts.md §2, MF-02/MF-05). Inspector current value,
   Timeline bar value and Graph curve all read through evaluateChannel;
   no surface resolves values by display name. */
window.STRATA_CHANNELS = (() => {
  const P = window.STRATA_PARAMS;

  /* ---- keyframe curve evaluation (moved from app.html; the single
     evaluator for every surface) ---- */
  const monotoneTangents = (pts) => {
    const n = pts.length;
    const d = [];
    for (let i = 0; i < n - 1; i++) d.push((pts[i+1].v - pts[i].v) / (pts[i+1].t - pts[i].t));
    const m = [d[0]];
    for (let i = 1; i < n - 1; i++) {
      if (d[i-1] * d[i] <= 0) m.push(0);
      else {
        const w1 = 2 * (pts[i+1].t - pts[i].t) + (pts[i].t - pts[i-1].t);
        const w2 = (pts[i+1].t - pts[i].t) + 2 * (pts[i].t - pts[i-1].t);
        m.push((w1 + w2) / (w1 / d[i-1] + w2 / d[i]));
      }
    }
    m.push(d[n - 2]);
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) { m[i] = 0; m[i+1] = 0; continue; }
      const a = m[i] / d[i], b = m[i+1] / d[i];
      const h = Math.hypot(a, b);
      if (h > 3) { const t = 3 / h; m[i] = t * a * d[i]; m[i+1] = t * b * d[i]; }
    }
    return m;
  };

  const splineAt = (pts, t, tangents) => {
    if (t <= pts[0].t) return pts[0].v;
    if (t >= pts[pts.length-1].t) return pts[pts.length-1].v;
    let i = 0;
    while (i < pts.length - 2 && pts[i+1].t < t) i++;
    const p0 = pts[i], p1 = pts[i+1];
    const h = p1.t - p0.t;
    const u = (t - p0.t) / h;
    const h00 = 2*u*u*u - 3*u*u + 1;
    const h10 = u*u*u - 2*u*u + u;
    const h01 = -2*u*u*u + 3*u*u;
    const h11 = u*u*u - u*u;
    return h00*p0.v + h10*h*tangents[i] + h01*p1.v + h11*h*tangents[i+1];
  };

  /* curve: { pts:[{t,v,out?}], def:'linear|bezier|hold|ease', unit? }
     sel/interp overrides apply only to the channel being edited
     (env.selIdx/env.interp when provided). */
  function evaluateCurve(curve, t, env = {}) {
    const pts = curve.pts.map((p, i) =>
      env.applySel && i === env.selIdx ? { ...p, out: env.interp ?? curve.def } : { ...p });
    const modes = pts.map((p, i) => i < pts.length - 1 ? (p.out ?? curve.def) : null);
    const tangents = monotoneTangents(pts);
    if (t <= pts[0].t) return pts[0].v;
    if (t >= pts[pts.length-1].t) return pts[pts.length-1].v;
    let i = 0;
    while (i < pts.length - 2 && pts[i+1].t < t) i++;
    const m = modes[i];
    if (m === 'hold') return pts[i].v;
    if (m === 'linear') {
      const u = (t - pts[i].t) / (pts[i+1].t - pts[i].t);
      return pts[i].v + u * (pts[i+1].v - pts[i].v);
    }
    if (m === 'ease') {
      const u = (t - pts[i].t) / (pts[i+1].t - pts[i].t);
      const s = u * u * (3 - 2 * u);
      return pts[i].v + s * (pts[i+1].v - pts[i].v);
    }
    return splineAt(pts, t, tangents);
  }

  /* ---- instance registry ----
     inst.curves: { '<axis>' : curve } — scalar uses key ''.
     inst.state.linked: { mode, target:{ownerId,propId,axis} } (MF-05). */
  const defs = new Map();
  const channels = new Map();  // 'ownerId|propId|axis' → {inst, axis}
  const groups = new Map();    // groupId → { def, params: ParamDef[] }
  const errors = [];

  function registerDef(def) {
    const errs = P.validateParamDef(def);
    if (errs.length) { errors.push(...errs); return false; }
    if (defs.has(def.id)) { errors.push(`${def.id}: duplicate registration`); return false; }
    defs.set(def.id, def);
    return true;
  }

  function registerInstance(ownerId, propId, def, init = {}) {
    const inst = {
      defId: def.id, ownerId, propId,
      value: init.value !== undefined ? init.value : def.default,
      curves: init.curves || {},
      state: {
        keyed: !!init.keyed,
        linked: init.linked || null,
        overridden: !!init.overridden,
        readonly: !!init.readonly,
      },
    };
    /* remember the declared link mode so a runtime unlink→relink
       toggle (B03) restores the same semantics, not a default */
    if (inst.state.linked) inst.state.linkMode = inst.state.linked.mode;
    const axes = P.isVec(def.type) ? def.axes.map(a => a.id) : [null];
    for (const ax of axes) {
      channels.set(`${ownerId}|${propId}|${ax ?? ''}`, { inst, axis: ax });
    }
    /* ratio link captures the axis proportions at registration so a
       later primary-axis commit rescales the whole vector (B02).
       factors[i] = own[i] / own[primary]; primary factor is 1. */
    const link = inst.state.linked;
    if (link && link.mode === 'ratio' && P.isVec(def.type)) {
      const lv = Array.isArray(inst.value) ? inst.value : def.default;
      const num = (c) => {
        const n = (typeof c === 'object' && c !== null ? c.value : c);
        return typeof n === 'number' && Number.isFinite(n) ? n : 0;
      };
      const ti = def.axes.findIndex(a => a.id === (link.target?.axis ?? 'x'));
      const primary = num(lv[ti >= 0 ? ti : 0]) || 1;
      link.factors = def.axes.map((a, i) => num(lv[i]) / primary);
      link.base = lv.map(num);
    }
    return inst;
  }

  function getChannel(ownerId, propId, axis = null) {
    return channels.get(`${ownerId}|${propId}|${axis ?? ''}`);
  }

  function channelOf(inst, axis) {
    return inst.curves?.[axis ?? ''] ?? inst.curves?.[''] ?? null;
  }

  /* The curve owned by one channel (not link-resolved) — graph editor
     reads keyframe points from here. */
  function curveOf(ownerId, propId, axis = null) {
    const ch = getChannel(ownerId, propId, axis);
    return ch ? (ch.inst.curves?.[ch.axis ?? ''] ?? null) : null;
  }

  /* Channels that own an animated curve — the graph editor's target
     list (MF-02). Only channels whose own instance carries the curve
     appear; link-resolved reads (e.g. scale.y → scale.x) are excluded
     so each curve is listed once, under its owning axis. */
  function animatedChannels() {
    const out = [];
    for (const ch of channels.values()) {
      const own = ch.inst.curves?.[ch.axis ?? ''];
      if (own && own.pts && own.pts.length)
        out.push({ ownerId: ch.inst.ownerId, propId: ch.inst.propId,
                   axis: ch.axis, inst: ch.inst,
                   def: defs.get(ch.inst.defId), curve: own });
    }
    return out;
  }

  /* Resolve link: a linked axis reads its target channel (MF-05).
     Returns the source {inst, axis, curve} after following links. */
  function resolveSource(ownerId, propId, axis, depth = 0) {
    const ch = getChannel(ownerId, propId, axis ?? null);
    if (!ch || depth > 4) return ch ? { ...ch, curve: channelOf(ch.inst, ch.axis) } : null;
    const link = ch.inst.state.linked;
    /* 'ratio' links are evaluated per-axis against the target value —
       they are not resolution redirects like 'match' (B02/MF-05) */
    if (link && link.target && link.mode !== 'ratio') {
      const tgtAxis = link.target.axis !== undefined ? link.target.axis : ch.axis;
      /* self-link (e.g. the primary axis of a linked vector) is the
         source, not a resolution target */
      if (link.target.ownerId === ownerId && link.target.propId === propId &&
          (tgtAxis ?? null) === (ch.axis ?? null))
        return { ...ch, curve: channelOf(ch.inst, ch.axis) };
      return resolveSource(link.target.ownerId, link.target.propId, tgtAxis, depth + 1);
    }
    return { ...ch, curve: channelOf(ch.inst, ch.axis) };
  }

  /* static/curve value of one resolved source — shared by the normal
     path and the ratio-link path */
  const evalSrc = (src, def, env, t) => {
    if (src.curve && src.curve.pts && src.curve.pts.length) {
      const applySel = env.graphTarget
        ? !!env.graphTarget(src.inst.ownerId, src.inst.propId, src.axis ?? null)
        : !!env.applySel;
      return { value: evaluateCurve(src.curve, t, { ...env, applySel }),
               animated: true };
    }
    let v = src.inst.value;
    if (P.isVec(def.type) && Array.isArray(v) && src.axis) {
      const i = def.axes.findIndex(a => a.id === src.axis);
      v = i >= 0 ? v[i]?.value ?? v[i] : v;
    }
    return { value: v, animated: false };
  };

  /* The single evaluation path for one axis/scalar. env: {t, selIdx,
     interp, applySel}. Returns {ok,value,animated,unit,def}. */
  function evaluateChannel(ownerId, propId, axis, env = {}) {
    const own = getChannel(ownerId, propId, axis === undefined ? null : axis);
    if (!own) return { ok: false, error: `unknown channel ${ownerId}|${propId}|${axis}` };
    const ownDef = defs.get(own.inst.defId);
    if (!ownDef) return { ok: false, error: `missing def ${own.inst.defId}` };
    const link = own.inst.state.linked;
    /* ratio link: this axis reads the target channel's value scaled by
       the ratio captured at link time — distinct from 'match' which
       collapses every axis to the primary value (B02). */
    if (link && link.mode === 'ratio' && link.target) {
      const tgtAxis = link.target.axis !== undefined ? link.target.axis : own.axis;
      const src = resolveSource(link.target.ownerId, link.target.propId, tgtAxis);
      if (!src) return { ok: false, error: 'ratio link target missing' };
      const srcDef = defs.get(src.inst.defId) || ownDef;
      const r = evalSrc(src, srcDef, env, env.t ?? 0);
      const i = P.isVec(ownDef.type)
        ? ownDef.axes.findIndex(a => a.id === own.axis) : 0;
      const f = link.factors?.[i] ?? 1;
      return { ok: true, value: r.value * f, animated: r.animated,
               unit: ownDef.unit ?? '', def: ownDef };
    }
    const src = resolveSource(ownerId, propId, axis === undefined ? null : axis);
    if (!src) return { ok: false, error: `unknown channel ${ownerId}|${propId}|${axis}` };
    const { inst } = src;
    const def = defs.get(inst.defId);
    if (!def) return { ok: false, error: `missing def ${inst.defId}` };
    const t = env.t ?? 0;
    const r = evalSrc(src, def, env, t);
    return { ok: true, value: r.value, animated: r.animated,
             unit: def.unit ?? (src.curve ? src.curve.unit ?? '' : ''), def };
  }

  function fmtNum(v, def) {
    if (typeof v !== 'number') return String(v);
    const p = def?.precision ?? 0;
    return p > 0 ? v.toFixed(p) : String(Math.round(v));
  }

  /* Display value for a whole param (all axes for vec) at time t —
     the formatter every surface shares. */
  function displayParam(ownerId, propId, env = {}) {
    const probe = getChannel(ownerId, propId, null) || getChannel(ownerId, propId, 'x');
    if (!probe) return { ok: false, error: `unknown param ${ownerId}|${propId}` };
    const def = defs.get(probe.inst.defId);
    if (P.isVec(def.type)) {
      const instVal = probe.inst.value;
      const parts = def.axes.map((a, i) => {
        const r = evaluateChannel(ownerId, propId, a.id, env);
        if (!r.ok) return { text: '—', unit: '' };
        let cv = r.value, cu = r.unit || '';
        if (!r.animated && Array.isArray(instVal)) {
          const comp = instVal[i];
          cv = typeof comp === 'object' && comp !== null ? comp.value : comp;
          cu = (typeof comp === 'object' && comp !== null ? comp.unit : '') || cu;
        }
        return { text: fmtNum(cv, def), unit: cu };
      });
      return { ok: true, parts,
               text: parts.map(p => `${p.text}${p.unit}`).join(', ') };
    }
    const r = evaluateChannel(ownerId, propId, null, env);
    if (!r.ok) return r;
    if (P.NUMERIC.has(def.type)) {
      const text = fmtNum(r.value, def);
      return { ok: true, parts: [{ text, unit: r.unit || '' }], text: `${text}${r.unit || ''}` };
    }
    return { ok: true, parts: [{ text: String(r.value ?? ''), unit: '' }],
             text: String(r.value ?? '') };
  }

  /* Commit path for interactive editors: parse → validate → write.
     Scalar writes the channel value; vec writes the component for the
     edited axis (or the whole vector when axis is null). One commit is
     one operation across all projections (MF-05). */
  function commitChannel(ownerId, propId, axis, text, env = {}) {
    const ch = getChannel(ownerId, propId, axis ?? null) || getChannel(ownerId, propId, 'x');
    if (!ch) return { ok: false, error: 'unknown channel' };
    const def = defs.get(ch.inst.defId);
    /* commit guards (B02): non-editable and read-only params reject
       before any parse — instance state stays untouched */
    if (!def.editable) return { ok: false, error: `${def.id}: not editable` };
    if (ch.inst.state.readonly) return { ok: false, error: `${def.id}: read-only` };
    let parsed = null;
    let committed = null;
    if (P.isVec(def.type)) {
      /* native instance values are plain numbers per axis; committed
         values are {value,unit} components — normalize both shapes */
      const cur = Array.isArray(ch.inst.value)
        ? ch.inst.value.map((c, i) => (typeof c === 'object' && c !== null)
            ? { ...c } : { value: c, unit: def.axes[i]?.unit || '' })
        : def.axes.map(() => ({ value: 0, unit: '' }));
      if (axis !== null && axis !== undefined) {
        /* single-axis commit: strict number+unit parse; the declared
           axis unit cannot be overwritten by input (B02) */
        const i = def.axes.findIndex(a => a.id === axis);
        if (i < 0) return { ok: false, error: `unknown axis ${axis}` };
        const p = P.parseNumberUnit(text);
        if (!p.ok) return p;
        const u = P.checkUnit(p.unit, def.axes[i].unit);
        if (!u.ok) return u;
        let v = p.value;
        if (def.range) v = Math.min(def.range.max, Math.max(def.range.min, v));
        cur[i] = { value: v, unit: def.axes[i].unit || cur[i].unit || '' };
        const link = ch.inst.state.linked;
        /* linked vector: one commit writes every axis (MF-05).
           'match' collapses to the committed value; 'ratio' keeps the
           captured proportions — the committed axis implies the new
           primary value (B02). */
        if (link && link.mode === 'match')
          cur.forEach((c, j) => { if (j !== i) c.value = v; });
        else if (link && link.mode === 'ratio' && link.factors) {
          const primary = v / (link.factors[i] || 1);
          cur.forEach((c, j) => { c.value = primary * (link.factors[j] ?? 1); });
        }
        committed = cur[i];
      } else {
        parsed = P.parseParamValue(def, text);
        if (!parsed.ok) return parsed;
        parsed.value.forEach((c, i) => { cur[i] = { value: c.value, unit: c.unit || cur[i].unit }; });
        committed = cur;
      }
      ch.inst.value = cur;
    } else {
      parsed = P.parseParamValue(def, text);
      if (!parsed.ok) return parsed;
      ch.inst.value = parsed.value;
      committed = parsed.value;
    }
    env.onCommit && env.onCommit(ch.inst);
    return { ok: true, value: committed };
  }

  /* group registry for the row renderer */
  /* groupDef.id is already fully qualified ('<owner>.<gid>') */
  function registerGroup(ownerId, groupDef, paramDefs) {
    groups.set(groupDef.id, { def: groupDef, params: paramDefs });
    return groupDef.id;
  }
  function groupParams(ownerId, groupId) {
    return groups.get(`${ownerId}.${groupId}`)?.params || [];
  }

  /* B03: runtime link toggle for linkable params. 'match' re-reads
     non-primary axes from the primary axis; 'ratio' re-captures the
     current axis proportions so the shape is preserved at link time.
     Same guards as commitChannel: editable + not read-only. */
  function setLinked(ownerId, propId, on) {
    const ch = getChannel(ownerId, propId, 'x') || getChannel(ownerId, propId, null);
    if (!ch) return { ok: false, error: `unknown channel ${ownerId}|${propId}` };
    const def = defs.get(ch.inst.defId);
    if (!def || !def.linkable) return { ok: false, error: `${ch.inst.defId} is not linkable` };
    if (!def.editable) return { ok: false, error: `${def.id}: not editable` };
    if (ch.inst.state.readonly) return { ok: false, error: `${def.id}: read-only` };
    if (!on) { ch.inst.state.linked = null; return { ok: true, linked: false }; }
    const mode = ch.inst.state.linkMode || 'match';
    const linked = { mode, target: { ownerId, propId, axis: 'x' } };
    ch.inst.state.linked = linked;
    if (mode === 'ratio' && P.isVec(def.type)) {
      const lv = Array.isArray(ch.inst.value) ? ch.inst.value : def.default;
      const num = (c) => {
        const n = (typeof c === 'object' && c !== null ? c.value : c);
        return typeof n === 'number' && Number.isFinite(n) ? n : 0;
      };
      const primary = num(lv[0]) || 1;
      linked.factors = def.axes.map((a, i) => num(lv[i]) / primary);
      linked.base = lv.map(num);
    }
    return { ok: true, linked: true };
  }

  return { monotoneTangents, splineAt, evaluateCurve, registerDef, registerInstance,
    registerGroup, groupParams, getChannel, evaluateChannel, displayParam,
    commitChannel, resolveSource, fmtNum, curveOf, animatedChannels, setLinked,
    _defs: defs, _channels: channels, _groups: groups, _errors: errors };
})();
