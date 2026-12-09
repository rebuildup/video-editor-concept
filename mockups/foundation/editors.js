/* STRATA foundation — special editor extensions (contracts.md §4,
   MF-07). Editors are factories registered by feature modules through
   STRATA_MODULES; they receive the ParamDef plus a small api
   {value, commit, cancel, close} and return an HTMLElement. They edit
   through commit() only — never touching channel internals — and must
   support cancel() restoring the pre-edit value. The standard param
   editors remain the default for every param without `editor`. */
window.STRATA_EDITORS = (() => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

  /* angle-dial: circular dial for 'angle' params. Drag sets the angle
     (0–360°, 15° snap with Shift for 1°), commit on release, Escape
     cancels back to the value at open. */
  function angleDial(def, api) {
    const SIZE = 72, C = SIZE / 2, R = 26;
    const start = api.value !== null && api.value !== undefined ? Number(api.value) : 0;
    let cur = start, dragged = false;
    const el = document.createElement('div');
    el.className = 'pv-pop pv-angle-dial';
    el.innerHTML = `
      <svg width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">
        <circle cx="${C}" cy="${C}" r="${R}" fill="none" stroke="var(--line)" stroke-width="1.5"/>
        ${[0, 45, 90, 135, 180, 225, 270, 315].map(a => {
          const rad = a * Math.PI / 180;
          const x1 = C + Math.cos(rad) * (R - 4), y1 = C + Math.sin(rad) * (R - 4);
          const x2 = C + Math.cos(rad) * R, y2 = C + Math.sin(rad) * R;
          return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="var(--line)" stroke-width="1"/>`;
        }).join('')}
        <line class="dial-needle" x1="${C}" y1="${C}" x2="${C + R - 6}" y2="${C}" stroke="var(--accent)" stroke-width="2"/>
        <circle cx="${C}" cy="${C}" r="2.5" fill="var(--accent)"/>
      </svg>
      <div class="dial-read">${esc(api.format ? api.format(cur) : Math.round(cur) + '°')}</div>`;
    const needle = el.querySelector('.dial-needle');
    const read = el.querySelector('.dial-read');
    const setAngle = (deg, commitNow = false) => {
      cur = ((deg % 360) + 360) % 360;
      const rad = cur * Math.PI / 180;
      needle.setAttribute('x2', (C + Math.cos(rad) * (R - 6)).toFixed(1));
      needle.setAttribute('y2', (C + Math.sin(rad) * (R - 6)).toFixed(1));
      read.textContent = api.format ? api.format(cur) : Math.round(cur) + '°';
      if (commitNow) api.commit(String(Math.round(cur * 100) / 100));
    };
    const angleFrom = (ev) => {
      const r = el.querySelector('svg').getBoundingClientRect();
      const dx = ev.clientX - (r.left + r.width / 2);
      const dy = ev.clientY - (r.top + r.height / 2);
      return Math.atan2(dy, dx) * 180 / Math.PI;
    };
    const down = (ev) => {
      ev.preventDefault(); ev.stopPropagation();
      dragged = true;
      const move = (e2) => {
        let a = angleFrom(e2);
        if (e2.shiftKey) a = Math.round(a / 1) ; else a = Math.round(a / 15) * 15;
        setAngle(a);
      };
      const up = () => {
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerup', up);
        if (dragged) { setAngle(cur, true); api.close(); }
      };
      document.addEventListener('pointermove', move);
      document.addEventListener('pointerup', up);
      move(ev);
    };
    el.querySelector('svg').addEventListener('pointerdown', down);
    const key = (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); api.cancel(); api.close(); }
      else if (ev.key === 'Enter') { ev.preventDefault(); setAngle(cur, true); api.close(); }
    };
    el.addEventListener('keydown', key);
    el.tabIndex = 0;
    setAngle(start);
    return el;
  }

  return { angleDial };
})();
