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
    const tc = o.timecode || '0:00:01:20';
    return `
<svg viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%;display:block">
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
    <text x="126" y="662" fill="#f6f7f9" font-size="216" font-weight="800" letter-spacing="-9">NOTES</text>
    <!-- アクセントのピリオド。字面の ' . ' ではなく、光の輪として
         他の要素と同じ baseline 線上に置く(浮いた青四角に見えない)。 -->
    <rect x="742" y="612" width="26" height="26" fill="#5f8dff"/>
    <text x="134" y="712" fill="#aab3c2" font-size="30" letter-spacing="4.2">EPISODE 04 — TIDELINE</text>
  </g>

  <!-- ロワーサード -->
  <g font-family="Inter, -apple-system, sans-serif">
    <rect x="134" y="856" width="6" height="86" fill="#5f8dff"/>
    <text x="166" y="900" fill="#f2f4f8" font-size="42" font-weight="650">Dr. Amara Reyes</text>
    <text x="166" y="936" fill="#98a2b3" font-size="26" letter-spacing="2.2">MARINE BIOLOGIST · PACIFIC COAST</text>
  </g>

  <!-- コーナー slate -->
  <g font-family="'IBM Plex Mono', ui-monospace, monospace" fill="#8b95a6">
    <text x="1786" y="150" text-anchor="end" font-size="26" letter-spacing="2">EP.04</text>
    <rect x="1512" y="168" width="274" height="1" fill="#ffffff" opacity="0.22"/>
    <text x="1786" y="206" text-anchor="end" font-size="24" letter-spacing="1.6">${tc}</text>
    <rect x="1600" y="966" width="186" height="1" fill="#ffffff" opacity="0.22"/>
    <text x="1786" y="1002" text-anchor="end" font-size="24" letter-spacing="1.6">1920×1080 · 29.97</text>
  </g>

  <rect width="1920" height="1080" fill="url(#vig-${uid})"/>
  <rect width="1920" height="1080" filter="url(#grain-${uid})" opacity="0.55"/>
</svg>`;
  };
  global.STRATA_COMP_ART = compArt;

  /* 音声波形: peak(外側)と rms(内側)の 2 段で描く。
     全棒が同じ高さの帯ではなく、ピークと谷が読める形にする。 */
  const WAVEFORM = (() => {
    const n = 96;
    const peaks = [], rms = [];
    for (let i = 0; i < n; i++) {
      const p = i / n;
      const env = Math.sin(p * Math.PI) * 0.72 + 0.28;
      const wob = 0.62 + 0.38 * Math.sin(p * 27.3) * Math.sin(p * 8.1 + 1.7);
      const peak = Math.max(0.08, Math.min(1, env * wob));
      peaks.push(peak);
      rms.push(peak * (0.42 + 0.2 * Math.abs(Math.sin(p * 41.7))));
    }
    return { peaks, rms };
  })();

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
