/* ui-kit.js — app.html(実画面)と system.html(catalog)が共有する
   描画定義の正本。値セル・panel head・project 行・timeline 行を
   ここに集約し、catalog 標本が実画面と構造・状態・寸法を
   共有する経路を作る(§1.15 / Issue #352)。
   timeline 系は実行時依存(t2p・値評価・art・flag)を env で注入し、
   app は実データ、catalog は fixture で同じ関数を通す。 */

/* oxlint-disable no-unused-vars -- top-level consts are the shared API consumed by app.html / system.html as classic-script globals. */

const svgIcon = (id, px = 11) =>
  `<svg style="width:${px}px;height:${px}px"><use href="icons.svg#${id}"/></svg>`;

/* ---------- inspector values ---------- */
/* ?eslider=1 のとき連続量の値セルに mini slider を添える。
   baseline の「slider と数値入力は同一行」が根拠。keyframe の有無とは別系統。 */
const pslider = (pct) => (typeof ESLIDER !== 'undefined' && ESLIDER)
  ? `<span class="pslider"><i style="width:${pct}%"></i></span>` : '';

/* PropertyRow の値セルは値の型を class で示す(design-system の
   型付き値規約)。数値は pv-num、色は pv-color(swatch 先行)、
   開ける選択は pv-choice + chevron、自由文は pv-text。
   keyed は呼び出し側が ' keyed' を足す。
   pv-vec は 2 次元値を X/Y に分かれた scrub 面として出す
   (current v2: 単一文字列 "960, 540" ではどちら側を動かすかが読めない)。
   v3(§1.16)では軸ラベルを CSS の ::before で各面に添え、
   link=true のとき末尾に連動 icon を置いて一括編集を示す。
   pv-read は編集できない値の枠なし readout — すべての値が同じ
   黒い矩形に見えると、編集可能かどうかが形から読めない。 */
const pvNum = (inner, unit = '', keyed = false, attrs = '', edit = false) =>
  `<span class="p-value pv-num${keyed ? ' keyed' : ''}${edit ? ' editable' : ''}"${attrs}>${inner}<span class="pv-unit">${unit}</span></span>`;
const pvChoice = (inner, keyed = false, attrs = '') =>
  `<span class="p-value pv-choice editable${keyed ? ' keyed' : ''}"${attrs}><span>${inner}</span><svg style="width:9px;height:9px"><use href="icons.svg#i-chev-d"/></svg></span>`;
const pvText = (inner, keyed = false, attrs = '', edit = false) =>
  `<span class="p-value pv-text${keyed ? ' keyed' : ''}${edit ? ' editable' : ''}"${attrs}>${inner}</span>`;
const pvColor = (swatch, label) =>
  `<span class="p-value pv-color editable"><span class="pv-swatch" style="background:${swatch}"></span><span class="pv-hex">${label}</span><svg class="eyedrop" title="Eyedropper"><use href="icons.svg#i-drop"/></svg></span>`;
/* edit=true のとき各軸の数値を contenteditable にし、mockup 上で
   実際に値を書き換えられる状態を作る(編集エンジンは持たない)。 */
const pvVec = (pairs, keyed = false, attrs = '', link = false, edit = false) => {
  const cells = pairs.map(([v, u = ''], i) =>
    `<span class="pv-v" data-ax="${i === 0 ? 'x' : 'y'}"><span class="pv-vn"${edit ? ' contenteditable="true" tabindex="0" spellcheck="false"' : ''}>${v}</span><i class="pv-unit">${u}</i></span>`);
  /* link icon は末尾の軸セルの内側へ畳む。pg-rows では .pv-v が
     display:contents の grid item になり、兄弟の .pv-link は
     列を持たず配置を失うため(app.html の pgVec と同じ構造) */
  if (link && cells.length)
    cells[cells.length - 1] = cells[cells.length - 1].replace(/<\/span>$/,
      `<span class="pv-link" title="Linked">${svgIcon('i-link', 9)}</span></span>`);
  return `<span class="p-value pv-num pv-vec${keyed ? ' keyed' : ''}${edit ? ' editable' : ''}"${attrs} title="X/Y — drag to scrub">${cells.join('')}</span>`;
};
const pvRead = (inner, attrs = '') =>
  `<span class="p-value pv-read"${attrs}><span>${inner}</span></span>`;
