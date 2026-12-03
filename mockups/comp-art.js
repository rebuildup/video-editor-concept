/* STRATA — comp 作品「FIELD NOTES — Title Sequence」
 *
 * 抽象的な矩形の代用ではなく、DKD のタイトルパッケージとして成立する 1 コマを
 * 組む。夕景の空・3 層の稜線・霧・編集的なタイポグラフィのロックアップ・
 * ロワーサード・コーナー slate を全て同じ 1920x1080 の座標系で組む。
 * viewBox を固定し、表示サイズに依らず構図の比率が崩れないようにする。
 *
 * app.html と system.html(カタログ) は同じ作品を共有する。カタログが別に
 * プレースホルダーを描くと、カタログの信用を失わせる。
 */
(function (global) {
  const compArt = (opts) => {
    const o = opts || {};
    const uid = o.uid || 'a';
    /* xf: graph editor が編集している Text — Title の評価済み transform。
       { s: scale(1=100%), o: opacity(1=100%), dx/dy: position X/Y のずれ
       (px, comp 座標), rot: auto-orient の角度(deg, comp 座標の時計回り正) }。
       scale の中心は lockup 自身の視覚中心(≈530,540)に取る。
       anchor point の値(960,540)は comp 中央で、そこを中心に拡縮すると
       文字が canvas 外へ振り出される。text layer の anchor は内容中心に
       あると読むのが妥当。
       未指定の標本(catalog 等)は恒等変換で従来どおり静的。 */
    const xf = o.xf || {};
    const xs = xf.s ?? 1, xo = xf.o ?? 1, xd = xf.dx ?? 0, yd = xf.dy ?? 0,
          rot = xf.rot ?? 0;
    /* solo / visibility は layer 単位で効く。作品の各描画群がどの
       layer に属するかをここで対応付け、app が渡す状態
       (xf.soloName / xf.hidden)で個別に減光する。
       solo 中は solo された層の描画群だけが残り、vis:0 の層は
       solo の有無に関わらず消える。音声・null・adjustment の
       solo では絵を持たない層なので作品は地だけになる。
       fin(vig・grain)は仕上げの描画群で、それぞれ
       Adjustment — Vignette / Adjustment — Grade に属する。 */
    const LAYER_ART = {
      bg: 'Footage — hero_001', lock: 'Text — Title',
      lower: 'Shape — Lower Third',
      vig: 'Adjustment — Vignette', grain: 'Adjustment — Grade',
    };
    const soloName = xf.soloName || '';
    const hidden = xf.hidden || [];
    const artOp = (key) => {
      const name = LAYER_ART[key];
      if (hidden.includes(name)) return 0;
      if (soloName && name !== soloName) return 0;
      return 1;
    };
    const bgOp = artOp('bg'), lockOp = artOp('lock'), fgOp = artOp('lower');
    /* fin: preview quality。draft では仕上げの grain・vignette を
       省き、status bar の Quality 表記と実際の描画を一致させる。 */
    const fin = xf.fin ?? true;
    const xform = `translate(${xd} ${yd}) translate(530 540) rotate(${rot}) scale(${xs}) translate(-530 -540)`;
    return `
<svg class="cart" viewBox="0 0 1920 1080" preserveAspectRatio="${o.fit || 'xMidYMid slice'}" style="position:absolute;inset:0;width:100%;height:100%;display:block">
  <defs>
    <linearGradient id="sky-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#101a2b"/>
      <stop offset="46%" stop-color="#2a3350"/>
      <stop offset="74%" stop-color="#7d5560"/>
      <stop offset="100%" stop-color="#d99a63"/>
    </linearGradient>
    <linearGradient id="ridge3-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#2b3550"/><stop offset="100%" stop-color="#1b2136"/>
    </linearGradient>
    <linearGradient id="ridge2-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1d2438"/><stop offset="100%" stop-color="#131826"/>
    </linearGradient>
    <linearGradient id="ridge1-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#0e1220"/><stop offset="100%" stop-color="#080a12"/>
    </linearGradient>
    <radialGradient id="sun-${uid}" cx="0.68" cy="0.62" r="0.34">
      <stop offset="0%" stop-color="#ffd9a3" stop-opacity="0.85"/>
      <stop offset="45%" stop-color="#f0a36a" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#f0a36a" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="mist-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#e8c39a" stop-opacity="0"/>
      <stop offset="100%" stop-color="#e8c39a" stop-opacity="0.30"/>
    </linearGradient>
    <radialGradient id="vig-${uid}" cx="0.5" cy="0.48" r="0.78">
      <stop offset="55%" stop-color="#000" stop-opacity="0"/>
      <stop offset="100%" stop-color="#000" stop-opacity="0.55"/>
    </radialGradient>
    <filter id="grain-${uid}"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.06"/></feComponentTransfer></filter>
  </defs>

  <g data-art="bg" opacity="${bgOp}">
  <rect width="1920" height="1080" fill="url(#sky-${uid})"/>
  <rect width="1920" height="1080" fill="url(#sun-${uid})"/>

  <!-- 遠景の稜線(大気遠近で 3 層) -->
  <path fill="url(#ridge3-${uid})" d="M0,690 L180,612 L330,668 L520,588 L700,652 L880,600 L1060,664 L1240,606 L1420,660 L1620,614 L1800,668 L1920,628 L1920,1080 L0,1080 Z"/>
  <path fill="url(#ridge2-${uid})" d="M0,778 L200,712 L380,766 L560,700 L760,762 L950,706 L1140,764 L1330,708 L1520,760 L1720,716 L1920,762 L1920,1080 L0,1080 Z"/>
  <rect x="0" y="700" width="1920" height="120" fill="url(#mist-${uid})"/>
  <path fill="url(#ridge1-${uid})" d="M0,872 L220,818 L420,864 L640,806 L860,860 L1080,810 L1300,858 L1520,814 L1740,858 L1920,824 L1920,1080 L0,1080 Z"/>
  </g>

  <!-- 編集的なロックアップ。graph editor の対象 property
       (Text — Title の Transform)の評価値をそのまま反映する。
       値と絵が別モデルだと、graph が 126% でも絵が 100% のままに
       見える(外部レビューで実測された矛盾)。 -->
  <g data-art="lock" font-family="Inter, -apple-system, sans-serif" opacity="${(xo * lockOp).toFixed(3)}" transform="${xform}">
    <rect x="134" y="196" width="72" height="4" fill="#5f8dff"/>
    <text x="134" y="252" fill="#cfd6e2" font-size="26" letter-spacing="9.5" font-weight="600">NATURAL SCIENCE DOCUMENTARY</text>
    <text x="126" y="470" fill="#f6f7f9" font-size="216" font-weight="800" letter-spacing="-9">FIELD</text>
    <!-- アクセントは冒頭の rule とロワーサードの縦棒に集約する。
         wordmark の直後に置いた小さい矩形は、/reviews でも
         「編集ハンドルに見える」「不要な点のよう」と毎回指摘された。
         装飾を足すより、意味のある 2 箇所に絞る。 -->
    <text x="126" y="662" fill="#f6f7f9" font-size="216" font-weight="800" letter-spacing="-9">NOTES</text>
    <text x="134" y="712" fill="#aab3c2" font-size="30" letter-spacing="4.2">EPISODE 04 — TIDELINE</text>
  </g>

  <!-- ロワーサード -->
  <g data-art="lower" font-family="Inter, -apple-system, sans-serif" opacity="${fgOp}">
    <rect x="134" y="856" width="6" height="86" fill="#5f8dff"/>
    <text x="166" y="900" fill="#f2f4f8" font-size="42" font-weight="650">Dr. Amara Reyes</text>
    <text x="166" y="936" fill="#98a2b3" font-size="26" letter-spacing="2.2">MARINE BIOLOGIST · PACIFIC COAST</text>
  </g>

  <!-- コーナー slate。
       作品の continent に属する情報(エピソード番号)だけを焼き込み、
       timecode や解像度は viewer の chrome に任せる。
       作品を 2 回情報表示しない(どちらが現在の状態か曖昧になる)。 -->
  <g data-art="lower" font-family="'IBM Plex Mono', ui-monospace, monospace" fill="#8b95a6" opacity="${fgOp}">
    <text x="1786" y="150" text-anchor="end" font-size="26" letter-spacing="2">EP.04</text>
    <rect x="1512" y="168" width="274" height="1" fill="#ffffff" opacity="0.22"/>
  </g>

  ${fin ? `<rect data-art="vig" width="1920" height="1080" fill="url(#vig-${uid})" opacity="${artOp('vig')}"/>
  <rect data-art="grain" width="1920" height="1080" filter="url(#grain-${uid})" opacity="${(0.55 * artOp('grain')).toFixed(3)}"/>` : ''}
</svg>`;
  };
  global.STRATA_COMP_ART = compArt;

  /* 音声波形: peak(外側)と rms(内側)の 2 段で描く。
     全棒が同じ高さの帯ではなく、ピークと谷が読める形にする。 */
  const WAVEFORM = (() => {
    /* 環境音(潮・風・鳥)を環境音として描く。
       単一の緩い弧だと「平坦な帯」にしか見えないので、
       起伏のあるイベント(鳴き声・波音)を重ねて、
       ピークと谷がはっきり読める形にする。 */
    const rnd = (i, seed) => {
      const x = Math.sin(i * 12.9898 + seed * 78.233) * 43758.5453;
      return x - Math.floor(x);
    };
    const events = [
      { p: 0.07, w: 0.035, a: 0.92 },
      { p: 0.19, w: 0.022, a: 0.54 },
      { p: 0.34, w: 0.045, a: 1.00 },
      { p: 0.47, w: 0.028, a: 0.61 },
      { p: 0.58, w: 0.070, a: 0.88 },
      { p: 0.74, w: 0.030, a: 0.72 },
      { p: 0.86, w: 0.050, a: 0.97 },
    ];
    const n = 220;
    const peaks = [], rms = [];
    for (let i = 0; i < n; i++) {
      const p = i / n;
      let v = 0.05 + 0.07 * rnd(i, 1);
      for (const e of events) {
        const d = (p - e.p) / e.w;
        v += e.a * Math.exp(-d * d);
      }
      v *= 0.82 + 0.36 * rnd(i, 2);
      const peak = Math.max(0.04, Math.min(1, v));
      peaks.push(peak);
      /* RMS はピークより丸く小さい。peak を平滑した値に係数をかける。
         i+2 はまだ計算されていないので、無い区間は peak 自身で埋める
         (undefined を混ぜると NaN になり polygon が壊れる)。 */
      const smooth = (peaks[Math.max(0, i - 2)] + peak + (peaks[Math.min(n - 1, i + 2)] ?? peak)) / 3;
      rms.push(smooth * 0.46);
    }
    return { peaks, rms };
  })();

  /* Scopes の trace。app と catalog が同じ測定結果を共有するため、
     波形・ベクトルスコープの描画はここに置く。 */
  const scopeWaveSvg = () => {
    const n = 64;
    const pts = [];
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const env = Math.sin(p * Math.PI) * 0.62 + 0.38;
      const wob = 0.55 + 0.45 * Math.sin(p * 19.7) * Math.sin(p * 7.3 + 0.9);
      /* 実測 trace は滑らかな積配列ではなく高周波のうねりを持つ。
         決定的な hash noise を足して「計測結果」に見せる */
      const nz = (((i * 2654435761) >>> 8) % 1000) / 1000 - 0.5;
      const v = Math.max(0.06, Math.min(0.97, env * wob + nz * 0.15));
      pts.push([+(p * 100).toFixed(2), +(88 - v * 74).toFixed(2)]);
    }
    const line = pts.map(([x, y]) => `${x},${y}`).join(' ');
    const lower = pts.map(([x, y]) => `${x},${(100 - (88 - y) * 0.42).toFixed(2)}`).join(' ');
    return `<polyline points="${line}" fill="none" stroke="var(--ok)" stroke-width="1" vector-effect="non-scaling-stroke"/>
      <polyline points="${lower}" fill="none" stroke="var(--accent)" stroke-width="0.7" opacity=".5" vector-effect="non-scaling-stroke"/>`;
  };

  /* RGB パレード。R/G/B を横 3 列に並べ、各列が独立した 0-100 IRE を
     持つ。縦積みは parade ではなく stacked であり、3 信号を横方向で
     比較できない。列境界を強めの線で示し、同じ時間軸を共有させる。 */
  const scopeParadeSvg = () => {
    const n = 64;
    const lanes = ['var(--danger)', 'var(--ok)', 'var(--accent)'];
    let out = '';
    [33.333, 66.667].forEach(x => {
      out += `<line x1="${x.toFixed(2)}" y1="0" x2="${x.toFixed(2)}" y2="100"
        stroke="var(--line-strong)" stroke-width="0.6" vector-effect="non-scaling-stroke"/>`;
    });
    lanes.forEach((color, li) => {
      const x0 = li * 33.333, w = 33.333;
      const pts = [];
      for (let i = 0; i < n; i++) {
        const p = i / (n - 1);
        const env = Math.sin(p * Math.PI) * 0.5 + 0.42;
        const wob = 0.62 + 0.38 * Math.sin(p * 19.3 + li * 2.1) * Math.sin(p * 6.1 + li * 1.3);
        const nz = (((i * 2246822519 + li * 3266489917) >>> 8) % 1000) / 1000 - 0.5;
        const v = Math.max(0.06, Math.min(0.96, env * wob + nz * 0.13));
        pts.push(`${(x0 + 1 + p * (w - 2)).toFixed(2)},${(96 - v * 92).toFixed(2)}`);
      }
      out += `<polyline points="${pts.join(' ')}" fill="none" stroke="${color}"
        stroke-width="0.9" opacity=".9" vector-effect="non-scaling-stroke"/>`;
    });
    return out;
  };

  /* Vectorscope の graticule。外周・50% リング・中心 crosshair に加え、
     R/Mg/B/Cy/G/Yl の 75% target box を標準配置で置く。軸の無い円だけでは
     「何を測っているか」が読めない。 */
  const scopeVectorGrid = () => {
    const targets = [
      ['R', -35, 'var(--danger)'], ['Mg', 25, 'var(--label-6)'],
      ['B', 85, 'var(--accent)'], ['Cy', 145, 'var(--label-5)'],
      ['G', 205, 'var(--ok)'], ['Yl', 265, 'var(--warning)'],
    ];
    let out = '';
    [40, 30, 20, 10].forEach(r => {
      out += `<circle cx="50" cy="50" r="${r}" fill="none" stroke="var(--line-hairline)"/>`;
    });
    out += `<path d="M50,2 L50,14 M50,86 L50,98 M2,50 L14,50 M86,50 L98,50"
      stroke="var(--line-hairline)"/>`;
    out += `<rect x="46" y="46" width="8" height="8" fill="none" stroke="var(--line-strong)"/>`;
    targets.forEach(([label, deg, color]) => {
      const a = deg * Math.PI / 180;
      const tx = 50 + Math.cos(a) * 32, ty = 50 + Math.sin(a) * 32;
      const lx = 50 + Math.cos(a) * 42, ly = 50 + Math.sin(a) * 42;
      out += `<rect x="${(tx - 2.4).toFixed(2)}" y="${(ty - 2.4).toFixed(2)}" width="4.8" height="4.8"
        fill="none" stroke="${color}" stroke-width="0.7" opacity=".8"/>`;
      out += `<text x="${lx.toFixed(2)}" y="${(ly + 1.6).toFixed(2)}" fill="${color}"
        font-size="4.6" font-family="var(--font-mono)" text-anchor="middle" opacity=".9">${label}</text>`;
    });
    return out;
  };

  /* luma histogram。0-100 IRE を 40 bin に集計した棒グラフ。
     波形と違って「時間」を持たないので、横軸は IRE 目盛になる。 */
  const scopeHistoSvg = () => {
    const bins = 40;
    const out = [];
    for (let i = 0; i < bins; i++) {
      const t = i / (bins - 1);
      /* 山なりの分布 + わずかなむら。実測っぽい裾を持たせる */
      const env = Math.exp(-Math.pow((t - 0.52) * 4.4, 2)) * 0.9 + 0.06;
      const wob = 0.85 + 0.3 * Math.sin(i * 2.7) * Math.sin(i * 0.9 + 1.3);
      const h = Math.min(0.96, env * wob);
      const x = (i / bins) * 100;
      const w = 100 / bins - 0.4;
      out.push(`<rect x="${x.toFixed(2)}" y="${(100 - h * 100).toFixed(2)}" width="${w.toFixed(2)}"
        height="${(h * 100).toFixed(2)}" fill="var(--ink-secondary)" opacity="0.75"/>`);
    }
    return out.join('');
  };

  const scopeVectorTrace = () => {
    const loci = [
      [34, 46, 7, 'var(--accent)', 16],
      [68, 40, 8, 'var(--warning)', 18],
      [52, 54, 5, 'var(--ink-secondary)', 12],
    ];
    let out = '';
    loci.forEach(([cx, cy, spread, color, count], li) => {
      for (let i = 0; i < count; i++) {
        const a = (i * 2.399 + li * 1.7) % (Math.PI * 2);
        const rr = ((i * 0.618) % 1);
        const x = cx + Math.cos(a) * spread * rr;
        const y = cy + Math.sin(a) * spread * rr * 0.72;
        const s = (1.6 + (i % 3) * 0.9).toFixed(1);
        out += `<rect x="${(x - s / 2).toFixed(2)}" y="${(y - s / 2).toFixed(2)}" width="${s}" height="${s}"
          fill="${color}" opacity="${(0.34 + (i % 4) * 0.12).toFixed(2)}"/>`;
      }
    });
    return out;
  };
/* footage のサムネイル。単色の塗りでは「画像」に読まれないため、
   素材ごとに構図の異なるシーンを描く。palette 違いの同一構図は
   clip の識別子として機能しない(ai-slop-spec: placeholder 感)ため、
   ridge=風景 / studio=インタビュー室内 / forest=林間 と
   horizon・光源・シルエットのすべてを変える。
   シーンの内側を width 可変で生成し、サムネイル(64 幅)と
   filmstrip のパノラマ(112 幅)で同じ構図を使う。
   app と catalog(system.html)で共有する。 */
const SCENE_ART = {
  ridge:  { layout:'ridge',    sky:['#2b3550','#7d5560','#d99a63'], ground:'#131826', sun:'#ffd9a3', sil:'#0e1220', sunX:.69 },
  studio:{ layout:'interior', sky:['#3a3550','#4a3f55','#2a2438'], ground:'#1a1626', sun:'#c9b7ff', sil:'#100d18', sunX:.31 },
  forest: { layout:'grove',    sky:['#26404a','#2e4a44','#3e4a2e'], ground:'#101c1a', sun:'#b8e0a8', sil:'#0a1412', sunX:.44 },
};
const sceneInner = (kind, uid, w = 64) => {
  const a = SCENE_ART[kind] || SCENE_ART.ridge;
  const X = v => (v * w / 64).toFixed(1);
  const defs = `<defs><linearGradient id="tg-${uid}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${a.sky[0]}"/>
      <stop offset="55%" stop-color="${a.sky[1]}"/>
      <stop offset="100%" stop-color="${a.sky[2]}"/></linearGradient>
      <radialGradient id="ts-${uid}" cx="0.5" cy="0.5" r="0.5">
        <stop offset="0%" stop-color="${a.sun}" stop-opacity="0.95"/>
        <stop offset="100%" stop-color="${a.sun}" stop-opacity="0"/></radialGradient></defs>`;
  const sky = `<rect width="${w}" height="36" fill="url(#tg-${uid})"/>`;

  if (a.layout === 'interior') {
    /* interview: 室内。窓のキーライト・机・人物シルエット。
       風景の地平線も太陽円も持たない構図にして ridge と別物にする */
    const winX = X(6), winW = X(20), winY = 4, winH = 15;
    return `${defs}${sky}
    <rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" fill="${a.sun}" opacity="0.5"/>
    <rect x="${winX}" y="${winY}" width="${winW}" height="${winH}" fill="none"
      stroke="${a.sil}" stroke-width="0.8"/>
    <line x1="${winX + winW / 2}" y1="${winY}" x2="${winX + winW / 2}" y2="${winY + winH}"
      stroke="${a.sil}" stroke-width="0.7"/>
    <line x1="${winX}" y1="${winY + winH / 2}" x2="${winX + winW}" y2="${winY + winH / 2}"
      stroke="${a.sil}" stroke-width="0.7"/>
    <rect x="0" y="26" width="${w}" height="10" fill="${a.ground}"/>
    <path d="M${X(38)},36 L${X(38)},24 Q${X(38)},20 ${X(42)},20 L${X(50)},20 Q${X(54)},20 ${X(54)},24 L${X(54)},36 Z"
      fill="${a.sil}"/>
    <circle cx="${X(46)}" cy="15" r="4.4" fill="${a.sil}"/>
    <rect x="${X(30)}" y="30" width="${X(16)}" height="2.4" fill="${a.sil}" opacity="0.85"/>`;
  }

  if (a.layout === 'grove') {
    /* broll: 林間。地平線を持たず、幹の縦構図と木漏れ日で構成する */
    const trunks = [[4,30,3],[12,34,2.6],[20,27,3.4],[30,35,2.4],[40,29,3],[50,33,2.8],[58,28,3.2]]
      .map(([x, top, bw]) =>
        `<rect x="${X(x)}" y="${top}" width="${(bw * w / 64).toFixed(1)}" height="${36 - top}"
          fill="${a.sil}"/>`).join('');
    const shafts = [[14,0.10],[34,0.07],[52,0.12]]
      .map(([x, op]) =>
        `<polygon points="${X(x)},0 ${X(x + 7)},0 ${X(x + 13)},36 ${X(x + 5)},36"
          fill="${a.sun}" opacity="${op}"/>`).join('');
    return `${defs}${sky}${shafts}
    <rect x="0" y="30" width="${w}" height="6" fill="${a.ground}"/>
    ${trunks}
    <circle cx="${X(56)}" cy="8" r="5" fill="${a.sun}" opacity="0.8"/>`;
  }

  /* ridge: 風景。地平線・低い太陽・尾根と松のシルエット。
     尾根の起伏は周期を避けて不規則にする — 等間隔の三角波は
     「テンプレートの繰り返し」に見え、作品 preview の credibility を下げる */
  const horizon = [[0,21],[9,15],[17,23],[27,13],[38,20],[47,12],[58,22],[64,16]];
  const poly = horizon.map(p => `${X(p[0])},${p[1]}`).join(' L');
  const pines = [[2,30],[16,33],[34,31],[48,34],[60,30]]
    .map(([x, base]) =>
      `<path d="M${X(x)},${base - 9} L${X(x - 2.6)},${base} L${X(x + 2.6)},${base} Z
        M${X(x)},${base - 13} L${X(x - 2.2)},${base - 4} L${X(x + 2.2)},${base - 4} Z" fill="${a.sil}"/>`).join('');
  const birds = `<path d="M${X(20)},9 q1.4,-1.6 2.8,0 q1.4,-1.6 2.8,0 M${X(30)},6 q1.1,-1.3 2.2,0 q1.1,-1.3 2.2,0"
    fill="none" stroke="${a.sil}" stroke-width="0.7"/>`;
  return `${defs}${sky}
    <circle cx="${(a.sunX * w).toFixed(1)}" cy="14" r="11" fill="url(#ts-${uid})"/>
    <circle cx="${(a.sunX * w).toFixed(1)}" cy="14" r="3.2" fill="${a.sun}"/>
    <path d="M${poly} L${w},36 L0,36 Z" fill="${a.ground}"/>
    ${pines}${birds}`;
};

const thumbArt = (kind) => `<svg viewBox="0 0 64 36" preserveAspectRatio="xMidYMid slice"
  style="position:absolute;inset:0;width:100%;height:100%">${sceneInner(kind, kind)}</svg>`;


  /* footage bar の filmstrip。app.html の filmstrip() と同じ構成を
     catalog からも使えるよう共有化する。frame 数と panorama 窓は
     呼び出し側が指定する。 */
  let fsSeq = 0;
  const filmstripArt = (kind, count = 8) => {
    /* gradient id は document 内で一意である必要がある。
       呼び出しごとに prefix を変えて別 kind の bar が混ざっても
       先に定義された gradient を参照しないようにする。 */
    const uid = 'fs' + (fsSeq++) + '-';
    const W = 112;
    let out = '<div class="filmstrip">';
    for (let i = 0; i < count; i++) {
      const x0 = count > 1 ? (i / (count - 1)) * (W - 64) : 0;
      out += `<span><svg viewBox="${x0.toFixed(1)} 0 64 36" preserveAspectRatio="xMidYMid slice"
        style="width:100%;height:100%;display:block">${sceneInner(kind, uid + i, W)}</svg></span>`;
    }
    return out + '</div>';
  };

  global.STRATA_SCENE_INNER = sceneInner;
  global.STRATA_THUMB_ART = thumbArt;
  global.STRATA_FILMSTRIP = filmstripArt;

  global.STRATA_SCOPE_WAVE = scopeWaveSvg;
  global.STRATA_SCOPE_PARADE = scopeParadeSvg;
  global.STRATA_SCOPE_VECTOR_GRID = scopeVectorGrid;
  global.STRATA_SCOPE_HISTO = scopeHistoSvg;
  global.STRATA_SCOPE_VECTOR = scopeVectorTrace;

  const waveformSvg = () => {
    const n = WAVEFORM.peaks.length;
    const step = 100 / n;
    const pts = (arr, sign) => arr.map((v, i) =>
      `${(i * step + step / 2).toFixed(3)},${(50 - sign * v * 46).toFixed(2)}`).join(' ');
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
    <polygon points="${pts(WAVEFORM.rms, 1)} ${pts(WAVEFORM.rms, -1).split(' ').reverse().join(' ')}"
      fill="var(--ink-tertiary)" opacity=".85"/>
    <polyline points="${pts(WAVEFORM.peaks, 1)}" fill="none" stroke="var(--ink-secondary)" stroke-width="0.6" vector-effect="non-scaling-stroke"/>
    <polyline points="${pts(WAVEFORM.peaks, -1)}" fill="none" stroke="var(--ink-secondary)" stroke-width="0.6" vector-effect="non-scaling-stroke"/>
  </svg>`;
  };
  global.STRATA_WAVEFORM = waveformSvg;
})(typeof window !== 'undefined' ? window : globalThis);
