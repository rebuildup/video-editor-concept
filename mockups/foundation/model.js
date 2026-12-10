/* STRATA foundation — builds the param model from layer fixtures
   (contracts.md §1/§2, MF-01/MF-02). Legacy descriptors {name,v,t,u,…}
   are converted once at load: v string → structured value, name →
   label only, identity from explicit ids. Curves supplied by the host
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
    const gid = g.id || P.slug(g.name);
    return {
      id: `${ownerId}.${gid}`,
      label: g.name,
      open: !!g.open,
      /* units/pairs reference prop ids within this group */
      units: (g.layout?.units || []).map(u => ({
        surface: !!u.surface, params: [...u.params],
      })),
      pairs: (g.layout?.pairs || []).map(([a, b]) => [a, b]),
    };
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
        C._errors.push(`${l.id || l.name}: unregistered module "${moduleId}" — section skipped`);
        return;
      }
      for (const pg of m.params || []) {
        const gid = pg.id || P.slug(pg.label || pg.name || 'group');
        out.push({
          id: `${prefix}${gid}`, name: pg.label || pg.name || gid,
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
     keyed state and link specs come from the legacy descriptor. */
  function build(layers, { curves = {} } = {}) {
    C._errors.length = 0;
    for (const l of layers) {
      const ownerId = l.id || P.slug(l.name);
      /* module/fx groups join l.groups so every surface (inspector
         sections, statusbar closed-count) sees them through the same
         spec path as fixture groups */
      const groups = [...(l.groups || []), ...moduleGroups(l, ownerId)];
      if (groups.length !== (l.groups || []).length) l.groups = groups;
      for (const g of groups) {
        const gid = g.id || P.slug(g.name);
        /* module/fx groups carry their own channel owner; fixture
           groups belong to the layer */
        const gOwnerId = g._ownerId || ownerId;
        const defs = [];
        const paramIds = [];
        /* Transform carries the layer's parent reference as a param —
           it was appended at section-build time in the legacy path and
           moves into the model so every surface resolves it by id. */
        const props = [...(g.props || [])];
        if (gid === 'transform')
          props.push({ name: 'Parent', v: l.parent || 'None', t: 'choice',
                       keyable: 0, id: 'parent' });
        props.forEach((p, i) => {
          const pid = p.id || `p${i}`;
          paramIds.push(pid);
          const def = P.defFromLegacy(gOwnerId, gid, { ...p, id: pid }, i);
          def.default = P.valueFromLegacy(def, p.v);
          if (!C.registerDef(def)) return;
          const propId = pid;
          const instInit = {
            value: def.default,
            keyed: !!(p.kf && p.kf.length) || !!p.sw,
            linked: p.link ? { mode: 'match',
              target: { ownerId: gOwnerId, propId, axis: 'x' } } : null,
          };
          /* per-axis curves: host supplies '<owner>.<pid>.<axis>' */
          const instCurves = {};
          for (const ax of (P.isVec(def.type) ? def.axes.map(a => a.id) : [''])) {
            const cv = curves[`${gOwnerId}.${propId}.${ax}`] || curves[`${gOwnerId}.${propId}`];
            if (cv) instCurves[ax] = cv;
          }
          if (Object.keys(instCurves).length) instInit.curves = instCurves;
          C.registerInstance(gOwnerId, propId, def, instInit);
          /* write stable ids back so timeline/graph resolve channels
             without name lookups */
          p.pid = propId;
          defs.push(def);
        });
        const gd = groupDefOf(gOwnerId, { ...g, id: gid });
        C.registerGroup(gOwnerId, gd, defs);
      }
    }
    return { errors: C._errors };
  }

  /* Resolve a legacy layer/prop pair to channel ids. Timeline rows carry
     the raw descriptors; p.pid is stamped by build(). */
  function idsFor(l, p) {
    const ownerId = l.id || P.slug(l.name);
    return { ownerId, propId: p.pid || P.slug(p.name) };
  }

  return { build, idsFor, groupDefOf };
})();