/* 値セルへの書き戻し。pv-vec は X/Y の .pv-vn を個別に更新し、
   単一値は従来どおり textContent を置き換える。
   playhead 追従と viewer ドラッグの readout が共用する。 */
const writeValue = (val, ...vals) => {
  const vns = val.querySelectorAll('.pv-vn');
  if (vns.length) { vns.forEach((n, i) => { if (vals[i] !== undefined) n.textContent = vals[i]; }); return; }
  /* B03: editable vec cells are .pv-e[data-ax] — update per axis */
  const axCells = val.querySelectorAll('.pv-e[data-ax]');
  if (axCells.length) { axCells.forEach((n, i) => { if (vals[i] !== undefined) n.textContent = vals[i]; }); return; }
  /* .pv-e(編集面)や .pv-unit(単位)を壊さず数値部だけを更新する。
     textContent 丸ごとの置き換えは span 構造を失わせる。 */
  const ed = val.querySelector('.pv-e');
  if (ed) { if (vals[0] !== undefined) ed.textContent = vals[0]; return; }
  const unit = val.querySelector('.pv-unit');
  const node = [...val.childNodes].find(n => n.nodeType === 3);
  if (unit && node) { node.textContent = vals.join(', '); return; }
  val.textContent = vals.join(', ');
};

/* prop row。affix|label|value の 3 列構造は ui.css の .prop が担い、
   ここでは行の構造だけを組み立てる。affix は 'keyed' | 'keyable' | 'blank'。
   'keyable' は keyframe を打てるが未キーの行で、細い diamond を出す。 */
const propRow = (label, valueHtml, affix = 'blank') =>
  `<div class="prop"><span class="p-stopwatch${affix === 'keyed' ? ' on' : affix === 'keyable' ? ' keyable' : ''}">${affix === 'keyed' ? '<svg><use href="icons.svg#i-key"/></svg>' : ''}</span><span class="p-label">${label}</span>${valueHtml}</div>`;

/* ---------- panel heads ---------- */
const panelHead = (title, controls = '') =>
  `<div class="panel-head"><span class="title">${title}</span><span class="spacer"></span>${controls}</div>`;
const panelMenuBtn = `<button class="icon-btn sm" title="Panel Options"><svg><use href="icons.svg#i-menu"/></svg></button>`;

/* ---------- project panel ---------- */
/* signal 系の media 行。thumb + label-bar + fname/fmeta の構造は
   実画面の一覧行と同じ。meta は呼び出し側が組み立てる。 */
const thumbArt = (kind, variant) =>
  kind === 'footage' && typeof window.STRATA_THUMB_ART === 'function'
    ? window.STRATA_THUMB_ART(variant)
    : `<svg style="width:${kind === 'footage' ? 18 : 14}px;height:${kind === 'footage' ? 18 : 14}px;color:var(--ink-tertiary)"><use href="icons.svg#${kind === 'audio' ? 'i-audio' : 'i-layer'}"/></svg>`;

/* R04b: trail の duration 短縮は source type を区別する。
   comp の duration は h:mm:ss:ff の timecode で、frame 欄は
   item の fps(spec の "N fps"、無ければ 30)で秒へ換算する。
   素材は h:mm:ss / mm:ss を秒へ畳む。60 秒未満は "Ns"、
   以上は M:SS(1 時間超は H:MM:SS)。frame 精度の全文は
   pselect / Item Info が保持する。 */
