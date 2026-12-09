/* STRATA foundation — builds the param model from layer fixtures
   (contracts.md §1/§2, MF-01/MF-02). Legacy descriptors {name,v,t,u,…}
   are converted once at load: v string → structured value, name →
   label only, identity from explicit ids. Curves supplied by the host
   (app.html GRAPH_PROPS data) attach to channels by prop id. */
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

  /* curves: { '<ownerId>.<propId>.<axis|"">': {pts,def,unit} }
     keyed state and link specs come from the legacy descriptor. */
  function build(layers, { curves = {} } = {}) {
    C._errors.length = 0;
    for (const l of layers) {
      const ownerId = l.id || P.slug(l.name);
      for (const g of l.groups || []) {
        const gid = g.id || P.slug(g.name);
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
          const def = P.defFromLegacy(ownerId, gid, { ...p, id: pid }, i);
          def.default = P.valueFromLegacy(def, p.v);
          if (!C.registerDef(def)) return;
          const propId = pid;
          const instInit = {
            value: def.default,
            keyed: !!(p.kf && p.kf.length) || !!p.sw,
            linked: p.link ? { mode: 'match',
              target: { ownerId, propId, axis: 'x' } } : null,
          };
          /* per-axis curves: host supplies '<owner>.<pid>.<axis>' */
          const instCurves = {};
          for (const ax of (P.isVec(def.type) ? def.axes.map(a => a.id) : [''])) {
            const cv = curves[`${ownerId}.${propId}.${ax}`] || curves[`${ownerId}.${propId}`];
            if (cv) instCurves[ax] = cv;
          }
          if (Object.keys(instCurves).length) instInit.curves = instCurves;
          C.registerInstance(ownerId, propId, def, instInit);
          /* write stable ids back so timeline/graph resolve channels
             without name lookups */
          p.pid = propId;
          defs.push(def);
        });
        const gd = groupDefOf(ownerId, { ...g, id: gid });
        C.registerGroup(ownerId, gd, defs);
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
