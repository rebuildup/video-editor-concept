/* STRATA built-in feature registrations (MF-06/B04). Each entry
   declares id/kind/capabilities only — params still come from layer
   fixtures. The host loads this file; definitions live here, not in
   app.html. Self-registers through STRATA_MODULES. */
(() => {
  const M = window.STRATA_MODULES;
  if (!M) { console.warn('[strata] modules registry missing — builtins skipped'); return; }
  for (const [id, kind, caps] of [
    ['layer.text', 'layer', ['inspector', 'timeline', 'graph']],
    ['layer.shape', 'layer', ['inspector', 'timeline', 'graph']],
    ['layer.adjustment', 'layer', ['inspector', 'timeline', 'graph', 'viewer']],
    ['layer.solid', 'layer', ['inspector', 'timeline', 'graph']],
    ['layer.precomp', 'layer', ['inspector', 'timeline', 'graph']],
    ['layer.footage', 'layer', ['inspector', 'timeline', 'graph', 'catalog', 'viewer']],
    ['layer.audio', 'layer', ['inspector', 'timeline', 'catalog']],
    ['layer.null', 'layer', ['inspector', 'timeline']],
    ['effect.gaussian-blur', 'effect', ['inspector']],
  ]) M.register({ id, kind, capabilities: caps });
})();