const durItemFps = (it) => {
  const m = String(it.spec || '').match(/(\d+(?:\.\d+)?)\s*fps/i);
  return m ? parseFloat(m[1]) : 30;
};
const durToSec = (d, fps = 30) => {
  const s = String(d || '').trim();
  let m;
  if ((m = s.match(/^(\d+):(\d{1,2}):(\d{1,2}):(\d{1,2})$/)))
    return (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]) + (+m[4]) / fps;
  if ((m = s.match(/^(\d+):(\d{1,2}):(\d{1,2})$/)))
    return (+m[1]) * 3600 + (+m[2]) * 60 + (+m[3]);
  if ((m = s.match(/^(\d+):(\d{1,2})$/)))
    return (+m[1]) * 60 + (+m[2]);
  return null;
};
const fmtDurShort = (sec) => {
  if (!Number.isFinite(sec) || sec < 0) return '';
  const r = Math.round(sec * 10) / 10;
  if (r < 60) return `${+r}s`;
  const h = Math.floor(r / 3600), m = Math.floor((r % 3600) / 60), s = Math.round(r % 60);
  const mm = String(m).padStart(2, '0'), ss = String(s).padStart(2, '0');
  return h ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
};
const durTrail = (it) => {
  const sec = durToSec(it.duration, durItemFps(it));
  return sec === null ? String(it.duration || '') : fmtDurShort(sec);
};

/* labelMode: 'rail' は左端の縦 bar、'chip' は行頭の小 chip。
   採用 IA では分類色を冗長 cue として小さく出し、rail を既定にしない。 */
const footageMediaRow = (it, { selected = false, meta = '', attrs = '', labelMode = 'rail',
  inline = '', trail = null } = {}) => {
  /* trail を渡す採用 IA では 1 行構造にする。name/kind/duration が
     主 slot、type/size 等の spec は inline の従属 cue に留め、
     第二行の meta 帯を既定にしない(workspace-information §3)。 */
  const flat = trail !== null;
  /* R04b: flat 行は宣言した duration と fps を data 属性で保持し、
     描画された trail が正本の短縮結果と一致するかを検査できる
     ようにする(geometry-check の project-duration rule) */
  const durAttrs = flat ? ` data-dur="${it.duration ?? ''}" data-fps="${durItemFps(it)}"` : '';
  const body = flat
    ? `<span class="fbody flat"><span class="fname" title="${it.name}">${it.name}</span>${inline ? `<span class="fmeta-inline">${inline}</span>` : ''}</span>${trail ? `<span class="ftrail">${trail}</span>` : ''}`
    : `<span class="fbody"><span class="fname" title="${it.name}">${it.name}</span>${meta ? `<span class="fmeta">${meta}</span>` : ''}</span>`;
  return `<div class="footage media${flat ? ' flat' : ''}${selected ? ' selected' : ''}"${attrs}${durAttrs} style="padding-left:22px">${labelMode === 'chip' ? `<span class="lc-chip" style="background:var(--${it.lc})" title="${it.lc}"></span>` : `<span class="label-bar" style="background:var(--${it.lc})"></span>`}<span class="thumb${it.kind === 'footage' ? ' art' : ''}"${it.kind === 'footage' ? '' : ' style="display:flex;align-items:center;justify-content:center"'}>${thumbArt(it.kind, it.thumb)}</span>${body}</div>`;
};

/* pselect(選択 item カード)。spec は current の技術メタ行。 */
const pselectCard = (it, { showSpec = false } = {}) =>
  `<div class="pselect">
    <span class="thumb${it.kind === 'footage' ? ' art' : ''}" style="width:64px;height:36px">${thumbArt(it.kind, it.thumb)}</span>
    <span class="meta"><span class="pname">${it.name}</span><span class="pmeta">${it.type} · ${it.size} · ${it.duration}</span>${showSpec && it.spec ? `<span class="pspec" title="${it.spec}">${it.spec}</span>` : ''}</span>
  </div>`;

/* ---------- timeline rows ----------
   env に必要な実行時依存:
     t2p(sec)                 時刻→%(0-100)
     tlPropValue(l, p)        property 行の現在値
     filmstrip(dur, kind)     video bar の中身
     waveformSvg()            audio bar の中身
     layerMarkers             layer marker 配列
     playheadT                現在 playhead 秒
     currentV2 / signalIA     variant flag
     timeEnd                  ruler の終端秒
     axisLabel / iodT         時刻表記
     compMarkers              comp marker 配列
     graphSelIdx(l, p)        graph 対象 prop の選択 keyframe index、対象外は null
                        */
