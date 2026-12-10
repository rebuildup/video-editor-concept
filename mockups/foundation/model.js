/* STRATA foundation — builds the param model from layer fixtures
   (contracts.md §1/§2, MF-01/MF-02). Fixtures declare native typed
   ParamDefs (`def`) plus structured instance state (`inst`); the
   definition owns type/default/constraints while the instance owns
   value/keyed/link state. Identity is always explicit ids — owner,
   group and prop — never derived from display names, and rename or
   reorder cannot change a channel id. Curves supplied by the host
   (app.html PARAM_CURVES, keyed '<ownerId>.<propId>.<axis>') attach to
   channels by prop id — the channel instance is the curve's owner. */
window.STRATA_MODEL = (() => {
  const P = window.STRATA_PARAMS;
  const C = window.STRATA_CHANNELS;

  /* group layout metadata lives on the group def (moved out of the
     name-keyed EC_UNITS/EC_PAIRS tables). units: ordered semantic
     surfaces; pairs: props rendered on one row. References are prop
     ids, never display names. */
  function groupDefOf(ownerId, g) {
    return {
      id: `${ownerId}.${g.id}`,
      label: g.name,
      open: !!g.open,
      /* units/pairs reference prop ids within this group */
      units: (g.layout?.units || []).map(u => ({
        surface: !!u.surface, params: [...u.params],
      })),
      pairs: (g.layout?.pairs || []).map(([a, b]) => [a, b]),
    };
  }

  /* inst.link declares an actual link on this instance (MF-05).
     'match' links every non-primary axis to the primary axis value;
     'ratio' preserves the axis proportions captured at registration
     (B02). An object form carries an explicit target. */
  function linkOf(ownerId, propId, inst) {
    const link = inst && inst.link;
    if (!link) return null;
    const mode = link === 'match' || link === 'ratio' ? link : link.mode;
    if (mode !== 'match' && mode !== 'ratio') return null;
    return { mode,
      target: (link.target) || { ownerId, propId, axis: 'x' } };
  }

  /* MF-06: layer modules and effect instances contribute param groups
     through the same build path as fixture groups. A layer's `module`
     id resolves to a registered FeatureModule whose `params` are group
     defs; `l.fx[]` entries do the same under an effect-scoped owner id
     so channels never collide with the layer's own props. Unregistered
     modules/effects are skipped with a diagnostic — the rest of the
     model still builds (local fallback, MF-07). */
  function moduleGroups(l, ownerId) {
    const M = window.STRATA_MODULES;
    const out = [];
    const push = (moduleId, fxOwnerId, prefix) => {
      const m = M && M.get(moduleId);
      if (!m) {
        C._errors.push(`${l.id}: unregistered module "${moduleId}" — section skipped`);
        return;
      }
      for (const pg of m.params || []) {
        if (!pg.id) {
          C._errors.push(`${moduleId}: param group "${pg.label || pg.name}" missing stable id — section skipped`);
          continue;
        }
        out.push({
          id: `${prefix}${pg.id}`, name: pg.label || pg.name || pg.id,
          open: !!pg.open,
          props: (pg.props || []).map(p => ({ ...p })), layout: pg.layout,
          _ownerId: fxOwnerId, _module: moduleId, _defOpen: true,
        });
      }
    };
    if (l.module) push(l.module, ownerId, '');
    for (const fx of l.fx || []) {
      if (fx.enabled === 0) continue;
      if (fx.module) push(fx.module, `${ownerId}-fx-${fx.id || P.slug(fx.module)}`, 'fx-');
    }
    return out;
  }

  /* curves: { '<ownerId>.<propId>.<axis|"">': {pts,def,unit} }
     keyed/link/readonly state comes from the instance block. */
  function build(layers, { curves = {} } = {}) {
    C._errors.length = 0;
    for (const l of layers) {
      if (!l.id) {
        C._errors.push(`layer "${l.name}": missing stable id — skipped`);
        continue;
      }
      const ownerId = l.id;
      /* module/fx groups join l.groups so every surface (inspector
         sections, statusbar closed-count) sees them through the same
         spec path as fixture groups */
      const groups = [...(l.groups || []), ...moduleGroups(l, ownerId)];
      if (groups.length !== (l.groups || []).length) l.groups = groups;
      for (const g of groups) {
        if (!g.id) {
          C._errors.push(`${ownerId}: group "${g.name}" missing stable id — skipped`);
          continue;
        }
        const gid = g.id;
        /* module/fx groups carry their own channel owner; fixture
           groups belong to the layer */
        const gOwnerId = g._ownerId || ownerId;
        const defs = [];
        const paramIds = [];
        for (const p of g.props || []) {
          if (!p.id) {
            C._errors.push(`${gOwnerId}.${gid}: prop "${p.name}" missing stable id — skipped`);
            continue;
          }
          const pid = p.id;
          paramIds.push(pid);
          /* def owns type/default/unit/constraints; the fixture's
             `def` block is normalized (vec axes derived) and stamped
             with the fully-qualified id. label stays display-only. */
          const def = P.normalizeDef({ ...(p.def || {}),
            id: `${gOwnerId}.${gid}.${pid}`, label: p.name });
          if (!C.registerDef(def)) continue;
          const instInit = {
            value: p.inst && p.inst.value !== undefined ? p.inst.value : undefined,
            keyed: !!(p.inst && (p.inst.keyed || (p.inst.kfTimes || []).length)),
            linked: linkOf(gOwnerId, pid, p.inst),
            readonly: !!(p.inst && p.inst.readonly),
          };
          /* per-axis curves: host supplies '<owner>.<pid>.<axis>' */
          const instCurves = {};
          for (const ax of (P.isVec(def.type) ? def.axes.map(a => a.id) : [''])) {
            const cv = curves[`${gOwnerId}.${pid}.${ax}`] || curves[`${gOwnerId}.${pid}`];
            if (cv) instCurves[ax] = cv;
          }
          if (Object.keys(instCurves).length) instInit.curves = instCurves;
          C.registerInstance(gOwnerId, pid, def, instInit);
          /* write stable ids back so timeline/graph resolve channels
             without name lookups */
          p.pid = pid;
          defs.push(def);
        }
        const gd = groupDefOf(gOwnerId, { ...g, id: gid });
        C.registerGroup(gOwnerId, gd, defs);
      }
    }
    return { errors: C._errors };
  }

  /* Resolve a fixture layer/prop pair to channel ids. Timeline rows carry
     the native descriptors; p.id is the prop identity. */
  function idsFor(l, p) {
    return { ownerId: l.id, propId: p.id || p.pid };
  }

  return { build, idsFor, groupDefOf };
})();
