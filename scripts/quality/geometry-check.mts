#!/usr/bin/env bun
/**
 * DOM geometry gate for the mockups.
 *
 * Verifies the structural contracts in docs/concept/design-system.md §5.4
 * against the real rendered DOM. These are the failures that a visual
 * review catches late and expensively: a ruler whose ticks are not evenly
 * spaced, a value column that drifts between rows, a tab that wraps.
 *
 * This gate proves the *contract*, never the visual quality. A passing
 * geometry check is a precondition for visual review, not a substitute.
 *
 * Usage:
 *   bun scripts/quality/geometry-check.mts [--port 8471] [--root mockups] [--facts out.json]
 */

import { chromium } from "playwright";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const opt = (name: string, fallback: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
};

const PORT = opt("port", "8471");
const ROOT = opt("root", "mockups");
const VARIANT = opt("variant", "");
const FACTS = opt("facts", "");
/* T06: --defect=<id> injects a known defect before measurement and
   --only=<stage> restricts the run to one stage, so negative fixtures
   can prove that a specific rule ID rejects a specific defect without
   paying for the full matrix every time. */
const DEFECT = opt("defect", "");
const ONLY = opt("only", "");
const BASE = `http://localhost:${PORT}`;
/* §1.16 の視覚言語は current だけに適用される。旧 variant は
   §1.15 時点の構造を再現するため、契約も variant で分岐する */
const V3 = VARIANT === "" || VARIANT === "current";
/* ADR-0008 採用 IA の surface。FR-06 分類 rail・FR-08 目盛・
   R06a scroll fade はこの集合にだけ適用する */
const ADOPTED = ["", "current", "canvas", "dockwin"].includes(VARIANT);

/* duration 短縮の正本は mockups/ui-kit.js の共有 helper。
   classic script の top-level const は page.evaluate からも
   同じ global lexical scope で解決できる */
declare const durToSec: (d: string, fps?: number) => number | null;
declare const fmtDurShort: (sec: number) => string;

type Failure = { stage: string; rule: string; detail: string };
const failures: Failure[] = [];
const facts: Record<string, unknown> = {};

const fail = (stage: string, rule: string, detail: string) =>
  failures.push({ stage, rule, detail });

const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
page.setDefaultNavigationTimeout(120000);

/* §5.4.3: keyframe を打てない property に diamond を出さない。
   fixture の非対象はこの集合で検査する(編集可否とは別の軸) */
const NON_KEYABLE_LABELS = new Set([
  "Source", "In", "Out", "Duration", "Stretch", "Controls", "Method",
  "Comp", "Track Matte", "Parent", "Color", "Text", "Font", "Fill",
]);

type Expect = {
  tag?: string; layer?: string; vsel?: number;
  graphScoped?: boolean; closed?: string[]; open?: string[];
  catalog?: boolean;
};

/* T06 negative fixtures: each defect reproduces one historically
   observed or contract-named failure mode. The negative runner asserts
   that the expected rule ID fires — a bare FAIL count proves nothing. */
const applyDefect = async (pg: typeof page, defect: string) => {
  switch (defect) {
    /* FR-02: four-sided accent frame on the selected timeline bar */
    case "sel-frame":
      await pg.addStyleTag({ content: ".layer-bar.selected{border:1px solid var(--accent)!important}" });
      break;
    /* FR-02: outline instead of border on the selected project row */
    case "sel-outline":
      await pg.addStyleTag({ content: ".footage.selected{outline:2px solid #ff4444!important}" });
      break;
    /* FR-02: inset ring on the selected project row */
    case "sel-inset":
      await pg.addStyleTag({ content: ".footage.selected{box-shadow:inset 0 0 0 2px var(--accent)!important}" });
      break;
    /* FR-03: keyed rows' value boxes shifted right — the trailing
       edge must not move when keyframe state changes */
    case "prop-shift":
      await pg.addStyleTag({ content: ".prop .p-value.keyed{transform:translateX(14px)!important}" });
      break;
    /* FR-03: X/Y vec columns swapped — X must stay left of Y.
       B03a: .pv-vec is a flex cluster, so the swap is injected via
       flex order rather than grid-column */
    case "vec-swap":
      await pg.addStyleTag({ content: ".pg-rows .pv-vec .pv-v[data-ax='x']{order:2!important}.pg-rows .pv-vec .pv-v[data-ax='y']{order:1!important}" });
      break;
    /* B05a: shell の stage slot が全面を覆い inspect/time と重なる
       配置崩壊 — workspace/dockwin で実際に起きた panel 重なりの
       再現。shell CSS を外した状態に相当する */
    case "shell-collapse":
      await pg.addStyleTag({ content: ".canvas-stage{position:absolute!important;inset:0;z-index:9}" });
      break;
    /* FR-06: classification colour rail on project rows (pseudo) */
    case "class-rail":
      await pg.addStyleTag({ content: ".footage{position:relative}.project-panel .footage::after{content:'';position:absolute;left:0;top:3px;bottom:3px;width:3px;background:var(--accent);border-radius:2px}" });
      break;
    /* FR-08: every major tick carries a full timecode again */
    case "ruler-long":
      await pg.evaluate(() => {
        document.querySelectorAll(".tl-ticks .tick.major span")
          .forEach((s) => { s.textContent = "00:00:00:00"; });
      });
      break;
    /* R06a: decorative bottom fade back on the timeline rows */
    case "tl-fade":
      await pg.addStyleTag({ content: ".tl-rows{mask-image:linear-gradient(to bottom,#000 55%,transparent 100%)!important}" });
      break;
    /* R04c: name slot squeezed so baseline names clip again */
    case "name-clip":
      await pg.addStyleTag({ content: ".project-panel .footage.media.flat .fname{max-width:30px!important}" });
      break;
    /* R04b: comp timecode misread as mm:ss — trail shows raw seconds */
    case "dur-wrong":
      await pg.evaluate(() => {
        const f = document.querySelector(".project-panel .footage.media.flat .ftrail");
        if (f) f.textContent = "240s";
      });
      break;
    /* R03b: one numeric glyph shifted off the group's anchor column */
    case "anchor-shift":
      await pg.evaluate(() => {
        const n = document.querySelector(".pg-rows .pv-vn, .pg-rows .pv-e");
        if (n instanceof HTMLElement) n.style.transform = "translateX(-9px)";
      });
      break;
    /* R03b: editable values lose the sunken affordance face */
    case "face-strip":
      await pg.addStyleTag({ content: ".p-value.editable,.pg-rows .prop .p-value.pv-vec.editable .pv-v,.pg-rows .pv-v{background:transparent!important}" });
      break;
    /* R03c: the digits move while the unit slot stays fixed — the
       digit+unit combined edge is unchanged, so only a numeric-only
       anchor can reject this */
    case "unit-num-shift":
      await pg.evaluate(() => {
        const n = document.querySelector(".pg-rows .pv-v:has(.pv-unit:not(:empty)) .pv-vn, .pg-rows .pv-v:has(.pv-unit:not(:empty)) .pv-e");
        if (n instanceof HTMLElement) n.style.transform = "translateX(-9px)";
      });
      break;
    /* R08: scopes stacked vertically again — one isolated plot, the
       rest pushed below the visible area */
    case "scope-stack":
      await pg.addStyleTag({ content: ".scope{flex-direction:column!important}.panel-body{flex-direction:column!important}" });
      break;
    /* R03d: numeric cell compressed while its anchor column stays —
       the tail must not ellipsis. prop-anchor measures the Range
       extent, which does not move, so only value-clip can reject */
    case "val-clip":
      await pg.addStyleTag({ content: ".pg-rows .pv-v .pv-vn, .pg-rows .pv-v .pv-e{width:7px!important}" });
      break;
    /* BL-01: the pre-#454 defect — selected/soloed head gained
       margin+width and shifted x 248->252, w 208->199. Re-injected
       verbatim so the state-invariance check must reject it */
    case "bl01-head-shift":
      await pg.addStyleTag({ content: "html[data-variant=\"current\"] .tl-row.selected .head, html[data-variant=\"current\"] .tl-row.soloed .head{margin:0 var(--space-1);width:calc(100% - var(--space-2))}" });
      break;
    /* BL-03: the pre-#454 double-radius — .pu kept its face but lost
       the space-1 inset, and .p-value fell back to radius-xs, so
       R_outer - R_inner no longer matched the real gap */
    case "bl03-double-radius":
      await pg.addStyleTag({ content: "html[data-variant=\"current\"] .pg-rows > .pu{padding:0} html[data-variant=\"current\"] .pg-rows > .pu .p-value{border-radius:var(--radius-xs)}" });
      break;
    default:
      throw new Error(`unknown defect: ${defect}`);
  }
};