const TL_ROW_H = { g: 'h-g', n: 'h-g', v: 'h-v', a: 'h-a' };
const TL_BAR_T = { g: 'graphic', n: 'null', v: 'video', a: 'audio' };

/* ROWS: head 列と track 列が共有する唯一の行モデル。
   layer 行の直下に、展開された group → property row が続く。
   property row は名前・現在値・キーフレームを同一行に持ち、
   独立した空白キーフレーム行は置かない(AE と同じ)。
   collapsed=true は group を閉じた状態で行を組む。composite preset の
   ように一覧性が要る場面で、展開 prop 行に押し出されて下位レイヤーが
   見えなくなるのを防ぐ。review preset は展開状態を維持する。 */
/* fixture prop の keyed/kfTimes/selected/keyable は native
   def/inst ブロックが正本(MF-01)。ui-kit は表示用に同じ事実を読む。 */
const pKeyed = (p) => !!(p.inst ? p.inst.keyed : p.sw);
const pKfTimes = (p) => (p.inst ? (p.inst.kfTimes || []) : (p.kf || []));
const pKeyable = (p) => !!(p.def ? p.def.keyable : p.keyable);
const pSelected = (p) => !!(p.inst ? p.inst.selected : p.sel);

const tlBuildRows = (layers, collapsed = false) => {
  const rows = [];
  layers.forEach(l0 => {
    const l = collapsed && l0.groups
      ? { ...l0, groups: l0.groups.map(g => ({ ...g, open: false })) }
      : l0;
    /* groupsOpen は「この描画で prop 行が実際に出ているか」を表す。
       collapsed 時に元データの open をそのまま参照すると、prop 行が
       無いのに bar の集約 keyframe も消え、keyframe がどこにも
       表示されない(review の折りたたみ状態で実測)。 */
    rows.push({ type: 'layer', l, cls: TL_ROW_H[l.kind],
      groupsOpen: !collapsed && (l.groups || []).some(g => g.open) });
    if (collapsed) return;
    (l.groups || []).forEach(g => {
      rows.push({ type: 'group', l, g, cls: 'h-s' });
      if (!g.open) return;
      g.props.forEach(p => {
        rows.push({ type: 'prop', l, p, cls: 'h-s' + (pSelected(p) ? ' selected' : '') });
      });
    });
  });
  return rows;
};

/* layer 名の表示名。種別 prefix は ticon が担うので落とす。
   データ上の l.name は変更しない — graph select・Effect Controls・
   prop 対応表は完全名を参照する。 */
const lDisp = (l) => {
  const i = l.name.indexOf(' — ');
  return i > 0 ? l.name.slice(i + 3) : l.name;
};

const tlOpCol = (icon, on, title, cls) =>
  `<span class="opcol${on ? ' on' : ''}${cls ? ' ' + cls : ''}" title="${title}"><svg><use href="icons.svg#${icon}"/></svg></span>`;
/* current v2 の ops 列は「レイヤー状態」(表示・solo・lock・shy)と
   「関係」(parent・matte)の 2 群に分け、群間に opsep を置く。
   parent/matte は対象を持たない layer では適用外なので na で沈め、
   「off(切ってある)」と「そもそも無い」を区別する。 */
