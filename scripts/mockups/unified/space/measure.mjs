// Space-efficiency measurement core (#518 SE-01).
//
// Classification is independent of any counterfactual outcome: every
// residual piece is classified from geometry alone (edge band vs interior
// gutter, thickness, area, hostable minimum dimension). Justified spacing
// is additionally bounded per pane by an aggregate budget, so blank space
// distributed across many small gaps cannot evade detection.
//
// Declared leaf surfaces get per-surface counterfactual tests:
//   shrink  — content rects (visible descendants + direct text ranges)
//             vs the surface box; recoverable slack is carved out and
//             classified like any other residual.
//   delete  — sibling leaves with identical selector, parent and
//             normalized text are duplicate displays; all but the first
//             are waste.
//   size    — optional meta.maxArea caps the useful area of a surface;
//             the excess is emitted as classified slack bands.
// Atomic surfaces (no element children, no direct text) and text-only
// surfaces are exempt from the geometric shrink test; their minimum size
// is a purpose-level decision recorded in the zone metadata.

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
        // A clip ancestor that does not intersect the accumulated box at
        // all means the element is fully clipped — the clip set is empty,
        // not the previous box.
        if (!clipped) return { x: 0, y: 0, w: 0, h: 0, right: 0, bottom: 0, area: 0 };
        box = clipped;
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
  const textKey = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 200);

  // ---- geometric residual classification (no fiat J) ----
  const classifyPiece = (rr, paneRect, spec) => {
    if (!spec) return { cls: 'X', category: 'unclassified', purpose: 'unclassified residual' };
    const minDim = Math.min(rr.w, rr.h);
    const edge =
      Math.abs(rr.x - paneRect.x) < 1 || Math.abs(rr.right - paneRect.right) < 1 ||
      Math.abs(rr.y - paneRect.y) < 1 || Math.abs(rr.bottom - paneRect.bottom) < 1;
    const purpose = (spec && spec.purpose) || 'unclassified residual';
    const cat = (spec && spec.category) || null;
    if (minDim < 12) return { cls: 'J', category: 'hairline', purpose };
    if (edge && minDim <= 32) return { cls: 'J', category: 'margin', purpose };
    if (!edge && minDim <= 32) return { cls: 'J', category: 'gutter', purpose };
    if (rr.area < 9000) return { cls: 'J', category: 'spacing', purpose };
    if (minDim < 24 && rr.area < 80000) return { cls: 'J', category: 'spacing', purpose };
    return { cls: 'W', category: cat || 'blank', purpose };
  };
  // Per-pane aggregate guard: justified spacing is budgeted so that
  // distributed blank cannot hide inside many individually-small gaps.
  const SPACING_BUDGET_RATIO = 0.08;
  const SPACING_BUDGET_MIN = 8000;
  const applySpacingBudget = (group) => {
    // Single-row chrome strips legitimately spend width on control
    // separation — their spacing is functional, not blank canvas.
    const thinRow = group.paneH !== undefined && group.paneH < 96;
    const budget = Math.max(SPACING_BUDGET_MIN, group.paneArea * (thinRow ? 0.35 : SPACING_BUDGET_RATIO));
    const spacing = group.list.filter((p) => p.cls === 'J' && p.category !== 'hairline');
    let total = spacing.reduce((a, p) => a + p.rect.area, 0);
    if (total <= budget) return;
    spacing.sort((a, b) => b.rect.area - a.rect.area);
    for (const p of spacing) {
      if (total <= budget) break;
      p.cls = 'W';
      p.category = 'distributed-blank';
      p.zone.cls = 'W';
      p.zone.category = 'distributed-blank';
      p.zone.purpose = 'distributed blank exceeding the pane spacing budget';
      p.zone.counterfactual = 'aggregate spacing budget exceeded; largest justified gaps reclassified as recoverable blank';
      total -= p.rect.area;
    }
  };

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

  // Emit residual pieces of `rect` minus `holes`, classified geometrically.
  // When budgetGroup is given, each piece is registered so the pane-level
  // spacing budget can reclassify justified gaps after emission.
  const emitResiduals = (rect, holes, spec, idBase, paneRect, metaBase, budgetGroup) => {
    const rs = residuals(rect, holes);
    rs.forEach((rr, i) => {
      const c = classifyPiece(rr, paneRect || rect, spec);
      const node = { kind: 'leaf', sel: `${idBase}::residual`, id: `${idBase}:res:${i}`, meta: {
        cls: c.cls, category: c.category, purpose: c.purpose,
        task: config.task, target: config.target,
        function: 'container remainder',
        minimumBasis: 'residual after declared content',
        counterfactual: 'reallocate or remove recoverable remainder',
        evidence: 'DOM geometry subtraction',
        ...metaBase,
      } };
      emit(node, rr, { id: `${idBase}:res:${i}`, text: `residual ${i}` });
      const zone = zones[zones.length - 1];
      if (budgetGroup) budgetGroup.list.push({ rect: rr, cls: c.cls, category: c.category, zone });
    });
  };

  // ---- per-surface counterfactual tests ----
  const directTextRects = (el, clip) => {
    const out = [];
    for (const n of el.childNodes) {
      if (n.nodeType !== 3 || !n.textContent || !n.textContent.trim()) continue;
      try {
        const range = doc.createRange();
        range.selectNodeContents(n);
        for (const rr of range.getClientRects()) {
          const c = inter({ x: rr.x, y: rr.y, w: rr.width, h: rr.height, right: rr.right, bottom: rr.bottom, area: rr.width * rr.height }, clip);
          if (c && c.area > 1) out.push(c);
        }
      } catch { /* range unsupported */ }
    }
    return out;
  };
  const contentRects = (el, clip) => {
    const out = [];
    for (const d of el.querySelectorAll('*')) {
      if (!visible(d)) continue;
      const r = rectOf(d);
      const c = inter(r, clip);
      if (c && c.area > 1) out.push(c);
    }
    out.push(...directTextRects(el, clip));
    return out;
  };
  const bboxOf = (rects) => {
    if (!rects.length) return null;
    const x0 = Math.min(...rects.map((r) => r.x)), y0 = Math.min(...rects.map((r) => r.y));
    const x1 = Math.max(...rects.map((r) => r.right)), y1 = Math.max(...rects.map((r) => r.bottom));
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0, right: x1, bottom: y1, area: (x1 - x0) * (y1 - y0) };
  };

  const SLACK_MIN_AREA = 24000;
  const SLACK_MIN_RATIO = 0.18;
  // Process one declared leaf element: apply maxArea cap and the shrink
  // counterfactual, emitting a geometrically exact set of zones.
  const processLeaf = (node, el, r, id, text) => {
    const meta = node.meta || {};
    const base = { task: config.task, target: config.target };
    // size counterfactual: surface larger than its declared useful area
    if (meta.maxArea && r.area > meta.maxArea) {
      const scale = Math.sqrt(meta.maxArea / r.area);
      const uw = r.w * scale, uh = r.h * scale;
      const useful = { x: r.x + (r.w - uw) / 2, y: r.y + (r.h - uh) / 2, w: uw, h: uh, right: 0, bottom: 0, area: meta.maxArea };
      useful.right = useful.x + uw; useful.bottom = useful.y + uh;
      emit({ ...node, meta: { ...meta, counterfactual: `size test: area ${Math.round(r.area)} exceeds declared useful ${meta.maxArea}; excess carved as slack`, evidence: 'DOM geometry + declared maximum' } }, useful, { id, text });
      emitResiduals(r, [useful], { purpose: `${meta.purpose} — oversized surface slack`, category: 'oversized-surface' }, `${id}::over`, r, base);
      return;
    }
    const kids = contentRects(el, r);
    if (!kids.length) {
      const atomic = !(el.textContent || '').replace(/\s+/g, '');
      emit(node, r, { id, text });
      const z = zones[zones.length - 1];
      z.counterfactual = atomic
        ? 'shrink test: atomic surface (no measurable content); minimum size is purpose-declared'
        : 'shrink test: text-only surface; atomic for geometric purposes';
      z.evidence = atomic ? 'DOM geometry; no element/text content rects' : 'DOM text content';
      return;
    }
    const contentBox = bboxOf(kids);
    const slackArea = r.area - Math.min(r.area, contentBox.area);
    const carve = slackArea > SLACK_MIN_AREA && slackArea > r.area * SLACK_MIN_RATIO && contentBox.area > 1;
    if (!carve) {
      emit(node, r, { id, text });
      const z = zones[zones.length - 1];
      z.counterfactual = `shrink test: content covers ${Math.round((contentBox.area / r.area) * 100)}% of surface; no recoverable slack band`;
      z.evidence = 'DOM geometry: descendant + text rects';
      return;
    }
    emit({ ...node, meta: { ...meta, counterfactual: `shrink test: content bbox covers ${Math.round((contentBox.area / r.area) * 100)}%; ${Math.round(slackArea)}px² slack carved and classified`, evidence: 'DOM geometry: descendant + text rects' } }, contentBox, { id, text });
    const slackGroup = { paneArea: r.area, paneH: r.h, list: [] };
    emitResiduals(r, [contentBox], { purpose: `${meta.purpose} — interior slack`, category: 'surface-slack' }, `${id}::slack`, r, base, slackGroup);
    applySpacingBudget(slackGroup);
  };

  // Pane-level records for the counterfactual probe harness: each pane's
  // own geometry plus the classified area of its residual pieces, so the
  // harness can target compact/aspect experiments without re-deriving ids.
  const panes = [];

  const processPane = (node, el, path) => {
    const r = rectOf(el);
    if (r.area < 1) return;
    const group = { paneArea: r.area, paneH: r.h, list: [] };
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
    emitResiduals(r, holes, node.residual, `${path}::residual`, r, {}, group);
    applySpacingBudget(group);
    panes.push({
      id: path, sel: node.sel,
      x: Math.round(r.x * 100) / 100, y: Math.round(r.y * 100) / 100,
      w: Math.round(r.w * 100) / 100, h: Math.round(r.h * 100) / 100,
      residJ: Math.round(group.list.filter((p) => p.cls === 'J').reduce((a, p) => a + p.rect.area, 0) * 100) / 100,
      residW: Math.round(group.list.filter((p) => p.cls === 'W').reduce((a, p) => a + p.rect.area, 0) * 100) / 100,
      residX: Math.round(group.list.filter((p) => p.cls === 'X').reduce((a, p) => a + p.rect.area, 0) * 100) / 100,
    });
    childInfos.forEach((ci) => {
      const dup = childInfos.filter((x) => x.child === ci.child).length > 1;
      const base = `${path}/${ci.child.id || slug(ci.child.sel)}${dup ? `:${ci.idx}` : ''}`;
      if (ci.child.kind === 'pane') processPane(ci.child, ci.el, base);
      else processLeaf(ci.child, ci.el, ci.rect, base, textKey(ci.el));
    });
  };
  const measureNode = (node, scope, path) => {
    const els = node.sel === ':root' ? [doc.querySelector(node.sel)].filter(Boolean) : find(scope, node.sel);
    els.forEach((el, idx) => {
      const r = rectOf(el);
      if (r.area < 1) return;
      const base = `${path}/${node.id || slug(node.sel)}${els.length > 1 ? `:${idx}` : ''}`;
      if (node.kind === 'leaf') {
        processLeaf(node, el, r, base, textKey(el));
        return;
      }
      processPane(node, el, base);
    });
  };
  measureNode(config.root, doc, '');

  // Reclaimed viewport: window area the product surface does not claim.
  // A content-sized app legitimately returns screen real estate to the
  // desktop — it is neither used nor waste, so it is accounted as its own
  // class R and kept out of the waste error term. Only the common case is
  // modeled: the app spans the full window width from the top edge, so the
  // unreached area is a single bottom band.
  const appEl = doc.querySelector('.upapp');
  if (appEl) {
    const ar = rectOf(appEl);
    const fullWidth = Math.abs(ar.x) < 1 && ar.right >= viewport.w - 1 && ar.y <= 1;
    const reclaimed = fullWidth ? Math.max(0, viewport.h - ar.bottom) * viewport.w : 0;
    if (reclaimed > 1) {
      zones.push({
        id: 'app::reclaimed-viewport', sel: '.upapp::outside', kind: 'leaf',
        x: 0, y: Math.round(ar.bottom * 100) / 100, w: viewport.w,
        h: Math.round((viewport.h - ar.bottom) * 100) / 100,
        area: Math.round(reclaimed * 100) / 100,
        cls: 'R', category: 'reclaimed-viewport',
        purpose: 'viewport area outside the product surface — returned to the desktop',
        task: config.task || 'representative production state',
        target: config.target || 'unified-production surface',
        function: 'screen real estate reclaimed by content-sized surfaces',
        minimumBasis: 'zero — the app claims only the height its content needs',
        counterfactual: 'n/a — already reclaimed; refilling it with surface area is the audited failure mode',
        evidence: 'DOM geometry: viewport minus .upapp rect',
        text: 'reclaimed viewport',
      });
    }
  }

  // ---- delete counterfactual: duplicate displays ----
  // Sibling leaf zones with the same selector, same parent path and the
  // same normalized non-trivial text display the same information twice;
  // keep the first, classify the rest as waste.
  const normText = (t) => String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const bySibling = new Map();
  for (const z of zones) {
    if (z.kind !== 'leaf' || !z.text) continue;
    const parent = z.id.slice(0, z.id.lastIndexOf('/'));
    const key = `${parent}|${z.sel}|${normText(z.text)}`;
    if (!bySibling.has(key)) bySibling.set(key, []);
    bySibling.get(key).push(z);
  }
  let duplicates = 0;
  for (const group of bySibling.values()) {
    if (group.length < 2) continue;
    const t = normText(group[0].text);
    if (t.length < 8) continue;
    const areas = group.map((z) => z.area);
    const a0 = Math.min(...areas), a1 = Math.max(...areas);
    if (a1 > a0 * 2.5) continue;
    for (const z of group.slice(1)) {
      z.cls = 'W';
      z.category = 'duplicate-display';
      z.purpose = 'duplicate display of the same information';
      z.counterfactual = 'delete counterfactual: identical sibling surface removed without capability loss';
      z.evidence = `text="${z.text}" matches ${group.length - 1} sibling(s)`;
      duplicates++;
    }
  }

  const totals = { U: 0, J: 0, W: 0, X: 0, R: 0 };
  for (const z of zones) totals[z.cls] = (totals[z.cls] || 0) + z.area;
  totals.A = viewport.area;
  totals.sum = totals.U + totals.J + totals.W + totals.X + totals.R;
  totals.ledgerErrorPct = Math.abs(totals.sum - totals.A) / totals.A * 100;
  totals.reclaimedPct = totals.R / totals.A * 100;
  totals.wastePct = (totals.W + totals.X) / totals.A * 100;
  totals.wasteArea = totals.W + totals.X;
  totals.duplicates = duplicates;
  return { viewport, totals, zones, panes };
}