const check = async (url: string, stage: string, expect: Expect = {}) => {
  await page.goto(url, { waitUntil: "domcontentloaded" });
  /* fixed sleep is not a readiness signal: under load a stalled
     navigation can leave an empty document, which then fails with a
     misleading single-rule report. Wait for the app root first. */
  await page.waitForSelector(".app > *", { timeout: 60000 });
  await page.waitForTimeout(300);
  if (DEFECT) await applyDefect(page, DEFECT);

  const m = await page.evaluate(() => {
    const box = (el: Element | null) => {
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
    };
    const rows = (sel: string) =>
      [...document.querySelectorAll(sel)].map((el) => ({
        ...(box(el)!),
        name: el.querySelector(".lname")?.textContent?.trim() ?? null,
      }));

    const head = rows(".tl-head .tl-row");
    const track = rows(".tl-rows .tl-row");
    /* bars belong to layer rows only; sub-rows (group/property/keyframe)
       have no bar. Pair each bar with its own row, not by list index. */
    const bars = [...document.querySelectorAll(".tl-rows .layer-bar")].map((el) => {
      const row = el.closest(".tl-row");
      const rr = row?.getBoundingClientRect();
      return {
        ...(box(el)!),
        kind: el.className.replace("layer-bar ", ""),
        row: rr ? { y: +rr.y.toFixed(2), h: +rr.height.toFixed(2) } : null,
      };
    });

    /* ruler: x of every major tick, and the label it carries.
       catalog は複数の timeline specimen を持つため、tick は
       .tl-ticks ごとの独立した時間軸としてグループ化する */
    const tickOf = (el: Element) => {
      const r = el.getBoundingClientRect();
      const sp = el.querySelector("span");
      const sr = sp?.getBoundingClientRect();
      return {
        x: +r.x.toFixed(2), major: el.classList.contains("major"),
        label: sp?.textContent ?? null,
        /* FR-08: label の実占有幅。長い timecode の反復と
           目盛ラベル同士の衝突を幾何で検査する */
        labelX: sr ? +sr.x.toFixed(2) : null,
        labelW: sr ? +sr.width.toFixed(2) : null,
      };
    };
    const rulerGroups = [...document.querySelectorAll(".tl-ticks")].map((t) =>
      [...t.querySelectorAll(".tick")].map(tickOf));
    const ruler = rulerGroups.flat();

    /* property rows: units are .prop rows; a .ppair expands into its
       .ppc cells so each cell is checked like a normal row. */
    const propUnits = [...document.querySelectorAll(".prop")]
      .flatMap((el) => el.classList.contains("ppair")
        ? [...el.querySelectorAll(".ppc")] : [el]);

    /* property rows: the trailing edge of every value cell, grouped by
       its semantic unit (§5.4.3). 整列の単位は「操作面」であり、
       .pg-rows(共有列系) → section → panel の順で最も近いまとまりを
       使う。パネル全体を 1 列に固定するのではなく、同じ操作面の
       内部で値が揃うことを検査する */
    const gridIdx = [...document.querySelectorAll(".pg-rows")];
    const specIdx = [...document.querySelectorAll(".spec, .specimen")];
    const grpOf = (el: Element) => {
      const g = el.closest(".pg-rows");
      if (g) return `grid:${gridIdx.indexOf(g)}`;
      /* catalog の specimen は独立した操作面。section/panel 単位で
         まとめると別 specimen の値列が混ざる */
      const sp = el.closest(".spec, .specimen");
      if (sp) return `spec:${specIdx.indexOf(sp)}`;
      const s = el.closest(".section");
      if (s) return `section:${s.querySelector(".s-head .title")?.textContent?.trim() ?? ""}`;
      const p = el.closest(".panel, .right, .center");
      return `panel:${p ? (p.querySelector(".tabstrip .tab.active")?.textContent?.trim()
        ?? p.querySelector(".panel-head .title")?.textContent?.trim()
        ?? p.className) : "?"}`;
    };
    /* R03b: alpha-based "has a painted face" test. bg-sunken computes
       as color(srgb …), so exact color strings cannot be compared. */
    const noFace = (c: string) =>
      !c || c === "transparent" || c === "rgba(0, 0, 0, 0)" ||
      /,\s*0\)$/.test(c) || /\/\s*0\s*\)$/.test(c);
    const rangeRight = (node: Node) => {
      const r = document.createRange();
      r.selectNodeContents(node);
      const b = r.getBoundingClientRect();
      r.detach();
      return +b.right.toFixed(2);
    };
    const props = propUnits.map((el) => {
      /* vec の .p-value は display:contents で面を持たない。
         X/Y の .pv-v をまとめた union box を値領域として使う */
      const vEl = el.querySelector(".p-value");
      const vvs = vEl ? [...vEl.querySelectorAll(".pv-v")] : [];
      let value = vEl ? box(vEl) : null;
      if (vvs.length) {
        const rs = vvs.map((n) => n.getBoundingClientRect());
        const x0 = Math.min(...rs.map((r) => r.x));
        const x1 = Math.max(...rs.map((r) => r.right));
        const y0 = Math.min(...rs.map((r) => r.y));
        const y1 = Math.max(...rs.map((r) => r.bottom));
        value = { x: +x0.toFixed(2), y: +y0.toFixed(2), w: +(x1 - x0).toFixed(2), h: +(y1 - y0).toFixed(2) };
      }
      const label = el.querySelector(".p-label");
      /* R03c numeric anchors: Range rect of the numeric glyphs alone
         (.pv-e / .pv-vn / first text node). numR is the trailing edge
         of the digits — the anchor that must line up across a group.
         The unit is an independent slot and must never be folded into
         the anchor (digit+unit used to hide an 8.6px numeric shift).
         Invisible (collapsed) rows have no box and are skipped. */
      const pvEl = el.querySelector(".p-value");
      const pvVvs = pvEl ? [...pvEl.querySelectorAll(".pv-v")] : [];
      const numScopes = pvVvs.length ? pvVvs : (pvEl ? [pvEl] : []);
      const nums = numScopes.map((sc) => {
        if (!sc.getBoundingClientRect().width) return { ax: sc.getAttribute("data-ax") || null, numR: null, unitR: null };
        const ed = sc.querySelector(".pv-e, .pv-vn, .pv-edtext");
        let numR: number | null = null;
        if (ed) numR = rangeRight(ed);
        else {
          for (const n of sc.childNodes) {
            if (n.nodeType === 3 && n.textContent?.trim()) { numR = rangeRight(n); break; }
          }
        }
        const unit = sc.querySelector(".pv-unit");
        const unitR = unit ? +unit.getBoundingClientRect().right.toFixed(2) : null;
        return {
          ax: sc.getAttribute("data-ax") || null,
          numR, unitR,
        };
      });
      /* R03b affordance: editable values must paint the sunken face
         (per .pv-v inside .pg-rows where the vec container is
         display:contents, on .p-value elsewhere); read-only and
         static values must paint none */
      const editable = !!pvEl && (pvEl.classList.contains("editable") ||
        !!pvEl.querySelector("[contenteditable]"));
      const pvCs = pvEl ? getComputedStyle(pvEl) : null;
      const faceScopes = pvVvs.length && pvCs?.display === "contents" ? pvVvs : (pvEl ? [pvEl] : []);
      const anyFace = faceScopes.some((sc) => !noFace(getComputedStyle(sc).backgroundColor));
      const faceBad = editable ? !anyFace : anyFace;
      return {
        grp: grpOf(el),
        /* .ppair のセルは行を 2 分割する独自の部分格子で、値の右端は
           セル端に揃う。共有列の trailing-edge 契約は行単位にだけ
           適用し、セル内部は prop-affix の順序契約で検査する */
        pairCell: el.classList.contains("ppc"),
        label: label?.textContent?.trim() ?? null,
        labelBox: box(label),
        value,
        affix: el.querySelector(".p-stopwatch") ? box(el.querySelector(".p-stopwatch")) : null,
        nums, editable, faceBad,
        /* R03c: only pv-num cells carry a numeric slot. choice/text/
           color/read rows have no numeric glyphs and must not enter
           the anchor comparison */
        numeric: !!pvEl && pvEl.classList.contains("pv-num"),
      };
    });

    /* §5.4.3 空間配置: .pg-rows 内で vec の X/Y は列位置を共有し、
       keyframe 状態に依らず affix 列も揃う。配置が意味から決まり
       keyframe add/remove で動かないことの DOM 証拠 */
    const axisCols = gridIdx.map((g, i) => {
      const xs: number[] = [], ys: number[] = [], zs: number[] = [], affixX: number[] = [];
      g.querySelectorAll(".prop:not(.ppair) .pv-v").forEach((v) => {
        const r = v.getBoundingClientRect();
        if (!r.width) return; /* 折りたたみ section の非表示行は列を持たない */
        const x = +r.x.toFixed(2);
        const ax = v.getAttribute("data-ax");
        /* B03: vector3 の Z は X/Y と別 bucket で同じ単一列契約を持つ */
        (ax === "x" ? xs : ax === "z" ? zs : ys).push(x);
      });
      g.querySelectorAll(".prop:not(.ppair) > .p-stopwatch").forEach((s) => {
        const r = s.getBoundingClientRect();
        if (r.width) affixX.push(+r.x.toFixed(2));
      });
      return { idx: i, xs, ys, zs, affixX };
    });

    const strips = [...document.querySelectorAll(".tabstrip")].map((strip) => ({
      /* 同じ列の strip をまとめる。列の id は右カラムのように祖先で決まる */
      column: strip.closest(".right, .left, .center")?.className ?? "",
      labels: [...strip.querySelectorAll(".tab")].map((el) => el.textContent?.trim() ?? ""),
    }));
    const tabs = [...document.querySelectorAll(".tabstrip")].flatMap((strip) =>
      [...strip.querySelectorAll(".tab")].map((el) => ({
        text: el.textContent?.trim() ?? "",
        ...(box(el)!),
        scrollH: el.scrollHeight,
        clientH: el.clientHeight,
        wraps: el.scrollWidth > el.clientWidth + 1,
      })),
    );

    /* panel bodies: the horizontal padding each one declares */
    const bodies = [...document.querySelectorAll(".panel-body")].map((el) => {
      const cs = getComputedStyle(el);
      return { padLeft: cs.paddingLeft, padRight: cs.paddingRight };
    });

    /* §5.8 decorative-lines: current bans decorative vertical rules. Check the
       known decorative hooks directly, then scan for any thin painted vertical
       rule that is not on the functional allowlist. */
    const decorativeLines: string[] = [];
    const pushLine = (label: string) => {
      if (!decorativeLines.includes(label)) decorativeLines.push(label);
    };
    const bannedVertical: [string, string][] = [
      [".tl-row .head .ops::before", "pseudo"],
      [".tl-row .head .xops::before", "pseudo"],
      [".tl-row .head .opsep", "el"],
      [".iods", "el"],
      [".graph .g-bar .g-sep", "el"],
      [".graph .g-kf", "el"],
      [".tabstrip .tab", "el"],
      [".seg button + button", "el"],
    ];
    const px = (v: string) => parseFloat(v) || 0;
    const transparent = (c: string) => !c || c === "transparent" || c === "rgba(0, 0, 0, 0)";
    const sig = (el: Element, pseudo = "") => {
      const cls = typeof el.className === "string"
        ? el.className.trim().split(/\s+/).filter(Boolean).map((c) => `.${c}`).join("")
        : "";
      return `${el.tagName.toLowerCase()}${cls}${pseudo}`;
    };
    const borderPaint = (cs: CSSStyleDeclaration) =>
      (px(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== "none") ||
      (px(cs.borderRightWidth) > 0 && cs.borderRightStyle !== "none") ||
      (px(cs.borderTopWidth) > 0 && cs.borderTopStyle !== "none") ||
      (px(cs.borderBottomWidth) > 0 && cs.borderBottomStyle !== "none");
    const THIN_LINE_ALLOW = /(?:^|\s)(?:playhead|snap-guide|tick|g-time-tick|g-val-tick|g-min-tick|g-bound|workarea|splitter|tsep|vrot|tl-nav-[\w-]+)(?=\s|$)/;
    const allowedThin = (el: Element) =>
      THIN_LINE_ALLOW.test(typeof el.className === "string" ? el.className : "");
    for (const [sel, kind] of bannedVertical) {
      const base = sel.replace(/::(before|after)$/, "");
      const pseudo = sel.includes("::") ? sel.slice(sel.indexOf("::")) : "";
      for (const el of document.querySelectorAll(base)) {
        const cs = kind === "pseudo" ? getComputedStyle(el, pseudo as any) : getComputedStyle(el);
        const w = px(cs.width), h = px(cs.height);
        const bw = px(cs.borderLeftWidth), br = px(cs.borderRightWidth);
        const painted = kind === "pseudo"
          ? cs.content !== "none" && cs.content !== "normal" &&
            (((w > 0 && w <= 2) || (bw > 0 && bw <= 2) || (br > 0 && br <= 2)) && h >= 8)
          : cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0" &&
            (((bw > 0 && cs.borderLeftStyle !== "none") || (br > 0 && cs.borderRightStyle !== "none")) ||
             ((w <= 2) && h >= 8 && !transparent(cs.backgroundColor)));
        if (painted) pushLine(`${kind}:${sig(el, pseudo)}`);
      }
    }
    for (const el of document.querySelectorAll("*")) {
      const allow = allowedThin(el);
      const rect = el.getBoundingClientRect();
      if (!allow && rect.width <= 2 && rect.height >= 8) {
        const cs = getComputedStyle(el);
        if (cs.display !== "none" && cs.visibility !== "hidden" && cs.opacity !== "0" &&
            (borderPaint(cs) || !transparent(cs.backgroundColor)))
          pushLine(`el:${sig(el)}`);
      }
      if (allow) continue;
      for (const pseudo of ["::before", "::after"] as const) {
        const pcs = getComputedStyle(el, pseudo);
        if (!pcs.content || pcs.content === "none" || pcs.content === "normal" || pcs.opacity === "0") continue;
        const w = px(pcs.width), h = px(pcs.height);
        const bw = px(pcs.borderLeftWidth), br = px(pcs.borderRightWidth);
        const thin = h >= 8 && ((w > 0 && w <= 2) ||
          ((bw > 0 && bw <= 2 && pcs.borderLeftStyle !== "none") ||
           (br > 0 && br <= 2 && pcs.borderRightStyle !== "none")));
        if (thin && (borderPaint(pcs) || !transparent(pcs.backgroundColor)))
          pushLine(`pseudo:${sig(el, pseudo)}`);
      }
    }

    /* §5.8 decorative-frames: a painted perimeter frame is reserved for
       bounded controls, media and selection surfaces. Readouts, sections
       and grouped surfaces convey structure with surface + radius +
       spacing or an inset ring, never a four-sided hairline. */
    const decorativeFrames: string[] = [];
    const FRAME_ALLOW = /(?:^|\s)(?:btn|input|select|seg|toolgroup|kbd|swatch|check|radio|switch|slider|spinner|progress|popover|menu|dialog|tooltip|ctxmenu|gsel|thumb|specimen|layer-bar|tl-nav-[\w-]+|gpt|ghandle|lmark|kfd|trim|workarea|playhead|snap-guide|tick|g-time-tick|g-val-tick|g-min-tick|g-bound|splitter|tsep|vrot|pv-swatch|pv-e|pv-vn|p-stopwatch|pwatch|keyable|tab|scope|cart|vpath|vsel|vroi|roi|frame|viewer|comp|status-dot|label-bar|aid|gc|vh|res|tc|transport|vstate|g-readout|scope-plot|radius-box|slider-track|slider-wrap)(?=\s|$)/;
    const allowedFrame = (el: Element) =>
      FRAME_ALLOW.test(typeof el.className === "string" ? el.className : "") ||
      !!el.closest("button,input,select,textarea,[contenteditable],.editable,.menu,.popover,.dialog");
    const framePaint = (cs: CSSStyleDeclaration) => {
      const sides = ["Top", "Right", "Bottom", "Left"] as const;
      return sides.every((s) =>
        px(cs[`border${s}Width` as keyof CSSStyleDeclaration] as string) > 0 &&
        cs[`border${s}Style` as keyof CSSStyleDeclaration] !== "none" &&
        !transparent(cs[`border${s}Color` as keyof CSSStyleDeclaration] as string));
    };
    for (const el of document.querySelectorAll("*")) {
      if (allowedFrame(el)) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
      if (framePaint(cs)) { decorativeFrames.push(`el:${sig(el)}`); continue; }
      for (const pseudo of ["::before", "::after"] as const) {
        const pcs = getComputedStyle(el, pseudo);
        if (!pcs.content || pcs.content === "none" || pcs.content === "normal" || pcs.opacity === "0") continue;
        if (framePaint(pcs)) decorativeFrames.push(`pseudo:${sig(el, pseudo)}`);
      }
    }

    /* FR-06: Project 行頭の分類 rail。採用面では分類 cue は小 chip
       (8px 角)で、行高に渡る細い縦線は element/pseudo/gradient を
       問わず禁止。label-bar(旧 rail)と全高 pseudo strip を検出する */
    const classRails: string[] = [];
    for (const el of document.querySelectorAll(".footage")) {
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      for (const bar of el.querySelectorAll(".label-bar")) {
        const cs = getComputedStyle(bar);
        /* .label-bar は分類 rail そのもの。採用面では chip に
           置き換わるため、サイズに関わらず存在自体が違反 */
        if (cs.display !== "none" && cs.visibility !== "hidden" &&
            !transparent(cs.backgroundColor))
          classRails.push(`el:${sig(el)} .label-bar`);
      }
      for (const pseudo of ["::before", "::after"] as const) {
        const pcs = getComputedStyle(el, pseudo);
        if (!pcs.content || pcs.content === "none" || pcs.content === "normal" ||
            pcs.opacity === "0") continue;
        const w = px(pcs.width), h = px(pcs.height);
        const bw = px(pcs.borderLeftWidth), br = px(pcs.borderRightWidth);
        const stripW = (w > 0 && w <= 6) || (bw > 0 && bw <= 3) || (br > 0 && br <= 3);
        const painted = !transparent(pcs.backgroundColor) ||
          (pcs.borderLeftStyle !== "none" && bw > 0) ||
          (pcs.borderRightStyle !== "none" && br > 0);
        /* position 指定の pseudo は computed height が used px を返す。
           auto/0 の pseudo は可視の rail を作らないので対象外 */
        if (stripW && painted && h >= r.height * 0.5)
          classRails.push(`pseudo:${sig(el, pseudo)}`);
      }
    }

    /* R04b/R04c: project rail rows. nameOver is the Range-rect glyph
       overflow past the element box (no tolerance); trail is checked
       against the canonical shortening of the declared data-dur at
       data-fps — the same durToSec/fmtDurShort the row renderer used */
    const projRows = [...document.querySelectorAll(".project-panel .footage.media.flat")].map((el) => {
      const fname = el.querySelector(".fname");
      let nameOver: number | null = null;
      if (fname) {
        const rr = document.createRange();
        rr.selectNodeContents(fname);
        const rb = rr.getBoundingClientRect();
        rr.detach();
        nameOver = +(rb.right - fname.getBoundingClientRect().right).toFixed(2);
      }
      const ftrail = el.querySelector(".ftrail");
      const dur = el.getAttribute("data-dur") ?? "";
      const fps = parseFloat(el.getAttribute("data-fps") ?? "") || 30;
      const sec = durToSec(dur, fps);
      return {
        name: el.getAttribute("data-pitem") ?? fname?.textContent?.trim() ?? "",
        nameOver,
        trail: ftrail?.textContent?.trim() ?? null,
        want: ftrail && sec !== null ? fmtDurShort(sec) : null,
      };
    });

    /* R06a: timeline の head/rows に装飾 fade を掛けない。
       mask が残ると最終行と行内操作が gradient に隠れる */
    const tlMasks = [".tl-head", ".tl-rows"].map((s) => {
      const el = document.querySelector(s);
      return el ? { sel: s, mask: getComputedStyle(el).maskImage || getComputedStyle(el).webkitMaskImage } : null;
    }).filter(Boolean);

    /* §5.8 PropertyRow optional elements: pv-read is a display-only
       value. It must not carry any editing affordance. */
    const readOnly = [...document.querySelectorAll(".p-value.pv-read")].map((el) => ({
      label: el.closest(".prop")?.querySelector(".p-label")?.textContent?.trim() ?? "",
      editable: el.classList.contains("editable"),
      ce: !!el.querySelector("[contenteditable], .pv-e"),
      afford: !!el.querySelector(".pslider, .eyedrop, .pv-link, .pv-swatch, svg"),
    }));

    return {
      head, track, bars, ruler, rulerGroups, props, tabs, bodies, strips,
      doc: { scrollW: document.documentElement.scrollWidth, scrollH: document.documentElement.scrollHeight },
      graph: box(document.querySelector(".graph")),
      decorativeLines,
      decorativeFrames,
      classRails,
      projRows,
      tlMasks,
      readOnly,
      tlHead: box(document.querySelector(".tl-head")),
      tlCorner: box(document.querySelector(".tl-corner")),
      /* the ruler playhead and the graph playhead must be the same instant,
         so they must land on the same x */
      rulerPlayhead: box(document.querySelector(".tl-ticks .playhead")),
      graphPlayhead: box(document.querySelector(".g-plot .playhead")),
      graphAxis: {
        hasTarget: !!document.querySelector(".g-target"),
        hasValueAxis: !!document.querySelector(".g-axis-y"),
        hasTimeAxis: !!document.querySelector(".g-axis-x"),
        valueTicks: document.querySelectorAll(".g-val-tick").length,
        timeTicks: document.querySelectorAll(".g-time-tick").length,
      },
      waveform: document.querySelectorAll(".layer-bar.audio svg").length,
      /* scopes must carry their own axes and units */
      scopes: [...document.querySelectorAll(".scope")].map((el) => {
        const r = el.getBoundingClientRect();
        const plot = el.querySelector(".scope-plot")?.getBoundingClientRect();
        const svg = el.querySelector(".scope-plot svg")?.getBoundingClientRect();
        return {
          caption: el.querySelector(".scope-cap")?.textContent?.trim() ?? null,
          hasAxis: !!el.querySelector(".scope-axis, .scope-ire, .scope-unit, .scope-legend"),
          /* R08: placement contract — every scope must keep a real plot
             inside the viewport, side by side with its siblings */
          rect: { x: +r.x.toFixed(2), y: +r.y.toFixed(2), r: +r.right.toFixed(2), b: +r.bottom.toFixed(2) },
          plot: plot ? { x: +plot.x.toFixed(2), y: +plot.y.toFixed(2),
            r: +plot.right.toFixed(2), b: +plot.bottom.toFixed(2),
            w: +plot.width.toFixed(2), h: +plot.height.toFixed(2) } : null,
          hasSvg: !!svg && svg.width > 0 && svg.height > 0,
          inViewport: r.left >= -0.5 && r.top >= -0.5 &&
            r.right <= innerWidth + 0.5 && r.bottom <= innerHeight + 0.5,
        };
      }),
      /* R03d: numeric values must render every glyph — prop-anchor
         alignment must not be bought by truncating digits. For each
         numeric target (.pv-vn / .pv-e / scalar .pv-num / .pv-read)
         compare scroll vs client width AND the text Range extent vs
         the nearest clipping ancestor; ellipsis-clipped ink still
         reports its full Range, so both signals are required. */
      valueClips: (() => {
        const clipAncestor = (el: Element) => {
          let anc: Element | null = el.parentElement;
          while (anc) {
            const s = getComputedStyle(anc);
            if (s.overflow !== "visible" || s.overflowX !== "visible") return anc;
            anc = anc.parentElement;
          }
          return null;
        };
        const rangeRect = (el: Element) => {
          const r = document.createRange(); r.selectNodeContents(el);
          const b = r.getBoundingClientRect(); r.detach(); return b;
        };
        /* horizontal only: panels scroll vertically by design, so a
           row below the scrollport fold is not a clip */
        const outside = (b: DOMRect, box: DOMRect) =>
          b.right > box.right + 1 || b.left < box.left - 1;
        const overlaps = (a: DOMRect, b: DOMRect) =>
          a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
        const clipOf = (el: Element) => {
          /* the clipping element is the numeric target itself
             (.pv-vn/.pv-e ellipsis) or the value box for scalar/read
             rows — never the flex cell, whose scroll size stays equal
             to its box while an inner target truncates */
          const tgt: Element = el.querySelector(".pv-e, .pv-vn") || el;
          const isText = tgt !== el || !!tgt.firstChild;
          const rb = isText ? rangeRect(tgt) : null;
          const tcs = getComputedStyle(tgt);
          const tgtClips = tcs.overflow !== "visible" || tcs.overflowX !== "visible";
          const anc = clipAncestor(tgt);
          const ab = (anc ?? tgt).getBoundingClientRect();
          const tb = tgt.getBoundingClientRect();
          /* collapsed/hidden specimens have a zero box — there is no
             visible ink to clip, so they are not a measurement */
          if (tb.width < 0.5 || tb.height < 0.5) return null;
          const hits: string[] = [];
          if (tgtClips && tgt.scrollWidth > tgt.clientWidth + 1) hits.push("scroll");
          if (rb && (outside(rb, ab) || outside(rb, tb))) hits.push("range");
          /* unit slot: its glyphs must stay inside the clipping
             ancestor and must not collide with sync/aux ink */
          const unit = el.querySelector(".pv-unit");
          if (unit && unit.textContent?.trim()) {
            const ub = rangeRect(unit);
            const uanc = clipAncestor(unit);
            if (outside(ub, (uanc ?? unit).getBoundingClientRect())) hits.push("unit-range");
            const ur = unit.getBoundingClientRect();
            for (const aux of el.querySelectorAll(".pv-link, .eyedrop, .pslider")) {
              if (overlaps(ur, aux.getBoundingClientRect())) { hits.push("unit-aux"); break; }
            }
          }
          return hits;
        };
        const out: { label: string | null; ax: string | null; kind: string; part: string }[] = [];
        let measured = 0;
        const scopes = [
          ...document.querySelectorAll(".prop .p-value.pv-vec .pv-v"),
          ...document.querySelectorAll(".prop .p-value.pv-num:not(.pv-vec)"),
          ...document.querySelectorAll(".p-value.pv-read"),
        ];
        for (const el of scopes) {
          const prop = el.closest(".prop");
          const label = prop?.querySelector(".p-label")?.textContent?.trim() ?? null;
          const ax = el.getAttribute("data-ax") ||
            (el.classList.contains("pv-read") ? "read" : "scalar");
          const kind = el.classList.contains("pv-v") ? "vec" :
            el.classList.contains("pv-read") ? "read" : "scalar";
          const hits = clipOf(el);
          if (hits === null) continue;
          measured++;
          for (const part of hits) out.push({ label, ax, kind, part });
        }
        return { clips: out, measured };
      })(),
      /* every property row must have exactly three cells: label | affix |
         value(視覚順)。A row missing a cell pushes its label into the
         wrong column and the label is silently truncated. */
      propRows: propUnits.map((el) => {
        const kids = [...el.children].map((c) => c.className);
        const label = el.querySelector(".p-label");
        return {
          kids,
          labelText: label?.textContent?.trim() ?? "",
          labelW: label ? +label.getBoundingClientRect().width.toFixed(1) : 0,
          labelScroll: label ? label.scrollWidth : 0,
        };
      }),
      /* v0.3.0 R02/R02a: 選択は面+明度+文字で示す。::before の端 bar も
         inset ring も四辺の装飾枠も既定表現にしない。輪郭は
         focus-visible のみ。hairline の行区切り(下辺のみ等)は
         選択表現ではないので四辺揃った枠だけを fail にする */
      selSurfaces: [...document.querySelectorAll(
        ".li.selected, .ti.selected, .tr.selected, .footage.selected, .tl-row.selected .head, .layer-bar.selected, .gc.sel")]
        .map((el) => {
          const cs = getComputedStyle(el);
          const tr = (c: string) => !c || c === "transparent" || c === "rgba(0, 0, 0, 0)";
          const px = (v: string) => parseFloat(v) || 0;
          const painted = (s: "Top" | "Right" | "Bottom" | "Left") =>
            px(cs[`border${s}Width` as keyof CSSStyleDeclaration] as string) > 0 &&
            cs[`border${s}Style` as keyof CSSStyleDeclaration] !== "none" &&
            !tr(cs[`border${s}Color` as keyof CSSStyleDeclaration] as string);
          const sides = [
            painted("Top"), painted("Right"), painted("Bottom"), painted("Left"),
          ];
          const outlinePainted =
            px(cs.outlineWidth) > 0 && cs.outlineStyle !== "none" &&
            !tr(cs.outlineColor);
          return {
            cls: el.className,
            before: getComputedStyle(el, "::before").content,
            ring: cs.boxShadow,
            frame: sides.every(Boolean),
            outline: outlinePainted,
          };
        }),
      /* §1.16 tabs: active は丸みのある選択面。下線 accent は使わない */
      activeTabs: [...document.querySelectorAll(".tabstrip .tab.active")]
        .map((el) => ({
          radius: getComputedStyle(el).borderTopLeftRadius,
          shadow: getComputedStyle(el).boxShadow,
        })),
      /* §1.16 inspector: 値セルは枠を持たない。編集可能な値だけが
         hover/focus で操作面を持つ */
      valueChrome: [...document.querySelectorAll(".prop .p-value")].slice(0, 20)
        .map((el) => {
          const cs = getComputedStyle(el);
          return {
            border: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].join("/"),
            bg: cs.backgroundColor,
          };
        }),
      /* the viewer timecode must not sit inside the comp artwork */
      tcInsideFrame: (() => {
        const tc = document.querySelector(".viewer .tc");
        const fr = document.querySelector(".viewer .frame");
        if (!tc || !fr) return false;
        const a = tc.getBoundingClientRect(), b = fr.getBoundingClientRect();
        return a.x < b.right && a.right > b.x && a.y < b.bottom && a.y + a.height > b.y;
      })(),
      /* selection must name one object, and it must be the highlighted one */
      selectedNames: [...document.querySelectorAll(".ti.selected .fname, .li.selected .fname, .tl-row.selected .lname")]
        .map((el) => el.textContent?.trim() ?? ""),
      statusSelection: document.querySelector(".statusbar span:last-child")?.textContent?.trim() ?? null,
      frame: box(document.querySelector(".viewer .frame")),
      checker: document.querySelectorAll(".viewer .checker").length,
      /* §1.16 selection-scoped contracts: inspector・overlay・graph が
         選択 layer と同じ対象を指すことを DOM から読む */
      /* inspector は shell ごとに wrapper が違う(workbench=.right.panel、
         canvas/dockwin=.canvas-inspect/.dw-inspect)。EC panel 自体は
         どの shell でも .panel.ec を持つ */
      ecName: document.querySelector(".panel.ec .effect-head .ename")
        ?.textContent?.trim() ?? null,
      vselCount: document.querySelectorAll(".vsel").length,
      gEmpty: !!document.querySelector(".g-empty"),
      gcNa: document.querySelectorAll(".gc.na").length,
      sectionStates: [...document.querySelectorAll(".panel.ec .section")].map((s) => ({
        title: s.querySelector(".s-head .title")?.textContent?.trim() ?? "",
        open: !s.classList.contains("collapsed"),
      })),
      keyableLabels: propUnits
        .map((el) => ({ sw: el.querySelector(".p-stopwatch.keyable"), el }))
        .filter((x) => x.sw)
        .map(({ el }) => el.querySelector(".p-label")?.textContent?.trim() ?? ""),
      /* tab の親子輪郭: active tab が内容面へ連続するかを computed
         style で読む。固定の角丸値ではなく「継ぎ目が見えない」ことが
         契約。foot(::after)の面色が tab 直下の実面色と一致し、
         tab 自身の面色もその面と同じであることを確認する */
      tabCorners: [...document.querySelectorAll(".tabstrip")].map((strip) => {
        const t = strip.querySelector(".tab.active");
        if (!t) return null;
        const cs = getComputedStyle(t);
        const foot = getComputedStyle(t, "::after");
        /* strip の直下の実面色: 次 sibling を辿り、透明なら祖先へ */
        let below: Element | null = strip.nextElementSibling;
        let belowBg = "";
        while (below) {
          const bg = getComputedStyle(below).backgroundColor;
          if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") { belowBg = bg; break; }
          below = below.parentElement;
        }
        return {
          strip: strip.className,
          tl: cs.borderTopLeftRadius, tr: cs.borderTopRightRadius,
          bl: cs.borderBottomLeftRadius, br: cs.borderBottomRightRadius,
          footH: foot.height, footBg: foot.backgroundColor,
          tabBg: cs.backgroundColor, belowBg,
        };
      }).filter((x): x is NonNullable<typeof x> => x !== null),
      /* §5.4.3 keyframe affordance の 3 状態を computed pseudo-element
         で照合する。class 名の検査だけでは旧 CSS の :has() 規則が
         非対象へ diamond を出し続ける退行を検出できない */
      affixState: propUnits.map((el) => {
        const sw = el.querySelector(".p-stopwatch");
        if (!sw) return null;
        const cs = getComputedStyle(sw, "::before");
        return {
          label: el.querySelector(".p-label")?.textContent?.trim() ?? "",
          cls: sw.className,
          content: cs.content,
          bw: parseFloat(cs.borderTopWidth) || 0,
          hasIcon: !!sw.querySelector("svg"),
        };
      }).filter((x): x is NonNullable<typeof x> => x !== null),
      /* 空間配置の列証拠: .pg-rows ごとの X/Y/affix 列位置 */
      axisCols,
      /* B05a: shell slot の実測 box。compose 済み shell
         (canvas/da/dw prefix) だけが対象 — 旧 .dock/.main
         構成の stage では空になり rule は skip される。
         .da-aux は .da-stage の内側にネストするため top-level
         slot だけを採る */
      shellSlots: [...document.querySelectorAll(
        ".canvas-media,.canvas-stage,.canvas-inspect,.canvas-time," +
        ".da-media,.da-stage,.da-time,.da-inspect," +
        ".dw-media,.dw-stage,.dw-inspect,.dw-time")]
        .map((el) => {
          const r = el.getBoundingClientRect();
          return { cls: String(el.className),
            x: +r.x.toFixed(1), y: +r.y.toFixed(1),
            w: +r.width.toFixed(1), h: +r.height.toFixed(1) };
        }),
      /* 意味 unit の面構造: .pg-rows 直下の .pu surface と行構成 */
      propBlocks: [...document.querySelectorAll(".ec .pg-rows")].map((g, i) => ({
        idx: i,
        caps: [...g.querySelectorAll(":scope > .pb-cap")].length,
        units: [...g.querySelectorAll(":scope > .pu")].map((u) => ({
          rows: u.querySelectorAll(":scope > .prop, :scope > .prop.ppair").length,
        })),
        pairs: g.querySelectorAll(".prop.ppair").length,
        rows: g.querySelectorAll(":scope > .prop").length,
      })),
    };
  });

  facts[`${stage}${expect.tag ? `:${expect.tag}` : ""}`] = m;

  /* --- rule: page fits the viewport (no accidental overflow) ---
     catalog は全部品を縦に並べる一覧なので高さ制約の対象外 */
  if (!expect.catalog && (m.doc.scrollW > 1600 || m.doc.scrollH > 900))
    fail(stage, "viewport-fit", `document scroll ${m.doc.scrollW}x${m.doc.scrollH} exceeds 1600x900`);

  /* --- rule: shell-layout (B05a) — compose した shell の各 slot が
     正の面積・viewport 内・兄弟非重複であること。旧崩壊
     (unstyled な別 shell class の混入・panel の重なり・viewer の
     圧縮)はここで拒否する。dock の .da-aux は .da-stage 内に
     ネストするため top-level slot 同士だけを比較する */
  if (m.shellSlots?.length) {
    const overlaps = (a: any, b: any) =>
      Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 2 &&
      Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 2;
    for (const s of m.shellSlots) {
      if (!(s.w > 20 && s.h > 20))
        fail(stage, "shell-layout", `${s.cls} degenerate ${s.w}x${s.h}`);
      if (s.x < -1 || s.y < -1 || s.x + s.w > 1601 || s.y + s.h > 901)
        fail(stage, "shell-layout", `${s.cls} outside viewport (${s.x},${s.y} ${s.w}x${s.h})`);
    }
    for (let i = 0; i < m.shellSlots.length; i++)
      for (let j = i + 1; j < m.shellSlots.length; j++)
        if (overlaps(m.shellSlots[i], m.shellSlots[j]))
          fail(stage, "shell-layout",
            `${m.shellSlots[i].cls} overlaps ${m.shellSlots[j].cls}`);
  }

  /* --- rule: timeline head and track rows align 1:1 --- */
  if (m.head.length !== m.track.length)
    fail(stage, "timeline-rows", `head has ${m.head.length} rows, track has ${m.track.length}`);
  m.head.forEach((h, i) => {
    const t = m.track[i];
    if (!t) return;
    if (Math.abs(h.y - t.y) > 0.5)
      fail(stage, "timeline-rows", `row ${i} "${h.name}": head y=${h.y} vs track y=${t.y}`);
    if (Math.abs(h.h - t.h) > 0.5)
      fail(stage, "timeline-rows", `row ${i} "${h.name}": head h=${h.h} vs track h=${t.h}`);
  });

  /* --- rule: layer bar fits inside its row and is centred --- */
  for (const bar of m.bars) {
    const t = bar.row;
    if (!t) { fail(stage, "timeline-bar", "a bar has no owning row"); continue; }
    if (bar.h > t.h) fail(stage, "timeline-bar", `bar h=${bar.h} exceeds row h=${t.h}`);
    const centre = bar.y + bar.h / 2;
    const rowCentre = t.y + t.h / 2;
    if (Math.abs(centre - rowCentre) > 0.6)
      fail(stage, "timeline-bar", `bar centre ${centre} vs row centre ${rowCentre}`);
  }

  /* --- rule: ruler ticks are evenly spaced (one time grid per
     .tl-ticks; catalog holds several independent rulers) --- */
  for (const ticks of m.rulerGroups ?? [m.ruler]) {
    const majors = ticks.filter((r: any) => r.major);
    if (majors.length >= 3) {
      const gaps = majors.slice(1).map((r: any, i: number) => +(r.x - majors[i].x).toFixed(2));
      const min = Math.min(...gaps);
      const max = Math.max(...gaps);
      if (max - min > 1)
        fail(stage, "ruler-grid", `major tick gaps uneven: ${gaps.join(", ")}`);
    }
  }

  /* --- FR-08: adopted ruler labels are short position labels, not
     repeated full timecodes, and adjacent labels must not collide --- */
  if (ADOPTED) {
    for (const [gi, ticks] of (m.rulerGroups ?? [m.ruler]).entries()) {
      const majors = ticks.filter((r: any) => r.major && r.label);
      if (majors.length < 3) continue;
      const long = majors.filter((r: any) =>
        (r.label ?? "").includes(":") || (r.label ?? "").length > 5);
      if (long.length / majors.length > 0.5)
        fail(stage, "ruler-label",
          `ruler ${gi}: ${long.length}/${majors.length} major labels are full timecodes (${long.slice(0, 3).map((r: any) => r.label).join(", ")})`);
      const sorted = [...majors].sort((a: any, b: any) => a.labelX - b.labelX);
      for (let i = 1; i < sorted.length; i++) {
        const prev = sorted[i - 1], cur = sorted[i];
        if (prev.labelX != null && prev.labelW != null && cur.labelX != null &&
            prev.labelX + prev.labelW > cur.labelX + 1)
          fail(stage, "ruler-label",
            `ruler ${gi}: labels "${prev.label}" and "${cur.label}" overlap`);
      }
    }
  }

  /* --- FR-06 / R06a / coverage: adopted-surface contracts --- */
  if (ADOPTED) {
    for (const rail of m.classRails ?? [])
      fail(stage, "class-rail", `project row shows a classification rail: ${rail}`);
    for (const t of m.tlMasks ?? []) {
      if (t.mask && t.mask !== "none")
        fail(stage, "tl-scroll-fade", `${t.sel} carries a decorative mask (${t.mask})`);
    }
    /* T06: 計測対象が空なら PASS にしない。selector の空振りや
       描画欠落を「違反なし」と誤認しないための coverage 契約 */
    if (!expect.catalog && stage === "composite") {
      if (!m.selSurfaces?.length)
        fail(stage, "measurement-coverage", "no selected surfaces were measured");
      if (!m.props?.length)
        fail(stage, "measurement-coverage", "no property rows were measured");
      const majors = (m.rulerGroups ?? [m.ruler]).flat()
        .filter((r: any) => r.major).length;
      if (majors < 3)
        fail(stage, "measurement-coverage", `only ${majors} major ruler ticks measured`);
    }
  }

  /* --- rule: property values share one trailing edge within each
     semantic unit (§5.4.3). 整列の単位は操作面(.pg-rows の共有列系 /
     section / panel の最も近いまとまり)であり、異なる面の値が
     たまたま揃うことは要求しない --- */
  const byGroup = new Map<string, number[]>();
  for (const p of m.props) {
    if (p.pairCell || p.value?.x === undefined) continue;
    const list = byGroup.get(p.grp) ?? [];
    list.push(+(p.value.x + p.value.w).toFixed(2));
    byGroup.set(p.grp, list);
  }
  for (const [grp, rs] of byGroup) {
    /* サブピクセルの丸めを許容するため 0.6px 以内は同じ列とみなす */
    const clusters: number[][] = [];
    for (const r of rs) {
      const c = clusters.find((g) => Math.abs(g[0] - r) <= 0.6);
      if (c) c.push(r); else clusters.push([r]);
    }
    if (clusters.length > 1)
      fail(stage, "prop-trail", `group "${grp}": value trailing edge differs across rows: ${clusters.map((g) => g[0]).join(", ")}`);
  }

  /* --- R04b/R04c: project rail. duration trail must equal the
     canonical shortening of the declared source duration+fps, and
     every baseline name must render without glyph overflow --- */
  if (ADOPTED) {
    for (const p of m.projRows ?? []) {
      if (p.nameOver !== null && p.nameOver > 0.5)
        fail(stage, "project-name-fit", `"${p.name}": name glyphs overflow the row by ${p.nameOver}px`);
      if (p.trail !== null && p.want !== null && p.trail !== p.want)
        fail(stage, "project-duration", `"${p.name}": trail "${p.trail}" != canonical "${p.want}"`);
    }
  }

  /* --- R03c: numeric anchors + affordance faces (§1.16 current
     のみ。canvas/dockwin は評価対象の旧視覚を保持し、catalog は
     部品 specimen 面なので app inspector の affordance 契約の
     対象外) ---
     同一 semantic unit 内で、数値 glyph そのものの右端 anchor は
     対応 slot ごとに 1 CSS px 以内で一致する。unit は独立 slot で
     あり anchor に畳み込まない — digit+unit の合算は数値だけが
     動く欠陥を隠す。比較対象が不足する group/axis は PASS にせず
     未検証として fail する */
  if (V3 && !expect.catalog) {
    const anchorGroups = new Map<string, { right: number; label: string }[]>();
    const bucketExpected = new Map<string, number>();
    const grpNumericRows = new Map<string, number>();
    for (const p of m.props) {
      if (p.pairCell || !p.numeric) continue;
      grpNumericRows.set(p.grp, (grpNumericRows.get(p.grp) ?? 0) + 1);
      for (const n of p.nums ?? []) {
        const key = `${p.grp}|${n.ax ?? "scalar"}`;
        bucketExpected.set(key, (bucketExpected.get(key) ?? 0) + 1);
        if (n.numR === null || n.numR === undefined) continue;
        const list = anchorGroups.get(key) ?? [];
        list.push({ right: n.numR, label: p.label ?? "?" });
        anchorGroups.set(key, list);
      }
    }
    for (const [key, expected] of bucketExpected) {
      const rs = anchorGroups.get(key) ?? [];
      if (expected >= 2 && rs.length < 2)
        fail(stage, "prop-anchor",
          `group "${key}": only ${rs.length}/${expected} numeric anchors measurable — comparison target insufficient`);
      if (rs.length < 2) continue;
      const lo = Math.min(...rs.map((r) => r.right));
      const hi = Math.max(...rs.map((r) => r.right));
      if (hi - lo > 1)
        fail(stage, "prop-anchor",
          `group "${key}": numeric anchors spread ${(hi - lo).toFixed(1)}px across ${rs.map((r) => r.label).join(", ")}`);
    }
    /* 数値行が複数ある group で、どの軸 bucket も 2 件以上を
       実測できない場合は整列を検証できていない — 未検証を
       PASS にしない */
    for (const [grp, count] of grpNumericRows) {
      if (count < 2) continue;
      const comparable = [...anchorGroups.entries()]
        .some(([k, rs]) => k.startsWith(`${grp}|`) && rs.length >= 2);
      if (!comparable)
        fail(stage, "prop-anchor",
          `group "${grp}": ${count} numeric rows but no axis bucket yielded >=2 measurable anchors`);
    }
    /* affordance: editable ⇒ sunken の値面、read-only/静的 ⇒ 面なし。
       keyed が面を消してはいけない(.p-value.keyed:not(.editable)) */
    for (const p of m.props) {
      if (p.faceBad)
        fail(stage, "value-affordance",
          `"${p.label}": ${p.editable ? "editable value has no sunken face" : "non-editable value carries a face"}`);
    }
  }

  /* --- rule: numeric values must render in full (R03d) ---
     numeric-only anchor alignment must not be bought by truncating
     digits, units or aux ink. Independent of prop-anchor: a cell can
     keep its anchor and still ellipsis its tail. Empty measurement
     is not a pass on inspector-bearing surfaces. */
  for (const c of m.valueClips.clips)
    fail(stage, "value-clip",
      `"${c.label ?? "?"}" ${c.ax}: ${c.kind} value ${c.part} clipped/overflows`);
  if (["composite", "animate", "catalog"].includes(stage) && m.valueClips.measured === 0)
    fail(stage, "value-clip", "no numeric value cells measured — comparison target insufficient");

  /* --- rule: keyframe affordance and label keep a readable order ---
     v3(§1.16): label → affordance → value。旧 variant: affordance は値の左 */
  for (const p of m.props) {
    if (!p.affix || !p.value || !p.labelBox) continue;
    if (V3) {
      const labelRight = p.labelBox.x + p.labelBox.w;
      const affixRight = p.affix.x + p.affix.w;
      if (p.affix.x < labelRight - 0.6)
        fail(stage, "prop-affix", `"${p.label}": affordance overlaps the label`);
      if (affixRight > p.value.x + 0.6)
        fail(stage, "prop-affix", `"${p.label}": affordance is right of the value`);
    } else if (p.affix.x > p.value.x) {
      fail(stage, "prop-affix", `"${p.label}": affordance is right of the value`);
    }
  }

  /* --- §1.16 rules: selection surface / tab shape / borderless values --- */
  if (V3) {
    for (const s of m.selSurfaces) {
      if (s.before !== "none")
        fail(stage, "selection-surface", `${s.cls}: selection still uses a ::before edge bar`);
      if (s.ring.includes("inset"))
        fail(stage, "selection-surface", `${s.cls}: selection still uses an inset ring (${s.ring})`);
      if (s.frame)
        fail(stage, "selection-surface", `${s.cls}: selection still uses a four-sided frame`);
      if (s.outline)
        fail(stage, "selection-surface", `${s.cls}: selection still uses an outline`);
    }
    for (const t of m.activeTabs) {
      if (t.radius === "0px")
        fail(stage, "tab-shape", "active tab has no rounded selection surface");
      if (t.shadow.includes("-2px"))
        fail(stage, "tab-shape", "active tab still carries the underline accent");
    }
    /* 親子輪郭の連続性: active tab は上辺を丸めた選択面で、その下辺は
       内容面と同じ色の面(foot)で継ぎ目を消す。角丸の値そのものは
       契約にしない — 親子関係から輪郭が連続することだけを見る */
    for (const t of m.tabCorners ?? []) {
      if (t.tl === "0px" || t.tr === "0px")
        fail(stage, "tab-shape", `${t.strip}: active tab has no rounded top corners`);
      if (/vtabs|etabs/.test(t.strip)) {
        if (t.footH !== "1px")
          fail(stage, "tab-shape", `${t.strip}: active tab does not continue into the content surface (foot=${t.footH})`);
        if (t.footBg && t.belowBg && t.footBg !== t.belowBg)
          fail(stage, "tab-shape", `${t.strip}: tab foot color ${t.footBg} differs from content surface ${t.belowBg}`);
        if (t.tabBg && t.belowBg && t.tabBg !== t.belowBg)
          fail(stage, "tab-shape", `${t.strip}: tab face ${t.tabBg} differs from content surface ${t.belowBg}`);
      }
    }
    /* keyframe affordance は keyable な property にだけ出す。
       Source/Parent/Text のような非対象へ diamond を出すと
       「ここでキーを打てる」という誤った affordance になる */
    for (const label of m.keyableLabels ?? []) {
      if (NON_KEYABLE_LABELS.has(label))
        fail(stage, "keyable-affix", `"${label}" shows a keyframe diamond but is not keyframe-able`);
    }
    /* computed pseudo-element による 3 状態の照合。class だけでは
       旧 :has() 規則など別経路の diamond を検出できない */
    for (const a of m.affixState ?? []) {
      const hasDiamond = a.content !== "none" && a.bw > 0;
      if (a.cls.includes("keyable") && !hasDiamond)
        fail(stage, "keyable-affix", `"${a.label}": keyable row shows no diamond (::before content=${a.content})`);
      if ((a.cls.includes("on") || !a.cls.includes("keyable")) && hasDiamond)
        fail(stage, "keyable-affix", `"${a.label}": non-keyable/keyed row shows a diamond (::before bw=${a.bw}px)`);
      if (a.cls.includes("on") && !a.hasIcon)
        fail(stage, "keyable-affix", `"${a.label}": keyed row has no key icon`);
    }
    /* §5.4.3 空間配置: .pg-rows 内で vec の X/Y はそれぞれ 1 つの
       列位置を共有し、X は Y の左にある。keyframe 状態は配置を
       変えないので、affix(stopwatch)列も行間で揃う */
    const distinct = (xs: number[]) => {
      const cols: number[][] = [];
      for (const x of xs) {
        const c = cols.find((g) => Math.abs(g[0] - x) <= 0.6);
        if (c) c.push(x); else cols.push([x]);
      }
      return cols.map((g) => +(g.reduce((a, b) => a + b, 0) / g.length).toFixed(2));
    };
    for (const g of m.axisCols ?? []) {
      if (g.xs.length) {
        const xc = distinct(g.xs);
        if (xc.length > 1)
          fail(stage, "prop-axis", `grid ${g.idx}: X fields occupy ${xc.length} columns (${xc.join(", ")})`);
      }
      if (g.ys.length) {
        const yc = distinct(g.ys);
        if (yc.length > 1)
          fail(stage, "prop-axis", `grid ${g.idx}: Y fields occupy ${yc.length} columns (${yc.join(", ")})`);
        const xc = distinct(g.xs), ycc = distinct(g.ys);
        if (xc.length === 1 && ycc.length === 1 && xc[0] >= ycc[0])
          fail(stage, "prop-axis", `grid ${g.idx}: X column (${xc[0]}) is not left of Y column (${ycc[0]})`);
      }
      if (g.zs?.length) {
        const zc = distinct(g.zs);
        if (zc.length > 1)
          fail(stage, "prop-axis", `grid ${g.idx}: Z fields occupy ${zc.length} columns (${zc.join(", ")})`);
      }
      if (g.affixX.length) {
        const ac = distinct(g.affixX);
        if (ac.length > 1)
          fail(stage, "prop-affix-col", `grid ${g.idx}: affix column drifts across rows (${ac.join(", ")})`);
      }
    }
    /* 意味 unit: caption は出さず、面は 2 項目以上の意味群だけを包む */
    for (const b of m.propBlocks ?? []) {
      if (b.caps)
        fail(stage, "prop-block", `grid ${b.idx}: caption headings are not used; units are surfaces`);
      for (const u of b.units)
        if (u.rows < 2)
          fail(stage, "prop-block", `grid ${b.idx}: surface wraps a single row (${u.rows})`);
    }
    /* 選択 layer の inspector はその layer 名を名乗る */
    if (expect.layer && m.ecName !== expect.layer)
      fail(stage, "ec-scope", `inspector header is "${m.ecName}", expected "${expect.layer}"`);
    /* 選択 layer が viewer に描かれていない時、overlay は出ない */
    if (expect.vsel !== undefined && m.vselCount !== expect.vsel)
      fail(stage, "vsel-scope", `viewer selection overlay count ${m.vselCount}, expected ${expect.vsel}`);
    /* section の段階的展開: 既定 open/shut の契約 */
    for (const title of expect.closed ?? []) {
      const s = (m.sectionStates ?? []).find((x: any) => x.title === title);
      if (s && s.open) fail(stage, "ec-disclosure", `"${title}" should be closed by default`);
    }
    for (const title of expect.open ?? []) {
      const s = (m.sectionStates ?? []).find((x: any) => x.title === title);
      if (s && !s.open) fail(stage, "ec-disclosure", `"${title}" should be open`);
    }
    for (const v of m.valueChrome) {
      if (v.border !== "0px/0px/0px/0px")
        fail(stage, "value-chrome", `value cell still has a frame (${v.border})`);
    }
    for (const r of m.readOnly ?? []) {
      if (r.editable || r.ce || r.afford)
        fail(stage, "pv-read", `"${r.label}": read-only value carries an editing affordance`);
    }
    for (const d of m.decorativeLines ?? [])
      fail(stage, "decorative-lines", d);
    for (const d of m.decorativeFrames ?? [])
      fail(stage, "decorative-frames", d);
  }

  /* --- rule: a property row is affix | label | value, always three cells --- */
  for (const r of m.propRows) {
    if (r.kids.length !== 3)
      fail(stage, "prop-cells", `"${r.labelText}" has ${r.kids.length} cells: ${r.kids.join(", ")}`);
    if (r.labelScroll > r.labelW + 1)
      fail(stage, "prop-label", `"${r.labelText}" is truncated (${r.labelW}px of ${r.labelScroll}px)`);
  }

  /* --- rule: tabs do not wrap --- */
  for (const t of m.tabs) {
    if (t.scrollH > t.clientH + 1)
      fail(stage, "tab-nowrap", `"${t.text}" wraps (scrollH=${t.scrollH} clientH=${t.clientH})`);
  }

  /* --- rule: a tab label belongs to exactly one strip in a column ---
     1 つの panel に 2 本の tab strip を置き、同じ名前の tab を
     両方に載せると、「どちらが有効なタブか」が読めなくなる。 */
  const seen = new Map<string, string[]>();
  for (const strip of m.strips) {
    for (const label of strip.labels) {
      const key = `${strip.column}|${label}`;
      seen.set(key, [...(seen.get(key) ?? []), label]);
    }
  }
  for (const [key, labels] of seen) {
    if (labels.length > 1) {
      const [, label] = key.split("|");
      fail(stage, "tab-unique", `tab "${label}" appears in ${labels.length} strips of the same column`);
    }
  }

  /* --- rule: no checkerboard behind an opaque comp --- */
  if (m.checker > 0)
    fail(stage, "viewer-alpha", `checkerboard present behind the comp (${m.checker})`);

  /* --- rule: graph editor states its target property and axis units ---
     §1.16: 選択 layer に curve が無い時は Title の curve を見せず、
     scoped の空状態(layer の keyed property 一覧)を出す */
  if (stage === "animate") {
    if (expect.graphScoped) {
      if (!m.gEmpty) fail(stage, "graph-scope", "scoped selection still draws a curve");
      if (m.gcNa === 0) fail(stage, "graph-scope", "scoped selection shows no keyed-property channels");
    } else {
      if (m.gEmpty) fail(stage, "graph-scope", "unscoped selection unexpectedly shows the empty state");
      if (!m.graphAxis.hasTarget) fail(stage, "graph-target", "no target property shown");
      if (!m.graphAxis.hasValueAxis) fail(stage, "graph-axis", "no value axis label");
      if (!m.graphAxis.hasTimeAxis) fail(stage, "graph-axis", "no time axis label");
      if (m.graphAxis.valueTicks < 3) fail(stage, "graph-axis", `value axis has ${m.graphAxis.valueTicks} ticks`);
      if (m.graphAxis.timeTicks < 3) fail(stage, "graph-axis", `time axis has ${m.graphAxis.timeTicks} ticks`);

      /* --- rule: the graph shares the ruler's time origin --- */
      if (m.rulerPlayhead && m.graphPlayhead) {
        const dx = Math.abs(m.rulerPlayhead.x - m.graphPlayhead.x);
        if (dx > 1)
          fail(stage, "playhead-align",
            `ruler playhead x=${m.rulerPlayhead.x} vs graph playhead x=${m.graphPlayhead.x} (Δ${dx})`);
      } else if (!m.rulerPlayhead || !m.graphPlayhead) {
        fail(stage, "playhead-align", "ruler or graph playhead is missing");
      }
    }
  }

  /* --- rule: audio track renders an amplitude envelope, not flat blocks --- */
  if (stage === "composite" || stage === "review") {
    if (m.waveform === 0) fail(stage, "waveform", "audio track has no waveform");
  }

  /* --- rule: scopes state what they measure, carry their units, and
     stay readable side by side (R08: the canvas-shell finish once
     stacked the four scopes vertically — one isolated 120px plot,
     the rest clipped or off-screen) --- */
  if (stage === "finish") {
    if (m.scopes.length !== 4)
      fail(stage, "scope-axes", `expected 4 scopes, found ${m.scopes.length}`);
    const plots = m.scopes.map((s) => s.plot).filter(Boolean) as
      { x: number; y: number; r: number; b: number; w: number; h: number }[];
    for (const [i, a] of plots.entries()) {
      for (const b of plots.slice(i + 1)) {
        if (a.x < b.r && a.r > b.x && a.y < b.b && a.b > b.y)
          fail(stage, "scope-layout", "scope plots overlap each other");
      }
    }
    for (const sc of m.scopes) {
      if (!sc.caption) fail(stage, "scope-axes", "a scope has no caption");
      if (!sc.hasAxis) fail(stage, "scope-axes", `scope "${sc.caption}" has no axis or unit`);
      if (!sc.plot) { fail(stage, "scope-layout", `scope "${sc.caption}" has no plot`); continue; }
      if (!sc.hasSvg) fail(stage, "scope-layout", `scope "${sc.caption}" plot has no drawing`);
      if (sc.plot.w < 80 || sc.plot.h < 60)
        fail(stage, "scope-layout", `scope "${sc.caption}" plot too small (${sc.plot.w}x${sc.plot.h})`);
      if (!sc.inViewport)
        fail(stage, "scope-layout", `scope "${sc.caption}" is outside the viewport`);
    }
    /* 全 scope が同一の横帯に並び、行の右端を越えないこと。
       縦積み・横スクロール・片側への偏りを配置回帰として拒否する */
    const tops = m.scopes.map((s) => s.rect?.y ?? 0);
    if (tops.length === 4 && Math.max(...tops) - Math.min(...tops) > 4)
      fail(stage, "scope-layout", `scope tops differ by ${(Math.max(...tops) - Math.min(...tops)).toFixed(1)}px — scopes are not on one row`);
  }

  /* --- rule: the viewer timecode is viewer chrome, not part of the artwork --- */
  if (m.tcInsideFrame)
    fail(stage, "viewer-chrome", "viewer timecode overlaps the composition frame");

  /* --- rule: the status bar and the highlighted row name the same object --- */
  if (m.statusSelection && m.selectedNames.length) {
    const named = m.statusSelection.replace(/^Selection:\s*/, "");
    const hit = m.selectedNames.some((n) => named.includes(n) || n.includes(named));
    if (!hit)
      fail(stage, "selection", `status bar says "${named}" but the highlighted row is "${m.selectedNames.join(", ")}"`);
  }
};