const tlLayerOps = (l, env) => {
  const v2 = !!(env && env.currentV2);
  const adopted = !!(env && env.adoptedIA);
  const na = (has) => (v2 && !has) ? 'na' : '';
  const soloCol = `<span class="opcol${l.solo ? ' on' : ''}${env && env.soloActive && !l.solo ? ' muted' : ''}" title="${l.solo ? 'Clear Solo' : `Solo ${l.name}`}" data-solo-layer="${l.name}"><svg><use href="icons.svg#i-solo"/></svg></span>`;
  /* 採用 IA の head 常設 ops は高頻度の vis/solo/lock のみ。
     shy/parent/matte は context menu と Inspector が担う
     (workspace-information §5)。 */
  if (adopted) return `<span class="ops">
  ${tlOpCol(l.vis === 0 ? 'i-eye-off' : 'i-eye', false, l.vis === 0 ? 'Show layer' : 'Hide layer')}
  ${soloCol}
  ${tlOpCol('i-lock', !!l.lock, l.lock ? 'Unlock layer' : 'Lock layer')}
</span>`;
  return `<span class="ops">
  ${tlOpCol(l.vis === 0 ? 'i-eye-off' : 'i-eye', false, l.vis === 0 ? 'Show layer' : 'Hide layer')}
  ${soloCol}
  ${tlOpCol('i-lock', !!l.lock, l.lock ? 'Unlock layer' : 'Lock layer')}
  ${tlOpCol('i-shy', !!l.shy, 'Shy')}
  ${v2 ? '<i class="opsep"></i>' : ''}
  ${tlOpCol('i-parent', !!l.parent, l.parent ? `Parent: ${l.parent}` : 'No parent', na(l.parent))}
  ${tlOpCol('i-mask', !!l.matte, l.matte || 'No track matte', na(l.matte))}
</span>`;
};
const XFER_PROPS = [['i-pos', 'Position'], ['i-res', 'Scale'], ['i-rot', 'Rotation'], ['i-opacity', 'Opacity']];
/* Transfer Controls は layer が持つ animatable prop のうち
   実際に keyframe を持つものだけを lit にする(current v2)。
   全 icon を常時 accent にすると「青い壁」になり、
   keyframe 状態という本来の意味が読めなくなる。
   variant は従来どおり全 lit。 */
const tlXferOps = (l, env) => env.currentV2 ? (() => {
  const keyed = new Set();
  (l.groups || []).forEach(g => g.props.forEach(p => { if (pKeyed(p)) keyed.add(p.name); }));
  return `<span class="xops">${XFER_PROPS.map(([ic, n]) =>
    tlOpCol(ic, keyed.has(n), `${n}${keyed.has(n) ? ' — keyed' : ''}`)).join('')}</span>`;
})() : `<span class="xops">
  ${tlOpCol('i-pos', true, 'Position')}
  ${tlOpCol('i-res', true, 'Scale')}
  ${tlOpCol('i-rot', true, 'Rotation')}
  ${tlOpCol('i-opacity', true, 'Opacity')}
</span>`;
const tlIodsCell = (l, env) => {
  const stretch = l.stretch ?? 100;
  const t = env.iodT;
  return `<span class="iods" title="In ${t(l.in)}s · Out ${t(l.out)}s · Duration ${t(l.out - l.in)}s · Stretch ${stretch}%">
    <span class="iod">${t(l.in)}</span><span class="iod">${t(l.out)}</span>
    <span class="iod">${t(l.out - l.in)}</span><span class="iod">${stretch}</span>
  </span>`;
};

/* solo 中は対象外の layer とその子行を減光する。viewer が solo 層だけを
   映しているのに timeline が全層を同強度で並べると、どれが生きているか
   読めない(§1.15 / Issue #359)。 */
const rowSoloCls = (l, env) =>
  env && env.soloActive && !l.solo ? ' solo-muted' : '';
const rowSoloedCls = (l) => l.solo ? ' soloed' : '';

