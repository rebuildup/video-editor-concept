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
      /* link toggle state is instance state — keep the control in
         sync without a full re-render (B03) */
      const lk = val.querySelector('.pv-link');
      if (lk) {
        const ch = C.getChannel(r.ownerId, r.propId, 'x') ||
          C.getChannel(r.ownerId, r.propId, null);
        const on = !!(ch && ch.inst.state.linked);
        lk.classList.toggle('on', on);
        lk.title = on ? 'Linked — click to unlink' : 'Link axes';
      }
      /* B03: editable vec cells are .pv-e[data-ax] — same primitive as
         scalar, distinguished by the axis attribute */
      const axCells = val.querySelectorAll('.pv-e[data-ax], .pv-vn[data-ax]');
      if (axCells.length) {
        axCells.forEach((n, i) => { if (d.parts[i]) n.textContent = d.parts[i].text; });
        return;
      }
      const ed = val.querySelector('.pv-e');
      if (ed) { ed.textContent = d.parts[0].text; return; }
      const edt = val.querySelector('.pv-edtext');
      if (edt) { edt.textContent = d.parts[0].text; return; }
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

    /* MF-07 editor extensions: .pv-editor cells open the module-
       registered factory in a popover. The editor edits through
       api.commit/api.cancel only; unregistered editor ids degrade to
       the standard cell (rows.js) plus a diagnostic. */
    let pop = null;
    const closePop = () => { pop?.remove(); pop = null; };
    /* B03: .pv-link toggles instance link state through setLinked —
       the same store commitChannel reads, so every projection
       (inspector/timeline/graph) re-reads the resolved value */
    const linkState = (ownerId, propId) => {
      const ch = C.getChannel(ownerId, propId, 'x') || C.getChannel(ownerId, propId, null);
      return !!(ch && ch.inst.state.linked);
    };
    root.addEventListener('click', (e) => {
      const lk = e.target.closest && e.target.closest('.pv-link');
      if (lk) {
        const val = lk.closest('[data-param]');
        const r = val && resolveParam(val.dataset.param);
        if (!r) return;
        e.preventDefault(); e.stopPropagation();
        /* env() carries t so a ratio relink captures the proportions
           the user currently sees (B03b) */
        const res = C.setLinked(r.ownerId, r.propId, !linkState(r.ownerId, r.propId), env());
        if (res.ok) { refreshParam(val.dataset.param, env); onCommit && onCommit(r); }
        return;
      }
      const el = e.target.closest && e.target.closest('.pv-editor[data-editor]');
      if (!el) { if (pop && !pop.contains(e.target)) closePop(); return; }
      const val = el.closest('[data-param]');
      const r = val && resolveParam(val.dataset.param);
      if (!r || !r.def.editor) return;
      const M = window.STRATA_MODULES;
      const factory = M && M.editorFor ? M.editorFor(r.def.editor) : null;
      if (!factory) return;   /* standard fallback already rendered */
      e.preventDefault(); e.stopPropagation();
      closePop();
      const d = C.displayParam(r.ownerId, r.propId, env());
      const api = {
        value: d.ok ? parseFloat(d.parts[0].text) : null,
        format: (v) => `${v}°`,
        commit: (text) => { commit(val.dataset.param, null, text); closePop(); },
        cancel: () => { refreshParam(val.dataset.param, env); },
        close: closePop,
      };
      const node = factory(r.def, api);
      pop = document.createElement('div');
      pop.className = 'pv-pop-host';
      pop.appendChild(node);
      document.body.appendChild(pop);
      const rr = el.getBoundingClientRect();
      const pw = pop.offsetWidth, ph = pop.offsetHeight;
      pop.style.left = Math.max(8, Math.min(rr.left, innerWidth - pw - 8)) + 'px';
      pop.style.top = (rr.bottom + ph + 8 > innerHeight
        ? Math.max(8, rr.top - ph - 4) : rr.bottom + 4) + 'px';
      if (node.focus) node.focus();
    });
    document.addEventListener('pointerdown', (e) => {
      if (pop && !pop.contains(e.target) &&
          !(e.target.closest && e.target.closest('.pv-editor'))) closePop();
    });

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
