/* effect.wave-wrap — B04 add-only challenge module. Deliberately NOT
   referenced by app.html: the modules-contract challenge loads this
   file, registers a fixture and verifies every projection (inspector /
   timeline / graph / catalog) resolves the same param ids with no
   host edits. Self-registers through STRATA_MODULES. */
(() => {
  const M = window.STRATA_MODULES;
  if (!M) { console.warn('[strata] modules registry missing — effect.wave-wrap skipped'); return; }
  M.register({
    id: 'effect.wave-wrap', kind: 'effect',
    capabilities: ['inspector', 'timeline', 'graph', 'catalog'],
    params: [{
      id: 'wave-wrap', label: 'Wave Wrap',
      open: true,
      props: [
        { name: 'Amplitude', id: 'amplitude',
          def:{ type:'number', unit:'px', default:12, editable:1,
                precision:0, range:{min:0,max:100}, slider:100,
                animatable:1, keyable:1 } },
        { name: 'Wavelength', id: 'wavelength',
          def:{ type:'number', unit:'px', default:48, editable:1,
                precision:0, range:{min:4,max:400}, slider:400 } },
        { name: 'Phase', id: 'phase',
          def:{ type:'angle', unit:'°', default:0, editable:1,
                precision:0 } },
      ],
    }],
  });
})();
