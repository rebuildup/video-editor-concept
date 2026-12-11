/* STRATA built-in feature registrations (MF-06/B04/B04a). Each module
   owns its param group definitions — type, defaults, constraints and
   edit semantics — and composes shared capabilities through `uses`.
   Layer fixtures carry only a module reference plus instance state
   (values, keyframes, links, open) on group carriers; they never
   redefine a def the module already owns. Self-registers through
   STRATA_MODULES. */
(() => {
  const M = window.STRATA_MODULES;
  if (!M) { console.warn('[strata] modules registry missing — builtins skipped'); return; }

  const NUM = (unit, def = {}) => ({ type:'number', unit, editable:1,
    animatable:1, keyable:1, ...def });
  const PCT = (def = {}) => ({ type:'percent', unit:'%', editable:1,
    animatable:1, keyable:1, ...def });

  /* kind-specific param groups live on the layer module that owns the
     feature; shared spatial params come from capability.transform. */
  const L = (id, caps, params, uses) => M.register({
    id, kind: 'layer', capabilities: caps,
    ...(uses ? { uses } : {}), ...(params ? { params } : {}),
  });

  L('layer.text', ['inspector', 'timeline', 'graph'], [{
    id: 'source-text', label: 'Source Text',
    layout: { units: [
      { params: ['text'] },
      { surface: true, params: ['font', 'size', 'fill'] },
    ]},
    props: [
      { name: 'Text', id: 'text',
        def: { type: 'text', default: 'FIELD NOTES', editable: 1 } },
      { name: 'Font', id: 'font',
        def: { type: 'choice', default: 'Archivo', editable: 1 } },
      { name: 'Size', id: 'size',
        def: { type: 'number', unit: 'px', default: 42, editable: 1,
               animatable: 1, keyable: 1, precision: 0 } },
      { name: 'Fill', id: 'fill',
        def: { type: 'color', default: '#E8E9EC', editable: 1 } },
    ],
  }], ['capability.transform']);

  L('layer.shape', ['inspector', 'timeline', 'graph'], null,
    ['capability.transform']);

  L('layer.solid', ['inspector', 'timeline', 'graph'], [{
    id: 'contents', label: 'Contents',
    props: [
      { name: 'Color', id: 'color',
        def: { type: 'color', default: '#4A3B2E', editable: 1 } },
    ],
  }], ['capability.transform']);

  L('layer.precomp', ['inspector', 'timeline', 'graph'], null,
    ['capability.transform']);

  L('layer.footage', ['inspector', 'timeline', 'graph', 'catalog', 'viewer'], null,
    ['capability.transform']);

  /* audio layers compose no transform — the Audio group is the whole
     param surface, owned here once for every audio fixture. */
  L('layer.audio', ['inspector', 'timeline', 'catalog'], [{
    id: 'audio', label: 'Audio',
    props: [
      { name: 'Level', id: 'level',
        def: { type: 'number', unit: ' dB', default: 0, editable: 1,
               animatable: 1, keyable: 1, precision: 1 } },
      { name: 'Pan', id: 'pan',
        def: { type: 'number', unit: null, default: 0, editable: 1,
               animatable: 1, keyable: 1, precision: 0 } },
    ],
  }]);

  L('layer.null', ['inspector', 'timeline'], null,
    ['capability.transform']);

  /* adjustment layers are distinct features — each owns its grade
     group; neither shares a def with the other or with fixtures. */
  L('layer.grade', ['inspector', 'timeline'], [{
    id: 'grade', label: 'Grade',
    props: [
      { name: 'Exposure', id: 'exposure',
        def: { ...NUM('EV', { precision: 1, range: { min: 0, max: 100 }, slider: 50 }), default: 0 } },
      { name: 'Contrast', id: 'contrast',
        def: { ...NUM(null, { precision: 0, range: { min: 0, max: 100 }, slider: 50 }), default: 0 } },
      { name: 'Saturation', id: 'saturation',
        def: { ...NUM(null, { precision: 0, range: { min: 0, max: 100 }, slider: 50 }), default: 0 } },
    ],
  }]);

  L('layer.vignette', ['inspector', 'timeline'], [{
    id: 'vignette', label: 'Vignette',
    props: [
      { name: 'Amount', id: 'amount',
        def: { ...PCT({ precision: 0, range: { min: 0, max: 100 }, slider: 35 }), default: 35 } },
      { name: 'Midpoint', id: 'midpoint',
        def: { ...PCT({ precision: 0, range: { min: 0, max: 100 }, slider: 50 }), default: 50 } },
      { name: 'Size', id: 'size',
        def: { ...PCT({ precision: 0, range: { min: 0, max: 100 }, slider: 60 }), default: 60 } },
    ],
  }]);

  M.register({ id: 'effect.gaussian-blur', kind: 'effect',
    capabilities: ['inspector'] });
})();