const tlHeadCell = (r, env) => {
  if (r.type === 'layer') {
    const l = r.l;
    const open = !!r.groupsOpen;
    /* currentV3(§1.16)では選択時に head を内側へ寄せるため、
       inline の width:100% を出さず CSS の width に委ねる */
    return `<div class="tl-row ${r.cls}${l.cls ? ' ' + l.cls : ''}${l.vis === 0 ? ' dim' : ''}${rowSoloCls(l, env)}${rowSoloedCls(l)}" data-ctx="layer"><div class="head"${env.currentV3 ? '' : ' style="width:100%"'}>
      <span class="twirl${open ? ' open' : ''}">${svgIcon(open ? 'i-chev-d' : 'i-chev-r', 10)}</span>
      <span class="ticon">${svgIcon(l.icon)}</span>
      <span class="lname" title="${l.name}">${lDisp(l)}</span>${tlLayerOps(l, env)}${env.tlXfer === false ? '' : tlXferOps(l, env)}${env.signalIA || env.tlIods === false ? '' : tlIodsCell(l, env)}</div></div>`;
  }
  if (r.type === 'group')
    return `<div class="tl-row h-s${rowSoloCls(r.l, env)}" data-ctx="group"><div class="head"><span style="width:18px"></span>
      <span class="twirl${r.g.open ? ' open' : ''}">${svgIcon(r.g.open ? 'i-chev-d' : 'i-chev-r', 10)}</span>
      <span class="pname">${r.g.name}</span></div></div>`;
  if (r.type === 'prop')
    return `<div class="tl-row ${r.cls}${rowSoloCls(r.l, env)}" data-ctx="prop"><div class="head"><span style="width:32px"></span>
      <span class="pwatch${pKeyed(r.p) ? ' on' : env.currentV3 && pKeyable(r.p) ? ' keyable' : ''}">${pKeyed(r.p) ? svgIcon('i-key', 10) : ''}</span>
      <span class="pname">${r.p.name}</span><span class="pval">${env.tlPropValue(r.l, r.p)}</span></div></div>`;
};

/* layer bar に出す集約 keyframe。layer 自身の kf が無い場合
   (Title のように prop 側だけが keyframe を持つ)、展開 prop の時刻を
   集約する。折りたたみ時に keyframe がどこにも出ない不整合を防ぐ。 */
const tlBarKeyframes = (l, env) => {
  if (l.kf) return l.kf;
  const times = new Set();
  (l.groups || []).forEach(g => g.props.forEach(p => pKfTimes(p).forEach(t => times.add(t))));
  const end = env.timeEnd || 4;
  return [...times].sort((a, b) => a - b).map(t => ({ p: t / end }));
};

const tlTrackCell = (r, env) => {
  if (r.type === 'layer') {
    const l = r.l, dur = l.out - l.in;
    const barCls = `${l.cls ? ' ' + l.cls : ''}${l.kind === 'n' ? ' null' : ''}${l.vis === 0 ? ' dim' : ''}`;
    /* r.groupsOpen は描画中の行モデルが決める。collapsed 時に元データの
       open を見ると、prop 行が無いのに bar の keyframe まで消える。 */
    const groupsOpen = env.currentV2 && !!r.groupsOpen;
    /* current v2: keyframe の集約 diamond は「その layer の keyframe が
       どこにも展開表示されていない」時だけ bar に出す。
       group が 1 つでも開いていれば prop row が keyframe を
       持つので、bar 側は二重表示を避けて畳む。
       groups を持たない layer は常に bar 集約で示す。
       variant は従来どおり groups 無しの layer にだけ出す。 */
    const barKf = tlBarKeyframes(l, env);
    const kf = (barKf.length && (env.currentV2 ? !groupsOpen : !l.groups))
      ? barKf.map(k => `<div class="kfd${k.sel ? ' sel' : ''}" style="left:${(k.p * 100).toFixed(2)}%"></div>`).join('')
      : '';
    return `<div class="tl-row ${r.cls}${barCls}${rowSoloCls(l, env)}${rowSoloedCls(l)}" data-ctx="layer"><div class="track">
      <div class="layer-bar ${TL_BAR_T[l.kind]}${barCls}"
           style="left:${env.t2p(l.in)}%;width:${env.t2p(dur)}%;--lb:var(--label-${l.label})">
        ${l.kind === 'n' ? '' : '<div class="trim l"></div><div class="trim r"></div>'}
        ${l.kind === 'a' ? env.waveformSvg()
          : l.kind === 'v' ? env.filmstrip(dur, l.name.includes('broll') ? 'forest' : 'ridge')
          : ''}
        ${l.kind !== 'n' ? `<span class="bar-label">${lDisp(l)}</span>` : ''}
        ${(env.layerMarkers || []).filter(m => m.layer === l.name)
          .map(m => `<i class="lmark" style="left:${((m.t - l.in) / dur * 100).toFixed(2)}%" title="${m.label}"></i>`).join('')}
        ${kf}
      </div>
    </div></div>`;
  }
  const kft = r.type === 'prop' ? pKfTimes(r.p) : [];
  if (r.type === 'prop' && kft.length) {
    /* property row がキーフレームを内包する。graph editor の対象
       property は graph と同じ選択 keyframe(?sel=)を映し、
       それ以外は playhead に最も近い keyframe を選択表示する。
       diamond 自体が keyframe の context menu 対象。
       env.graphSelIdx(l, p) は graph 対象なら選択 index、
       対象外なら null を返す。 */
    const gi = env.graphSelIdx ? env.graphSelIdx(r.l, r.p) : null;
    const selI = gi !== null && gi !== undefined
      ? Math.min(gi, kft.length - 1)
      : kft.reduce((bi, t, i) =>
          Math.abs(t - env.playheadT) < Math.abs(kft[bi] - env.playheadT) ? i : bi, 0);
    return `<div class="tl-row ${r.cls}${rowSoloCls(r.l, env)}" data-ctx="prop"><div class="track">${kft.map((t, i) =>
      `<div class="kfd${i === selI ? ' sel' : ''}" data-ctx="kf" style="left:${env.t2p(t).toFixed(2)}%"></div>`).join('')}</div></div>`;
  }
  const ctx = r.type === 'group' ? 'group' : 'prop';
  return `<div class="tl-row ${r.cls}${rowSoloCls(r.l, env)}" data-ctx="${ctx}"><div class="track"></div></div>`;
};

