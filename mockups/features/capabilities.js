/* STRATA shared capability definitions (MF-06/B04a). Capabilities own
   the type/default/constraint/edit definition of param groups that
   several feature modules compose — fixtures and hosts never redefine
   the same meaning. Layer modules pull them in through `uses`; the
   registry resolves the composition at build time, so changing a
   capability default propagates to every consumer without host edits.
   Self-registers through STRATA_MODULES. */
(() => {
  const M = window.STRATA_MODULES;
  if (!M) { console.warn('[strata] modules registry missing — capabilities skipped'); return; }

  const VEC = (unit, def = {}) => ({ type:'vector2', unit, editable:1,
    animatable:1, keyable:1, ...def });

  /* Transform — the shared spatial capability. Every layer kind that
     composes it gets anchor/position/scale/rotation/opacity/parent
     from this single definition; per-layer values arrive as instance
     state on the fixture's group carrier, never as def copies. */
  M.register({
    id: 'capability.transform', kind: 'capability',
    capabilities: ['inspector', 'timeline', 'graph'],
    params: [{
      id: 'transform', label: 'Transform',
      layout: { units: [
        { surface: true, params: ['anchor', 'position'] },
        { surface: true, params: ['scale', 'rotation'] },
        { params: ['opacity'] },
        { params: ['parent'] },
      ]},
      props: [
        { name: 'Anchor Point', id: 'anchor',
          def: { ...VEC(null), default: [960, 540] } },
        { name: 'Position', id: 'position',
          def: { ...VEC(null), default: [960, 540] } },
        { name: 'Scale', id: 'scale',
          def: { ...VEC('%', { linkable: 1 }), default: [100, 100] },
          /* module-owned instance default: uniform scale is the
             capability's baseline; carriers may still override */
          inst: { link: 'match' } },
        { name: 'Rotation', id: 'rotation',
          def: { type: 'angle', unit: '°', default: 0, editable: 1,
                 animatable: 1, keyable: 1, precision: 0 } },
        { name: 'Opacity', id: 'opacity',
          def: { type: 'percent', unit: '%', default: 100, editable: 1,
                 animatable: 1, keyable: 1, precision: 0 } },
        { name: 'Parent', id: 'parent',
          def: { type: 'reference', default: 'None', editable: 1 } },
      ],
    }],
  });
})();
