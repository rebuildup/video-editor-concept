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
    return `
<svg viewBox="0 0 1920 1080" preserveAspectRatio="${o.fit || 'xMidYMid slice'}" style="position:absolute;inset:0;width:100%;height:100%;display:block">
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

  <rect width="1920" height="1080" fill="url(#sky-${uid})"/>
  <rect width="1920" height="1080" fill="url(#sun-${uid})"/>

  <!-- 遠景の稜線(大気遠近で 3 層) -->
  <path fill="url(#ridge3-${uid})" d="M0,690 L180,612 L330,668 L520,588 L700,652 L880,600 L1060,664 L1240,606 L1420,660 L1620,614 L1800,668 L1920,628 L1920,1080 L0,1080 Z"/>
  <path fill="url(#ridge2-${uid})" d="M0,778 L200,712 L380,766 L560,700 L760,762 L950,706 L1140,764 L1330,708 L1520,760 L1720,716 L1920,762 L1920,1080 L0,1080 Z"/>
  <rect x="0" y="700" width="1920" height="120" fill="url(#mist-${uid})"/>
  <path fill="url(#ridge1-${uid})" d="M0,872 L220,818 L420,864 L640,806 L860,860 L1080,810 L1300,858 L1520,814 L1740,858 L1920,824 L1920,1080 L0,1080 Z"/>

  <!-- 編集的なロックアップ -->
  <g font-family="Inter, -apple-system, sans-serif">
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
  <g font-family="Inter, -apple-system, sans-serif">
    <rect x="134" y="856" width="6" height="86" fill="#5f8dff"/>
    <text x="166" y="900" fill="#f2f4f8" font-size="42" font-weight="650">Dr. Amara Reyes</text>
    <text x="166" y="936" fill="#98a2b3" font-size="26" letter-spacing="2.2">MARINE BIOLOGIST · PACIFIC COAST</text>
  </g>

  <!-- 作品の右上に独立した slate は置かない。
       独立した小文字は、字面と字面のグリッドに載っていないため
       「後から残した overlay」に見える。
       エピソード番号はサブタイトル(EPISODE 04)に含めてある。 -->

  <rect width="1920" height="1080" fill="url(#vig-${uid})"/>
  <rect width="1920" height="1080" filter="url(#grain-${uid})" opacity="0.55"/>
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
      /* RMS はピークより丸く小さい。peak を平滑した値に係数をかける */
      const smooth = (peaks[Math.max(0, i - 2)] + peak + peaks[Math.min(n - 1, i + 2)]) / 3;
      rms.push(smooth * 0.46);
    }
    return { peaks, rms };
  })();

  /* 波形だけ(既存の svg の中に埋め込む用)。外枠の svg は呼び出し側で作る。 */
  const waveformMarkup = () => {
    const n = WAVEFORM.peaks.length;
    const step = 100 / n;
    const pts = (arr, sign) => arr.map((v, i) =>
      `${(i * step + step / 2).toFixed(3)},${(50 - sign * v * 46).toFixed(2)}`).join(' ');
    return `
    <polygon points="${pts(WAVEFORM.rms, 1)} ${pts(WAVEFORM.rms, -1).split(' ').reverse().join(' ')}"
      fill="var(--ink-tertiary)" opacity=".85"/>
    <polyline points="${pts(WAVEFORM.peaks, 1)}" fill="none" stroke="var(--ink-secondary)" stroke-width="0.6" vector-effect="non-scaling-stroke"/>
    <polyline points="${pts(WAVEFORM.peaks, -1)}" fill="none" stroke="var(--ink-secondary)" stroke-width="0.6" vector-effect="non-scaling-stroke"/>`;
  };
  const waveformSvg = () => {
    return `<svg viewBox="0 0 100 100" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%">
    ${waveformMarkup()}
  </svg>`;
  };
  /* Vectorscope の trace。装飾的な扇形ではなく、測定値として
     「どの色がどれだけ出ているか」を示す散布にする。
     作品の 3 系統(青のアクセント、夕景の暖色、文字の無彩色)を
     vectorscope 上の位置でクラスタに落とす。
     app とカタログは同じ trace を使う。 */
  const vectorTrace = () => {
    const loci = [
      [34, 46, 7, 'var(--accent)', 16],
      [68, 40, 8, 'var(--warning)', 18],
      [52, 54, 5, 'var(--ink-secondary)', 12],
    ];
    let out = '';
    loci.forEach(([cx, cy, spread, color, count], li) => {
      for (let i = 0; i < count; i++) {
        /* 決定的な擬似乱数。描画のたびに trace が変わらないこと */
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
  global.STRATA_VECTOR_TRACE = vectorTrace;

  global.STRATA_WAVEFORM = waveformSvg;
  global.STRATA_WAVEFORM_MARKUP = waveformMarkup;
})(typeof window !== 'undefined' ? window : globalThis);