/* ruler の major/minor tick と comp marker。env は tlEnv と同じ。 */
const tlRulerTicks = (env) => {
  let out = '';
  for (let s = 0; s <= env.timeEnd; s += 0.5) {
    const major = Number.isInteger(s);
    /* 採用 IA の目盛は zoom/単位に応じた短いラベル。timecode の
       全桁は precision-time の home(transport/viewer/statusbar)が担い、
       目盛は位置の同定だけに使う(workspace-information §4)。 */
    const lbl = env.rulerLabel ? env.rulerLabel(s) : env.axisLabel(s);
    out += `<div class="tick${major ? ' major' : ''}" style="left:${env.t2p(s)}%">`
         + (major ? `<span${s === env.timeEnd ? ' style="left:auto;right:0"' : ''}>${lbl}</span>` : '') + `</div>`;
  }
  return out;
};
const tlCompMarkers = (env) => (env.compMarkers || []).map(m =>
  `<div class="marker" style="left:${env.t2p(m.t)}%" title="${m.label}"><span>${m.label}</span></div>`).join('');

/* Finish stage の Render Queue + Output Module パネル。
   app と catalog が同じ描画定義を共有する(§1.15)。
   env.currentV2 で panel-head / 選択行 / 操作切替の current 規約を選ぶ。 */
