# STRATA 最終受入候補 — Issue #332 の視覚 proof 一式

結論: 採用方向 current(コンポーネント体系 + §1.15 の rails 構成)の最終統合候補について、Issue #332 の受入条件に対応する証跡をこのディレクトリと既存の検証ディレクトリへ集約した。機能 freeze を維持し、新 variant の追加・局所 polish は行っていない。

対象 SHA: `release-0-1-0` の merge commit `050c9264`(PR #364)。長尺・高密度評価と MP4 内容検証は同一 working tree に証跡を追加した commit を正とする。撮影条件は viewport 1600×900・deviceScaleFactor 1、`playwright`(Chrome channel)で PNG/WebM 撮影、`cwebp -lossless` で WebP 化、`ffmpeg`(libx264)で mp4 化。

## 受入条件との対応

### 1. 設計原則の文書化と適用判断

- `docs/research/modern-desktop-tool-references.md` — Codex・T3Code 等の実画面/実装から抽出した設計原則(#330 の成果)
- `docs/concept/design-system.md` §1.13–§1.15 — 受入契約・採用方向・実画面の造形/UX 条件。round 4 の採用結果も §1.15 に記録済み

### 2. デザインシステムの全体・セクション別 WebP

- [system.webp](system.webp)(viewport)/ [system-full.webp](system-full.webp)(全ページ)
- セクション別: [foundations](system-sec-foundations.webp)/ [primitives](system-sec-primitives.webp)/ [components](system-sec-components.webp)/ [video-components](system-sec-video-components.webp)/ [workspace](system-sec-workspace.webp)
- いずれも最終候補の `system.html` から撮影。catalog は app と同じ ui-kit builder を共有し、current 系 variant でのみ app と同じ装飾(colhead・solo・graph channel)を注入する

### 3. signal と新案の同一条件比較 WebP

- [signal-vs-current-composite.webp](signal-vs-current-composite.webp)(上=signal、下=current、同一 URL 条件の `?stage=composite`)
- 補助: 過去ラウンドの保存画像比較は `docs/verification/2026-12-02-strata-ux/slate-vs-current-*.webp`(旧 current `482abc0` 対 slate)と `docs/verification/2026-12-02-slate-variant/signal-vs-slate-composite.webp` を参照。旧実装を新 DOM で再描画した画像は比較に使っていない

### 4. 最終候補の主要画面と代表操作状態

- 主要 4 画面: [composite](composite.webp)/ [animate](animate.webp)/ [finish](finish.webp)/ [review](review.webp)
- 代表操作状態: [solo](composite-solo.webp)/ [timeline 展開](composite-open.webp)/ [layer context menu](composite-ctx.webp)
- catalog 全体: [system](system.webp)/ [system-full](system-full.webp)

### 5. 画面収録

- [playback-motion-path.mp4](playback-motion-path.mp4)(約 13.5 秒)— `?play=1&vpath=1&vtan=1`。再生で playhead・timecode・comp art・motion path・速度 tangent が連動する
- [operations.mp4](operations.mp4)(約 15.8 秒)— 代表操作の連続: composite で timeline head の solo 切替(Text — Title)→ 行内 solo 操作で解除 → review で marker seek(既定 playhead から BEAT `t=1.9` へ)→ animate で graph channel 切替(Scale → Position Y)。mockup は状態を URL param に畳むため各操作でページが再読込されるが、実画面の状態遷移として記録した。内容は 2026-12-03 にコマ照合で検証済み(後述)

### 6. 契約検証

対象 working tree で実行。

- `mise run check`(vendored skills contract): **PASS**
- `bun run check:geometry`: **PASS** — composite/review 13 head/13 track、propValueX 一致、animate graph facts、finish rulerMajors 0
- catalog の variant 別整合を DOM で確認: `?variant=current` は colhead 2・graph channel 4・solo ボタン・Timing 表記、`?variant=baseline`/`signal` は current 専用要素を出さない(app の variant 規約と一致)

## 追記検証(2026-12-03)— MP4 内容確認と長尺・高密度の時間軸評価

Round 4 独立レビューと最終候補フォローアップレビュー(Issue #347 コメント、対象 `050c9264`)が指摘した未評価項目に対する結果。結論として、収録動画 2 本の内容は意図した操作・状態遷移と一致することを確認した。長尺 comp では時間軸の判読性が尺に比例して失われるが、これは rails 構成ではなく mockup が時間軸 zoom を実装していないことに起因し、既存の表示操作では回復しない。機能 freeze の境界上、新しい zoom 操作は追加せず、制約として記録する。

### 収録動画の内容検証

方法: `ffmpeg` で全編デコード(h264、1600×900、25fps、エラーなし)、コマ間差分で状態遷移位置を検出し、各区間の代表コマを同一 viewport で撮影した参照画面と全画素差分で照合した。時刻系は再生ヘッドの x 座標( track 領域 x=561–1299、738px )と timecode の OCR 読み取りを独立に行い、相互照合した。

- **operations.mp4**: 遷移は 6 回検出され、各区間は composite 通常 → `solo=Text — Title`(head solo)→ composite 通常(行内 solo で解除)→ review 既定(`t=1.68`)→ review `t=1.9`(BEAT marker seek)→ animate `prop=scale` → animate `prop=positiony`(Position Y channel)に一致した。参照画面との平均絶対差は一致状態で 1.2–1.5、非一致状態で 8 以上と明確に分離する。なお当初の説明にあった「別 layer の行内 solo 切替」は、実際の収録では solo 解除であり、正本の記述を本書で修正した
- **playback-motion-path.mp4**: 再生ヘッドが実時間で進行し、comp 終端で先頭へループすることを x 座標列で確認した(約 4 秒周期の繰り返し)。timecode の OCR 値と再生ヘッド位置から逆算した時刻は、サンプル 4 点で 0.05 秒以内に一致した。viewer 領域の画素差分が連続しており comp art の再評価も確認できる。末尾約 1 秒は最終コマで静止しており、収録停止時のページスロットルによる凍結と判断した(内容の不備ではない)
- 操作に伴うページ再読込は mockup の URL param 設計による制約であり、実画面の状態遷移としては成立している

### 長尺・高密度状態の時間軸評価

fixture は 4 秒 comp 固定で、mockup には時間軸の zoom 操作が存在しない。評価は出荷物と同じ描画経路(`tlBuildRows`/`tlHeadCell`/`tlTrackCell`/`tlRulerTicks` と同一 CSS)へ、時間を伸ばした合成 fixture を注入して行った。keyframe 密度は comp 時間あたり固定(Position 1 個/秒・Scale 2 個/秒)とし、尺が伸びるほど px 間隔が詰まる実際の密度関係を再現した。実装済みの操作(`?tlopen` 展開・`?tnav` navigator・時間単位切替・ops 列 toggle)は DOM 上で有効だが、時間軸の分解能を上げる操作は存在しない。

| 状態 | px/秒 | ruler major label 衝突 | keyframe 最小間隔(1 個/秒) | 判定 |
| --- | --- | --- | --- | --- |
| 4 秒 fixture(現行) | 184.5 | 0/4 | — | 問題なし |
| 15 秒・高密度・全展開 | 49.2 | 15/15 全面衝突 | 49.1px | 時間目盛が判読不能 |
| 30 秒・高密度・全展開 | 24.6 | 30/30 全面衝突 | 24.6px | 時間目盛が判読不能、kf は判読可 |
| 60 秒・高密度・折畳 | 12.3 | 60/60 全面衝突 | 12.3px | kf diamond が密集 |
| 120 秒・高密度・折畳 | 6.2 | 120/120 全面衝突 | 6.1px | kf diamond が重畳 |
| 120 秒・通常密度・折畳 | 6.2 | 120/120 全面衝突 | 約 110px(最小) | bar・kf は判読可、時間目盛のみ破綻 |

- ruler の major label は 1 秒ごとの timecode(実測幅 64px)で、738px の track では comp 尺約 11.5 秒(738÷64)を超えると隣接 label の衝突が避けられない。実測では 8 秒で末尾 label が 1 箇所、15 秒で全面衝突(15/15)となる。keyframe の判読限界は密度依存で、1 個/秒なら約 60 秒(12px)が実用上の境界、120 秒では 8px の diamond が重なる
- head 列(操作セル 16×16・layer 名・ops 群)は時間密度の影響を受けず、`?tlops`/`?tlxfer`/`?tliod` の toggle も有効。判読性が失われるのは track 領域の時間方向のみ
- 全 group 展開の複数レイヤー状態では行高 853px が表示域 286px を超え、scroll が必須になる。scroll-fade で端の半見え行は scroll 状態として読める設計であり、折畳との切替で対処可能
- Graph Editor は plot 818px・keyframe handle 11px で、Fit All / Fit Selection / Auto-Zoom の既存操作が横軸・縦軸の拡縮として機能する([eval-graph-fitall](eval-graph-fitall.webp)/ [eval-graph-fitsel](eval-graph-fitsel.webp))。高密度時も Fit Selection が局所拡縮を提供する

評価画像: [30 秒](eval-timeline-30s.webp)/ [30 秒・高密度・展開](eval-timeline-30s-dense-open.webp)/ [120 秒・折畳](eval-timeline-long-120s.webp)/ [120 秒・全展開](eval-timeline-long-120s-open.webp)/ [120 秒・高密度・折畳](eval-timeline-long-120s-dense.webp)/ [120 秒・高密度・展開](eval-timeline-long-120s-dense-open.webp)/ [graph 既定](eval-graph-default.webp)

結論: fixture の comp 尺(3–6 秒)では 738px の track で 123–246px/秒が確保され、bar・label・keyframe は判読可能。約 11.5 秒を超える comp では時間目盛が衝突し、60 秒超の高密度 keyframe では diamond も判読限界に達する。これは rails が track を 738px に絞ったことの副作用ではなく、mockup が時間軸 zoom を持たず目盛密度も comp 尺に適応しないことによる。実 NLE の zoom に相当する操作を本 proof の範囲で新設することは機能拡張にあたるため行わず、「長尺 comp の時間軸判読性は mockup の未実装操作に依存する」という制約として受入判断に委ねる。

## 残存事項(明記)

- 静的レビューで指摘された視覚品質の論点(Project 補助情報の見切れ、16px 操作セルの密集、黒い入力矩形の反復、複合部品カタログ右半分の空白・effect-header 標本内の空白)は、共有 builder の整合とは別の受入判断事項として利用者に委ねる。根拠のない variant 追加・全面再設計は行っていない
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
- vendored skill のうち design-skills(現行 v0.7.1、最新 v0.9.0)・writing-skills(現行 release-0-5-1、最新 release-0-6-0)・modern-web-guidance(現行 v1.0.2、最新 v1.0.3)に更新がある。aude-skills は最新 v0.15.0 を適用済み。skill 更新は本 proof の範囲外とし、別途 skill-selection の判断に委ねる
