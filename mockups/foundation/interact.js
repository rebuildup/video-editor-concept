/* STRATA foundation — param editing interaction (contracts.md §3,
   MF-05). Binds the rendered value cells to commitChannel: text commit
   on Enter/blur, pointer scrub on drag. One commit writes the channel
   once; every projection reads the same instance. */
window.STRATA_INTERACT = (() => {
  const C = window.STRATA_CHANNELS;

  /* paramId 'owner.gid.pid' → {ownerId, propId, def}; ids are
     dot-free by construction (slug / explicit fixture ids). */
  const resolveParam = (paramId) => {
    const def = C._defs.get(paramId);
    if (!def) return null;
    const parts = paramId.split('.');
    return { ownerId: parts[0], propId: parts[parts.length - 1], def };
  };

  /* Rewrite the displayed value of one param from the channel store.
     env() supplies {t, graphTarget, selIdx, interp} from the host. */
  function refreshParam(paramId, env) {
    const r = resolveParam(paramId);
    if (!r) return;
    const d = C.displayParam(r.ownerId, r.propId, env());
    if (!d.ok) return;
    document.querySelectorAll(`[data-param="${paramId}"]`).forEach(val => {
      const vns = val.querySelectorAll('.pv-vn');
      if (vns.length) {
        vns.forEach((n, i) => { if (d.parts[i]) n.textContent = d.parts[i].text; });
        return;
      }
      const ed = val.querySelector('.pv-e');
      if (ed) { ed.textContent = d.parts[0].text; return; }
      /* readout/choice/color cells: replace the text node before any
         unit/icon span, matching writeValue's contract */
      const unit = val.querySelector('.pv-unit');
      const node = [...val.childNodes].find(n => n.nodeType === 3);
      if (unit && node) { node.textContent = d.parts[0].text; return; }
      const txt = val.querySelector('.pv-hex, .pv-text, span');
      if (txt && !txt.classList.contains('pv-swatch')) txt.textContent = d.text;
    });
  }

  function bind(root, { env, onCommit } = {}) {
    if (!root || typeof env !== 'function') return;
    const commit = (paramId, axis, text) => {
      const r = resolveParam(paramId);
      if (!r) return false;
      const res = C.commitChannel(r.ownerId, r.propId, axis, text,
        { onCommit: onCommit ? () => onCommit(r) : undefined });
      if (res.ok) refreshParam(paramId, env);
      return res;
    };

    /* text commit: Enter or blur on .pv-e / .pv-vn */
    root.addEventListener('keydown', (e) => {
      const el = e.target.closest && e.target.closest('.pv-e, .pv-vn');
      if (!el) return;
      const val = el.closest('[data-param]');
      if (!val) return;
      el._strataCommitted = false;   /* new edit intent cancels the skip-once flag */
      const ax = el.dataset.ax || el.closest('.pv-v')?.dataset.ax || null;
      if (e.key === 'Enter') {
        e.preventDefault();
        commit(val.dataset.param, ax, el.textContent);
        el._strataCommitted = true;   /* focusout must not re-commit the refreshed text */
        el.blur();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        el._strataCommitted = true;
        const r = resolveParam(val.dataset.param);
        if (r) {
          const d = C.displayParam(r.ownerId, r.propId, env());
          if (d.ok) {
            const i = axIndex(el);
            el.textContent = d.parts[i]?.text ?? d.parts[0]?.text ?? '';
          }
        }
        el.blur();
      }
    });
    /* blur commit: leaving an editable cell writes the text once.
       Enter/Escape already committed (or restored) — skip the replay. */
    root.addEventListener('focusout', (e) => {
      const el = e.target.closest && e.target.closest('.pv-e, .pv-vn');
      if (!el) return;
      if (el._strataCommitted) { el._strataCommitted = false; return; }
      const val = el.closest('[data-param]');
      if (!val) return;
      const ax = el.dataset.ax || el.closest('.pv-v')?.dataset.ax || null;
      commit(val.dataset.param, ax, el.textContent);
    });

    const axIndex = (el) => {
      const ax = el.dataset.ax || el.closest('.pv-v')?.dataset.ax;
      return ax === 'y' || ax === 'z' ? 1 : 0;
    };

    /* scrub: drag on an editable numeric cell adjusts the value.
       Shift = fine step. One pointer gesture = one commit. */
    root.addEventListener('pointerdown', (e) => {
      const el = e.target.closest && e.target.closest('.pv-e, .pv-vn');
      if (!el || e.button !== 0) return;
      const val = el.closest('[data-param]');
      if (!val || !val.classList.contains('editable')) return;
      const r = resolveParam(val.dataset.param);
      if (!r || !C.getChannel(r.ownerId, r.propId,
          el.dataset.ax || el.closest('.pv-v')?.dataset.ax || null)) return;
      e.preventDefault();
      const startX = e.clientX;
      const ax = el.dataset.ax || el.closest('.pv-v')?.dataset.ax || null;
      const d0 = C.displayParam(r.ownerId, r.propId, env());
      const i = axIndex(el);
      const cur = d0.ok ? parseFloat(d0.parts[i]?.text) : NaN;
      if (!Number.isFinite(cur)) return;
      let moved = false;
      const move = (ev) => {
        const step = ev.shiftKey ? 0.1 : 1;
        const nv = cur + (ev.clientX - startX) * step;
        moved = true;
        el.textContent = String(Math.round(nv * 100) / 100);
      };
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        if (moved) { el._strataCommitted = true; commit(val.dataset.param, ax, el.textContent); }
        else el.blur();
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
    });
  }

  return { bind, refreshParam, resolveParam };
})();