const renderQueuePanelHtml = (env = {}) => {
  const v2 = !!env.currentV2;
  return `
${v2 ? panelHead('Render Queue', panelMenuBtn) : '<div class="tabstrip"><div class="tab active">Render Queue</div><div class="tab">Info</div></div>'}
<div class="panel-body" style="display:flex;flex-direction:column">
  <div class="li"><span class="status-dot ok"></span><span class="fname">Title_Sequence</span><span class="fstate">Done</span><span class="fdur">H.264</span></div>
  <div class="li"><span class="status-dot warning"></span><span class="fname">Lower_Third</span><span class="fstate">Queued</span><span class="fdur">ProRes</span></div>
  ${v2
    ? `<div class="li selected" style="height:auto;flex-direction:column;align-items:stretch;gap:3px;padding-top:var(--space-1);padding-bottom:var(--space-1)">
    <span style="display:flex;align-items:center;gap:var(--space-1)">
      <span class="status-dot info"></span><span class="fname">Social_Cut</span>
      <span class="fstate">Rendering 65%</span><span class="fdur">H.264</span>
    </span>
    <span class="progress" style="height:4px"><i style="width:65%"></i></span>
  </div>`
    : `<div class="li" style="flex-direction:column;align-items:stretch;height:auto;padding:var(--space-2)">
    <div class="row"><span class="status-dot info"></span><span class="fname">Social_Cut</span><span class="fstate">Rendering 65%</span><span class="fdur">H.264</span></div>
    <div class="progress" style="margin-top:var(--space-1)"><i style="width:65%"></i></div>
  </div>`}
  <div class="row" style="margin-top:var(--space-2);padding:0 var(--space-2)">
    <button class="btn primary"><svg><use href="icons.svg#i-pause"/></svg>Pause</button>
    <button class="btn"><svg><use href="icons.svg#i-close"/></svg>Cancel</button>
  </div>
  <!-- Output module: 選択中 job の設定であることを head で明示し、
       queue 行の選択と対応させる。余白は queue 直下に詰め、
       残りは spacer で foot へ送る。 -->
  <div class="section" style="margin-top:${v2 ? 'var(--space-3)' : 'var(--space-4)'};${v2 ? 'padding-top:var(--space-2);' : ''}border-top:1px solid var(--line-hairline);border-bottom:none">
    <div class="s-head" style="padding:0 var(--space-2)"><span class="title">Output Module</span>${v2 ? '<span class="num">Social_Cut</span>' : ''}</div>
    <div class="s-body">
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Format</span>${pvChoice('H.264')}</div>
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Resolution</span>${pvNum('1920×1080')}</div>
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Range</span>${pvChoice('Work Area')}</div>
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Quality</span>${pvChoice('High')}</div>
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Audio</span>${pvChoice('AAC 48k')}</div>
    </div>
  </div>
  <div style="flex:1"></div>
  <!-- Render Queue は末尾で締める。列の途中で切れたままだと、
       残りが「設計の空き」ではなく「脱落」に見える -->
  <div class="panel-foot">
    <span class="num">3 items</span><span class="num">1 rendering</span>
  </div>
</div>`;
};

/* Review stage の右カラム。Info / Project Item をそのまま複製すると
   左の Project rail・statusbar と同じ情報が並び、確認画面固有の価値が
   無くなる(§1.15 / Issue #361)。ここでは既存の marker と work area を
   「確認のための操作」として示す。新しい承認・コメント機能は足さない。
   env: { currentV2, markers, axisLabel, waIn, waOut } */
const reviewPanelHtml = (env = {}) => {
  const v2 = !!env.currentV2;
  const markers = env.markers || [];
  const axisLabel = env.axisLabel || (s => `${s.toFixed(2)}s`);
  const waIn = env.waIn ?? 0, waOut = env.waOut ?? 0;
  return `
${v2 ? panelHead('Review', panelMenuBtn) : '<div class="tabstrip"><div class="tab active">Review</div></div>'}
<div class="panel-body">
  <div class="section">
    <div class="s-head" style="padding:0 var(--space-2)"><span class="title">Markers</span><span class="num">${markers.length}</span></div>
    <div class="s-body" style="padding:0">
      ${markers.map((m, i) => `<button class="li review-marker" data-marker-t="${m.t}" title="Go to ${m.label} · ${axisLabel(m.t)}">
        <span class="mdot"></span>
        <span class="mindex">${String(i + 1).padStart(2, '0')}</span>
        <span class="mname">${m.label}</span>
        <span class="mtime num">${axisLabel(m.t)}</span>
      </button>`).join('')}
    </div>
  </div>
  <div class="section" style="margin-top:var(--space-3)">
    <div class="s-head" style="padding:0 var(--space-2)"><span class="title">Work Area</span></div>
    <div class="s-body">
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">In</span>${pvRead(axisLabel(waIn))}</div>
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Out</span>${pvRead(axisLabel(waOut))}</div>
      <div class="prop"><span class="p-stopwatch"></span><span class="p-label">Duration</span>${pvRead(axisLabel(waOut - waIn))}</div>
    </div>
  </div>
</div>`;
};
