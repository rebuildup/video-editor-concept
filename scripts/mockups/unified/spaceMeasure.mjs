export function measureSpace(config) {
  const doc = document;
  const zones = [];
  const viewport = { w: window.innerWidth, h: window.innerHeight, area: window.innerWidth * window.innerHeight };
  const inter = (a, b) => {
    const x = Math.max(a.x, b.x), y = Math.max(a.y, b.y);
    const r = Math.min(a.x + a.w, b.x + b.w), bt = Math.min(a.y + a.h, b.y + b.h);
    return r > x + 0.5 && bt > y + 0.5 ? { x, y, w: r - x, h: bt - y, right: r, bottom: bt, area: (r - x) * (bt - y) } : null;
  };
  const clipAncestors = (el) => {
    let box = { x: 0, y: 0, w: window.innerWidth, h: window.innerHeight, right: window.innerWidth, bottom: window.innerHeight };
    let p = el.parentElement;
    while (p && p !== doc.body) {
      const cs = getComputedStyle(p);
      const ox = cs.overflowX, oy = cs.overflowY;
      if (ox !== 'visible' || oy !== 'visible') {
        const pr = p.getBoundingClientRect();
        const clipped = inter(box, { x: pr.x, y: pr.y, w: pr.width, h: pr.height, right: pr.right, bottom: pr.bottom, area: pr.width * pr.height });
        if (clipped) box = clipped;
      }
      p = p.parentElement;
    }
    return box;
  };
  const rectOf = (el) => {
    const r = el.getBoundingClientRect();
    const box = clipAncestors(el);
    const c = inter({ x: r.x, y: r.y, w: r.width, h: r.height, right: r.right, bottom: r.bottom, area: r.width * r.height }, box);
    return c || { x: 0, y: 0, w: 0, h: 0, right: 0, bottom: 0, area: 0 };
  };
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    return r.width > 1 && r.height > 1 && cs.display !== 'none' && cs.visibility !== 'hidden' && el.getClientRects().length > 0;
  };
  const find = (scope, sel) => [...scope.querySelectorAll(sel)].filter(visible);
  const subtract = (pane, hole) => {
    const h = inter(pane, hole);
    if (!h) return [pane];
    const out = [];
    if (h.x > pane.x + 0.5) out.push({ x: pane.x, y: pane.y, w: h.x - pane.x, h: pane.h, right: h.x, bottom: pane.y + pane.h, area: (h.x - pane.x) * pane.h });
    if (h.right < pane.right - 0.5) out.push({ x: h.right, y: pane.y, w: pane.right - h.right, h: pane.h, right: pane.right, bottom: pane.y + pane.h, area: (pane.right - h.right) * pane.h });
    if (h.y > pane.y + 0.5) out.push({ x: h.x, y: pane.y, w: h.w, h: h.y - pane.y, right: h.x + h.w, bottom: h.y, area: h.w * (h.y - pane.y) });
    if (h.bottom < pane.bottom - 0.5) out.push({ x: h.x, y: h.bottom, w: h.w, h: pane.bottom - h.bottom, right: h.x + h.w, bottom: pane.bottom, area: h.w * (pane.bottom - h.bottom) });
    return out.filter((r) => r.area > 0.5);
  };
  const residuals = (pane, holes) => {
    let rs = [pane];
    for (const hole of holes) {
      const next = [];
      for (const r of rs) next.push(...subtract(r, hole));
      rs = next;
    }
    return rs.filter((r) => r.area > 0.5);
  };
  const slug = (s) => String(s).replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'node';
  const textKey = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 36);
  const emit = (node, rect, extra = {}) => {
    const meta = node.meta || {};
    zones.push({
      id: extra.id || node.id || slug(node.sel),
      sel: node.sel,
      kind: node.kind,
      x: Math.round(rect.x * 100) / 100,
      y: Math.round(rect.y * 100) / 100,
      w: Math.round(rect.w * 100) / 100,
      h: Math.round(rect.h * 100) / 100,
      area: Math.round(rect.area * 100) / 100,
      cls: meta.cls || extra.cls || 'X',
      category: meta.category || extra.category,
      purpose: meta.purpose || extra.purpose || 'unclassified region',
      task: meta.task || config.task || 'representative production state',
      target: meta.target || config.target || 'unified-production surface',
      function: meta.function || 'support production judgement or direct manipulation',
      minimumBasis: meta.minimumBasis || 'declared functional surface',
      counterfactual: meta.counterfactual || 'retain capability while reducing recoverable area',
      evidence: meta.evidence || 'rendered DOM geometry',
      text: extra.text,
    });
  };
  const classifyResidual = (spec, rr, paneRect, childRects) => {
    if (!spec) return { cls: 'X', category: 'unclassified', purpose: 'unclassified residual' };
    if (spec.mode === 'grid') return { cls: spec.cls || 'J', category: spec.category || 'spacing', purpose: spec.purpose };
    if (spec.mode === 'wrap') {
      // a matte band is waste only when it is large enough to host a
      // control; sub-control margins are justified spacing
      const usable = Math.min(rr.w, rr.h) >= 44;
      return usable && (rr.area >= 12000 || rr.w >= 96 || rr.h >= 96)
        ? { cls: 'W', category: 'blank', purpose: spec.purpose }
        : { cls: 'J', category: 'spacing', purpose: spec.purpose };
    }
    if (spec.mode === 'chrome') {
      const usable = Math.min(rr.w, rr.h) >= 44;
      return usable && rr.area >= 16000
        ? { cls: 'W', category: spec.category || 'oversized-chrome', purpose: spec.purpose }
        : { cls: 'J', category: 'spacing', purpose: spec.purpose };
    }
    const maxChildBottom = childRects.reduce((m, r) => Math.max(m, r.bottom), paneRect.y);
    const trailing = rr.y >= maxChildBottom - 1 && rr.bottom <= paneRect.bottom + 1;
    const usable = Math.min(rr.w, rr.h) >= 44;
    if (trailing && usable && rr.area >= 20000) return { cls: 'W', category: 'blank', purpose: spec.purpose };
    return { cls: 'J', category: 'spacing', purpose: spec.purpose };
  };
  const processPane = (node, el, path) => {
    const r = rectOf(el);
    if (r.area < 1) return;
    const childInfos = [];
    const holes = [];
    for (const child of node.children || []) {
      for (const ce of find(el, child.sel)) {
        const cr = rectOf(ce);
        if (cr.area < 1) continue;
        holes.push(cr);
        childInfos.push({ child, el: ce, rect: cr, idx: childInfos.filter((c) => c.child === child).length });
      }
    }
    const rs = residuals(r, holes);
    rs.forEach((rr, i) => {
      const c = classifyResidual(node.residual, rr, r, holes);
      emit({ kind: 'leaf', sel: `${node.sel}::residual`, id: `${path}::residual:${i}`, meta: { cls: c.cls, category: c.category, purpose: c.purpose, task: config.task, target: config.target, function: 'container remainder', minimumBasis: 'residual after declared children', counterfactual: 'reallocate or remove recoverable remainder', evidence: 'DOM geometry subtraction' } }, rr, { id: `${path}::residual:${i}`, text: `residual ${i}` });
    });
    childInfos.forEach((ci) => {
      const base = `${path}/${ci.child.id || slug(ci.child.sel)}`;
      if (ci.child.kind === 'pane') processPane(ci.child, ci.el, base);
      else emit(ci.child, ci.rect, { id: `${base}${childInfos.filter((x) => x.child === ci.child).length > 1 ? `:${ci.idx}` : ''}`, text: textKey(ci.el) });
    });
  };
  const measureNode = (node, scope, path) => {
    const els = node.sel === ':root' ? [doc.querySelector(node.sel)].filter(Boolean) : find(scope, node.sel);
    els.forEach((el, idx) => {
      const r = rectOf(el);
      if (r.area < 1) return;
      const base = `${path}/${node.id || slug(node.sel)}${els.length > 1 ? `:${idx}` : ''}`;
      if (node.kind === 'leaf') {
        emit(node, r, { id: base, text: textKey(el) });
        return;
      }
      processPane(node, el, base);
    });
  };
  measureNode(config.root, doc, '');
  const totals = { U: 0, J: 0, W: 0, X: 0 };
  for (const z of zones) totals[z.cls] = (totals[z.cls] || 0) + z.area;
  totals.A = viewport.area;
  totals.sum = totals.U + totals.J + totals.W + totals.X;
  totals.ledgerErrorPct = Math.abs(totals.sum - totals.A) / totals.A * 100;
  totals.wastePct = (totals.W + totals.X) / totals.A * 100;
  totals.wasteArea = totals.W + totals.X;
  return { viewport, totals, zones };
}
