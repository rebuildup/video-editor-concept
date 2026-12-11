/* layer.camera — independent feature module (MF-06/B04). The module
   owns its param groups; the host only loads this file and references
   the id from a layer fixture (`module:'layer.camera'`). */
(() => {
  const M = window.STRATA_MODULES;
  if (!M) { console.warn('[strata] modules registry missing — layer.camera skipped'); return; }
  M.register({
    id: 'layer.camera', kind: 'layer',
    capabilities: ['inspector', 'timeline'],
    uses: ['capability.transform'],
    params: [{
      id: 'camera', label: 'Camera',
      props: [
        { name: 'Zoom', id: 'zoom',
          def:{ type:'percent', unit:'%', default:100, editable:1 } },
        { name: 'Aperture', id: 'aperture',
          def:{ type:'choice', default:'f/2.8', editable:1,
                choices: ['f/1.4', 'f/2.0', 'f/2.8', 'f/4.0', 'f/5.6', 'f/8.0'].map(v => ({ id: v, label: v })) } },
      ],
    }],
  });
})();
