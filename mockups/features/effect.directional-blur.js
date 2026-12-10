/* effect.directional-blur — independent feature module (MF-06/07/B04).
   Owns its param groups and the angle-dial editor extension; the host
   only loads this file and references the id from an fx fixture. */
(() => {
  const M = window.STRATA_MODULES;
  if (!M) { console.warn('[strata] modules registry missing — effect.directional-blur skipped'); return; }
  M.register({
    id: 'effect.directional-blur', kind: 'effect',
    capabilities: ['inspector'],
    /* MF-07: special editor extension — the angle param uses the
       module-registered angle-dial instead of the standard NumberField */
    editors: { 'angle-dial': STRATA_EDITORS.angleDial },
    params: [{
      id: 'directional-blur', label: 'Directional Blur',
      props: [
        { name: 'Angle', id: 'angle',
          def:{ type:'angle', unit:'°', default:45, editable:1,
                precision:0, editor:'angle-dial' } },
        { name: 'Blur Length', id: 'length',
          def:{ type:'number', unit:'px', default:24, editable:1,
                precision:0, range:{min:0,max:100}, slider:100 } },
      ],
    }],
  });
})();