for (const stage of ["composite", "animate", "finish", "review"]) {
  if (ONLY && stage !== ONLY) continue;
  await check(`${BASE}/app.html?stage=${stage}${VARIANT ? `&variant=${VARIANT}` : ""}`, stage);
}

/* ---- BL-01: timeline head/track geometry is state-invariant ----
   #454: selected/soloed/muted/expanded/option-off/narrow/hover で
   同一行の head・track・label の x/w が ≤1px で一致し、head と
   track の行対応(y/h)も保たれること。mockup に複数選択状態は
   無いため state 網羅は単一選択の切替・solo・dim・展開で行う。
   canvas/dockwin も採用 surface なので ADOPTED 全体で検査する
   (variant 再現面は面規則が異なっても座標契約は同じ)。 */
if (ADOPTED) {
  const near = (a: number, b: number, tol = 0.6) => Math.abs(a - b) <= tol;
  /* 幾何値の集合比較は「どの行がずれたか」を潰すため、行モデルが
     同じ state では index 対応で比較する。tlopen のように行数が
     変わる state だけ集合比較に落とす。canvas/dockwin の v2 再現面
     では h-s 行の head が行種別で 1px 広くなる既知の差があるため、
     集合比較は 1px 許容の近接判定にする(BL-01 の実害は 4px 級) */
  const uniqGeom = (vals: number[][]) => {
    const s = new Set(vals.map(v => v.map(n => Math.round(n * 2) / 2).join(",")));
    return [...s].map(k => k.split(",").map(Number));
  };
  const geomSetNear = (a: number[][], b: number[][]) =>
    a.every(av => b.some(bv => Math.abs(av[0] - bv[0]) <= 1 && Math.abs(av[1] - bv[1]) <= 1)) &&
    b.every(bv => a.some(av => Math.abs(av[0] - bv[0]) <= 1 && Math.abs(av[1] - bv[1]) <= 1));
  const measureTl = async (q: string) => {
    await page.goto(`${BASE}/app.html?stage=composite${VARIANT ? `&variant=${VARIANT}` : ""}${q}`, { waitUntil: "domcontentloaded" });
    if (DEFECT) await applyDefect(page, DEFECT);
    await page.waitForTimeout(250);
    return page.evaluate(() => {
      const box = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
      };
      const heads = [...document.querySelectorAll(".tl-head .tl-row")].map((row) => ({
        row: box(row), head: box(row.querySelector(".head")),
        lnameX: box(row.querySelector(".lname"))?.x ?? null,
      }));
      const tracks = [...document.querySelectorAll(".tl-rows .tl-row")].map((row) => ({
        row: box(row), track: box(row.querySelector(".track")),
      }));
      return { heads, tracks };
    });
  };
  const enc = encodeURIComponent;
  const TL_STATES: [string, string][] = [
    ["", "default(selected)"],
    [`&layer=${enc("Footage — hero_001")}`, "reselect"],
    [`&solo=${enc("Text — Title")}`, "soloed"],
    [`&solo=${enc("Footage — hero_001")}&layer=${enc("Text — Title")}`, "selected+dimmed(solo other)"],
    ["&tlops=0&tlxfer=0&tliod=0", "options-off"],
    ["&tlopen=1", "expanded"],
  ];
  for (const vp of [{ width: 1600, height: 900 }, { width: 1280, height: 800 }]) {
    await page.setViewportSize(vp);
    const base: any = await measureTl(TL_STATES[0][0]);
    const tag0 = `composite @${vp.width}`;
    /* head/track correspondence inside each state */
    const corr = (m: any, tag: string) => {
      const n = Math.min(m.heads.length, m.tracks.length);
      for (let i = 0; i < n; i++) {
        const h = m.heads[i].row, t = m.tracks[i].row;
        if (h && t && (!near(h.y, t.y, 1) || !near(h.h, t.h, 1)))
          fail(tag0, "bl01-head-track", `${tag}: row ${i} head/track mismatch y ${h.y}/${t.y} h ${h.h}/${t.h}`);
      }
      if (m.heads.length !== m.tracks.length)
        fail(tag0, "bl01-head-track", `${tag}: row count ${m.heads.length}/${m.tracks.length}`);
    };
    corr(base, TL_STATES[0][1]);
    const baseHead = uniqGeom(base.heads.map((h: any) => [h.head!.x, h.head!.w]));
    const baseTrack = uniqGeom(base.tracks.map((t: any) => [t.track!.x, t.track!.w]));
    for (const [q, label] of TL_STATES.slice(1)) {
      const m: any = await measureTl(q);
      corr(m, label);
      if (m.heads.length === base.heads.length && m.tracks.length === base.tracks.length) {
        m.heads.forEach((h: any, i: number) => {
          const b: any = base.heads[i];
          if (!near(h.head.x, b.head.x) || !near(h.head.w, b.head.w))
            fail(tag0, "bl01-head-shift", `${label}: head[${i}] x ${b.head.x}->${h.head.x} w ${b.head.w}->${h.head.w}`);
          if ((h.lnameX === null) !== (b.lnameX === null) ||
              (h.lnameX !== null && !near(h.lnameX, b.lnameX)))
            fail(tag0, "bl01-label-shift", `${label}: .lname[${i}] x ${b.lnameX}->${h.lnameX}`);
        });
        m.tracks.forEach((t: any, i: number) => {
          const b: any = base.tracks[i];
          if (!near(t.track.x, b.track.x) || !near(t.track.w, b.track.w))
            fail(tag0, "bl01-track-shift", `${label}: track[${i}] x ${b.track.x}->${t.track.x} w ${b.track.w}->${t.track.w}`);
        });
      } else {
        /* 行モデルが変わる state(展開)は、幾何値が baseline の
           値集合に 1px 以内で収まることだけを確認する */
        const head = uniqGeom(m.heads.map((h: any) => [h.head!.x, h.head!.w]));
        const track = uniqGeom(m.tracks.map((t: any) => [t.track!.x, t.track!.w]));
        if (!geomSetNear(head, baseHead))
          fail(tag0, "bl01-head-shift", `${label}: head geometry ${JSON.stringify(head)} vs ${JSON.stringify(baseHead)}`);
        if (!geomSetNear(track, baseTrack))
          fail(tag0, "bl01-track-shift", `${label}: track geometry ${JSON.stringify(track)} vs ${JSON.stringify(baseTrack)}`);
      }
    }
    /* hover must not move geometry either */
    await page.goto(`${BASE}/app.html?stage=composite${VARIANT ? `&variant=${VARIANT}` : ""}`, { waitUntil: "domcontentloaded" });
    if (DEFECT) await applyDefect(page, DEFECT);
    await page.waitForTimeout(250);
    await page.hover(".tl-head .tl-row .head");
    await page.hover(".tl-rows .tl-row .track");
    await page.waitForTimeout(150);
    const mh: any = await page.evaluate(() => {
      const box = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: +r.x.toFixed(2), w: +r.width.toFixed(2) };
      };
      return {
        heads: [...document.querySelectorAll(".tl-head .tl-row .head")].map(h => box(h)),
        tracks: [...document.querySelectorAll(".tl-rows .tl-row .track")].map(t => box(t)),
      };
    });
    mh.heads.forEach((h: any, i: number) => {
      const b: any = base.heads[i];
      if (b && (!near(h.x, b.head.x) || !near(h.w, b.head.w)))
        fail(tag0, "bl01-head-shift", `hover: head[${i}] x ${b.head.x}->${h.x} w ${b.head.w}->${h.w}`);
    });
    mh.tracks.forEach((t: any, i: number) => {
      const b: any = base.tracks[i];
      if (b && (!near(t.x, b.track.x) || !near(t.w, b.track.w)))
        fail(tag0, "bl01-track-shift", `hover: track[${i}] x ${b.track.x}->${t.x} w ${b.track.w}->${t.w}`);
    });
  }
  await page.setViewportSize({ width: 1600, height: 900 });
}

/* ---- BL-03: numeric concentric-radius contract ----
   .pu(外面)と .p-value(内側編集面)は R_outer = R_inner + inset を
   実寸で満たす。inset は実測値を使い、半径差が inset と 1px 以内で
   一致することを full/dense で検査する。narrow は label 専有行の
   別配置契約で垂直 inset が一様でないため対象外(contracts.md §3)。
   .pv-v(軸セル)も p-value 内 1px inset で同じ関係を持つ。 */
if (V3) {
  for (const q of ["", "&layout=dense"]) {
    await page.goto(`${BASE}/app.html?stage=composite${VARIANT ? `&variant=${VARIANT}` : ""}${q}`, { waitUntil: "domcontentloaded" });
    if (DEFECT) await applyDefect(page, DEFECT);
    await page.waitForTimeout(250);
    const mus: any[] = await page.evaluate(() => {
      const rad = (el: Element) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0;
      return [...document.querySelectorAll(".pg-rows > .pu")].map((pu) => {
        const pr = pu.getBoundingClientRect();
        const pvs = [...pu.querySelectorAll(".p-value")]
          .map((pv) => {
            const r = pv.getBoundingClientRect();
            return { top: r.y, bottom: r.bottom, rad: rad(pv) };
          }).sort((a, b) => a.top - b.top);
        const vecs = [...pu.querySelectorAll(".p-value.pv-vec .pv-v")].map((v) => {
          const r = v.getBoundingClientRect();
          const pvv = v.closest(".p-value")!.getBoundingClientRect();
          return { topInset: +(r.y - pvv.y).toFixed(2), botInset: +(pvv.bottom - r.bottom).toFixed(2),
                   rad: rad(v), prad: rad(v.closest(".p-value")!) };
        });
        return { puTop: pr.y, puBottom: pr.bottom, puRad: rad(pu), pvs, vecs };
      });
    });
    const tag0 = `composite${q ? ` ${q.trim()}` : ""} radius-contract`;
    mus.forEach((mu, i) => {
      const top = mu.pvs[0], bot = mu.pvs[mu.pvs.length - 1];
      if (top && bot) {
        const inT = +(top.top - mu.puTop).toFixed(2), inB = +(mu.puBottom - bot.bottom).toFixed(2);
        if (Math.abs(mu.puRad - top.rad - inT) > 1)
          fail(tag0, "bl03-concentric", `.pu[${i}] top: R ${mu.puRad} - R ${top.rad} = ${mu.puRad - top.rad} vs inset ${inT}`);
        if (Math.abs(mu.puRad - bot.rad - inB) > 1)
          fail(tag0, "bl03-concentric", `.pu[${i}] bottom: R ${mu.puRad} - R ${bot.rad} = ${mu.puRad - bot.rad} vs inset ${inB}`);
      }
      mu.vecs.forEach((v: any, j: number) => {
        if (Math.abs(v.prad - v.rad - v.topInset) > 1 || Math.abs(v.prad - v.rad - v.botInset) > 1)
          fail(tag0, "bl03-concentric", `.pu[${i}] .pv-v[${j}]: R ${v.prad} - R ${v.rad} vs inset ${v.topInset}/${v.botInset}`);
      });
    });
    if (mus.length === 0) fail(tag0, "bl03-concentric", "no .pg-rows > .pu found");
  }
}

/* --only restricts negative-fixture runs to the single stage; the
   catalog / per-selection / optional-geometry passes are skipped. */
if (ONLY) {
  await browser.close();
  if (failures.length === 0) {
    console.log("\nPASS — all structural contracts hold");
    process.exit(0);
  }
  console.log(`\nFAIL — ${failures.length} contract violation(s)`);
  for (const f of failures) console.log(`  [${f.stage}] ${f.rule}: ${f.detail}`);
  process.exit(1);
}

/* §6 component catalog: shared parts must satisfy the same §5.8
   contracts (frames, decorative lines, PropertyRow optional slots).
   viewport-fit is skipped because the catalog is a tall index page. */
if (V3)
  await check(`${BASE}/system.html${VARIANT ? `?variant=${VARIANT}` : ""}`, "catalog", { catalog: true });

/* §1.16: 選択対象ごとの inspector/overlay/graph/section 契約。
   ?layer= で選択を変え、viewer overlay・EC scope・graph scope・
   keyable affordance・段階展開が同じ対象を指すことを検査する。
   旧 variant は §1.15 の構造再現なのでこの pass は current のみ */
if (V3) {
  const enc = encodeURIComponent;
  const cases: [string, Expect][] = [
    ["composite", { tag: "footage", layer: "Footage — hero_001", vsel: 1 }],
    ["composite", { tag: "audio", layer: "Audio — VO_take3", vsel: 0 }],
    ["composite", { tag: "null", layer: "Null — TitleRig", vsel: 0 }],
    ["composite", { tag: "adjust", layer: "Adjustment — Grade", vsel: 0 }],
    ["composite", { tag: "vis0", layer: "Shape — Mask_Path", vsel: 0 }],
    ["composite", { tag: "matte", layer: "Shape — Map Route", vsel: 0 }],
    ["composite", { tag: "solo-out", vsel: 0, closed: ["Masks", "Effects"] }],
    ["composite", { tag: "eco", open: ["Masks", "Effects"] }],
    ["composite", { tag: "ec", closed: ["Transform"] }],
    ["animate", { tag: "graph-audio", layer: "Audio — VO_take3", vsel: 0, graphScoped: true }],
    ["animate", { tag: "graph-footage", layer: "Footage — hero_001", vsel: 1, graphScoped: true }],
  ];
  for (const [stage, expect] of cases) {
    const q = expect.layer ? `&layer=${enc(expect.layer)}` : "";
    const solo = expect.tag === "solo-out" ? `&solo=${enc("Audio — VO_take3")}` : "";
    const ec = expect.tag === "eco" ? "&eco=mk,fx" : expect.tag === "ec" ? "&ec=tr" : "";
    await check(`${BASE}/app.html?stage=${stage}${q}${solo}${ec}`, stage, expect);
  }
}

/* §5.8 optional-geometry: current の timeline optional column は固定 slot。
   表示 toggle で head 幅・行高・head/track 対応が動かないことを測る。 */
if (V3) {
  const measure = async (q: string) => {
    await page.goto(`${BASE}/app.html?stage=composite${VARIANT ? `&variant=${VARIANT}` : ""}${q}`, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(300);
    return page.evaluate(() => {
      const box = (el: Element | null) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: +r.x.toFixed(2), y: +r.y.toFixed(2), w: +r.width.toFixed(2), h: +r.height.toFixed(2) };
      };
      const rows = (sel: string) => [...document.querySelectorAll(sel)].map((el) => {
        const r = el.getBoundingClientRect();
        return { y: +r.y.toFixed(2), h: +r.height.toFixed(2) };
      });
      return {
        headW: box(document.querySelector(".tl-head"))?.w ?? null,
        cornerW: box(document.querySelector(".tl-corner"))?.w ?? null,
        head: rows(".tl-head .tl-row"),
        track: rows(".tl-rows .tl-row"),
      };
    });
  };
  const base: any = await measure("");
  /* 採用 IA(ADR-0008)では tlops 既定 on・tlxfer/tliod 既定 off。
     toggle は実際に状態を変える向きで与え、固定 slot 契約を検査する */
  for (const q of ["&tlops=0", "&tlxfer=1", "&tliod=1", "&tlops=0&tlxfer=1&tliod=1"]) {
    const m2: any = await measure(q);
    const tag = q.replaceAll("&", " ").trim();
    if (m2.headW !== base.headW || m2.cornerW !== base.cornerW)
      fail("composite", "optional-geometry", `${tag}: head width ${m2.headW}/${m2.cornerW} vs ${base.headW}/${base.cornerW}`);
    if (m2.head.length !== base.head.length || m2.track.length !== base.track.length)
      fail("composite", "optional-geometry", `${tag}: row count ${m2.head.length}/${m2.track.length} vs ${base.head.length}/${base.track.length}`);
    m2.head.forEach((r: any, i: number) => {
      const b: any = base.head[i];
      if (b && (Math.abs(r.y - b.y) > 0.6 || Math.abs(r.h - b.h) > 0.6))
        fail("composite", "optional-geometry", `${tag}: head row ${i} moved y ${b.y}->${r.y} h ${b.h}->${r.h}`);
      const bt: any = base.track[i];
      const rt: any = m2.track[i];
      if (bt && rt && (Math.abs(rt.y - bt.y) > 0.6 || Math.abs(rt.h - bt.h) > 0.6))
        fail("composite", "optional-geometry", `${tag}: track row ${i} moved y ${bt.y}->${rt.y} h ${bt.h}->${rt.h}`);
    });
  }
}

await browser.close();

if (FACTS) writeFileSync(FACTS, JSON.stringify(facts, null, 2) + "\n");

/* ---- report ---- */
const stageSummaries = Object.entries(facts).map(([stage, m]: [string, any]) => ({
  stage,
  rows: `${m.head.length} head / ${m.track.length} track`,
  rulerMajors: m.ruler.filter((r: any) => r.major).length,
  propTrail: [...new Set(m.props.map((p: any) => p.value ? +(p.value.x + p.value.w).toFixed(2) : null))],
  propGroups: [...new Set(m.props.map((p: any) => p.grp))].length,
  tabs: m.tabs.length,
}));

console.log("geometry facts");
for (const s of stageSummaries) console.log(" ", JSON.stringify(s));

if (failures.length === 0) {
  console.log("\nPASS — all structural contracts hold");
  process.exit(0);
}

console.log(`\nFAIL — ${failures.length} contract violation(s)`);
for (const f of failures) console.log(`  [${f.stage}] ${f.rule}: ${f.detail}`);
process.exit(1);
