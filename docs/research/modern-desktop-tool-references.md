# 現代的デスクトップツールの設計言語 — Codex / T3Code 参照分析

STRATA の視覚言語を再成熟させるための参照調査。対象は After Effects 型の制作モデルを持つ STRATA に対し、Codex app と T3Code という「現代的なデスクトップツール」の UX・視覚言語である。配色の抽出ではなく、面の構成・操作部品・情報階層・ペイン・メニュー・状態表現・コンテキストに応じた操作・モーションを分析し、映像制作環境へ再解釈する。

## 0. 証跡と信頼性

| 対象 | 一次資料 | 確認方法 |
| --- | --- | --- |
| T3Code | `pingdotgg/t3code` commit `63f7006a050d6d6a4f127397403b0604bc65f5f1`(2026-12-01) | リポジトリを shallow clone し `apps/web/src` の theme 定義・component 実装を直接読んだ。`packages/shared/src/themePalettes.ts`・`apps/web/src/index.css`・`apps/web/src/components/ui/*`・`docs/internals/10_web-ui.md` |
| Codex app | OpenAI 公式発表ページと公開スクリーンショット | `https://openai.com/index/introducing-the-codex-app/` 掲載の公式デモ画像、および第三者による実画面キャプチャ 2 点を取得し、Pillow で領域別に画素を計測した。アプリ本体は closed source のためトークン値の一次確認はできない |
| After Effects | `pro-tool-ui-baseline.md`(既存正本) | 制作モデル(層・コンポジション・プロパティ・時間軸・直接操作)の参照として既存調査を使う。今回は視覚言語の参照対象にしない |

Codex の画素計測は JPEG/PNG の縮小サンプリングであり、実機の computed style ではない。数値は「その画面で支配的だった面色」の近似として扱い、STRATA の token 値へ直接転記しない。

## 1. T3Code の分析

### 1.1 構造

T3Code は「エージェント作業の command center」。web/desktop/mobile の 3 surface を持ち、web UI は React + Tailwind v4 + 自前 primitive(`apps/web/src/components/ui/`)で構成される。`docs/internals/10_web-ui.md` が「control の見た目は primitive が所有し、呼び出し側は variant/size を選ぶだけ」という規律を明示しており、STRATA の「部品が状態規約を所有する」方針と同型である。

画面は **sidebar(プロジェクト/スレッドの一覧)・中央 canvas(作業面)・コンテキストに応じた詳細**の 3 層。sidebar row は `hover / active(押下) / selected(選択中)` を**別々の surface token** として持つ(`sidebarRowHover` / `sidebarRowActive` / `sidebarRowSelected`)。選択表現は accent 色の帯ではなく「一段明るい無彩色の面 + font-medium」で、色は状態の意味だけに残す。

### 1.2 色の体系

`THEME_COLOR_ROLES` は 60 超の role を持ち、STRATA の 4 分類(surface/line/ink/accent)よりはるかに細かい。STRATA に効く分類:

- **面の役割分離**: `canvas`(アプリ底)・`chrome`/`toolbar`(ツールバー帯)・`surface`/`surfaceRaised`/`surfaceOverlay`(浮遊面)・`sidebar` 系・`input`(入力面)・`codeBackground` が独立 role。面は「明度を場当たり的に上げる」のではなく role ごとに 1 値を持つ
- **コントロール固有の面**: `toolbarControl` / `toolbarControlHover` / `toolbarControlForeground` のように、操作部品が自分の面と hover 面を持つ。STRATA の `--bg-raised`/`--bg-hover` 1 系統より一段整理されている
- **意味色は 3 連**: `error` / `errorForeground` / `errorSurface`、`warning*`、`update*`。状態色は「文字色・面色・その中の前景色」の組で供給され、バッジや帯が token だけで成立する
- **focus は accent と別 role**: `focus` token が独立している(値が同じでも契約として分離)
- **既定 dark palette(t3-code)**: canvas `#0a0a0a` / surface `#111111` / border `#191919` / input `#1e1e1e` / accent `#346bf1` / text `#f5f5f5` / muted `#818181`。**彩度をほぼゼロにした無彩色の面**で、境界は「面より一段明るい無彩色」(白 alpha ではなく実色)として設計されている

### 1.3 部品の造形(Button / Menu / Sidebar row)

`components/ui/button.tsx`・`menu.tsx`・`sidebar.tsx` の実装から:

- **radius**: `--control-radius: 0.5rem`(8px)を control の基準にし、size ごとに `rounded-md`/`rounded-sm` へ一段ずつ下げる。`--radius-md = --radius - 2px` のような入れ子半径の規則を持つ
- **押下 feedback**: `:active` で `scale-[0.97]` + inset shadow を反転(上端 highlight `white/16%` → `black/8%`)。影ではなく**面の内側の光**で深さを作る
- **focus**: `focus-visible:ring-2 ring-inset ring-ring ring-offset-1`。accent 色の細い輪郭ではなく 2px のリング
- **disabled**: `opacity-64` の一律減光 + `pointer-events-none`
- **primary button**: `bg-primary` + `border-primary` + `shadow-xs`(色付きの小さな影)+ 上端 inset highlight。hover は `bg-primary/90` と**色は変えず明度だけ**下げる
- **menu(浮遊面)**: `dropdown-glass` — `rounded-lg` + `backdrop-blur` 系の glass + `shadow-[0_16px_40px_-18px_rgb(0_0_0/55%)]`(dark は `/80%`)。角丸は control より一段大きく、影は「接地していない」ことを示す深く柔らかいもの
- **menu item**: `min-h-7〜8`、`rounded-sm`、highlight は `bg-accent`(**アクセント色ではなく muted surface**)。checked 項目の checkbox は pill 型の滑る thumb で、ON/OFF が形の遷移で読める
- **menu の区切り**: `mx-2 my-1 h-px bg-border` — 全幅ではなく両端を削った細い線
- **shortcut 表記**: `ms-auto font-medium text-secondary-label text-xs tracking-widest` — 値ではなく「キーの並び」として letterspacing を効かせる
- **scrollbar**: `--app-scrollbar-width: 6px` の細い thumb

### 1.4 T3Code からの示唆

- 面の差は「無彩色の明度差 + hairline の境界」で作り、**色味を面に載せない**。STRATA の signal/precision が持つ青みがかった line(`rgba(178,220,255,…)`)と ink(`#dce8f5`)は、この基準では「色で面を染めている」に相当する
- 状態の第一表現は面の明度差であり、accent は「いま対象」を示す記号として温存する。T3Code でさえ menu highlight は muted surface で、accent 色は selection の意味に限られる
- 「押せる」「いま効いている」「選ばれている」を見た目の**物性**(角丸・内側ハイライト・押下 scale・面の 3 段階)で分ける。色だけに頼らない

## 2. Codex app の分析

### 2.1 観測した画面

Codex app は closed source でトークンを直接読めないため、公開画面 2 点を画素計測した。

- 公式デモ画像(OpenAI 発表記事掲載): https://icey000.github.io/assets/observatory/codex-workspace.jpeg(1200×673、著者が公式デモを再配布したもの)
- 第三者の実機キャプチャ: https://icey000.github.io/assets/observatory/research/unite-codex-plan.png(1195×626、Unite.AI 記事の著者撮影)

### 2.2 画素計測の結果

| 領域 | 支配色(近似) | 解釈 |
| --- | --- | --- |
| 公式デモ: sidebar 帯 | 青系 `#5a72c6`〜`#6672cc` が支配的 | この領域には大きな面のアート/グラデーションが写っており、UI 面色の代表値ではない |
| 公式デモ: main canvas | `#fcfcfc` が支配的、`#e4eafc`/`#e4f0fc` の淡い青灰が散在 | canvas はほぼ白。淡い青灰は選択面や hover 面と解釈できる |
| 公式デモ: topbar | `#fcfcfc` + `#c0ccd8` 系の淡い境界色 | 上端の帯は canvas と同色か一段だけ違う |
| 第三者キャプチャ: sidebar | `#f0f0f0` / `#f6f6f6` | sidebar は canvas(`#fcfcfc`)より一段暗い無彩色 |
| 第三者キャプチャ: main | `#fcfcfc` / `#f0f0f0` | 本文面はほぼ白、hairline の灰境界 |

両画面とも **light theme**。共通して読めるのは:

- canvas・sidebar・面の階層がすべて**無彩色の明度差**(白 → 薄灰)で構成される
- 境界は彩度のない hairline
- accent は単一の青系(`#4a56c0`〜`#5a68c8` 帯)に限定され、面には使わない

### 2.3 構造の観察(HCI observatory の図版解説に基づく)

出典: https://icey000.github.io/blog/hci-observatory/codex/(2026-10-03 取得、図版番号付きの実画面解説)

- **左 sidebar** が projects と recent threads を分けて保持する。戻ってきたユーザーが文脈を再構成せずに済む「作業の家」
- **中央 canvas** が選択中プロジェクトの作業面で、composer が視覚的な主役
- **上部 toolbar** が Open / Commit / 変更数のような「成果物側の操作」を会話の外に置く
- **実行場所の選択**(Local / Worktree / Cloud)は composer の下に「visually quiet な text」として置かれる — 重要だが、毎回の主役ではない選択は文字の静けさで扱う
- composer は大きな角丸を持つ「浮いた面」として canvas から分離される

### 2.4 Codex からの示唆

- 現代的ツールの美しさは「**無彩色の面の階層 + 1 色の意味的 accent + 余白と角丸の一貫性**」から来る。装飾的な色面・グラデーション・バッジを使わない
- 「文脈に応じた操作」は 2 段階ある: 常時見える操作(主役)と、quiet な text / menu に畳まれる操作(従属)。STRATA の signal が確立した「表示切替は対象 panel の menu へ畳む」判断と同じ原理であり、これを視覚言語でも「従属操作は一段静かな造形にする」として一貫させられる
- 角丸は control より浮遊面(composer・menu)で一段大きい。「面が浮いているか」は角丸と影の 2 要素で読む

## 3. STRATA への適用判断

### 3.1 保全するもの

signal(§1.11)が確立した**情報設計・機能体系・状態モデル・操作体系**は有効なベースラインとして変更しない。

- toolbar の分解(undo/redo・tool palette・stage seg)と、表示切替を各 panel の menu へ畳む配置
- Project パネルのメディア行、timeline head の属性整理、IODS の footer readout 化
- graph editor の `g-bar` 操作帯
- 全 URL param・行モデル(head 列/track 列の 1:1)・geometry-check が保証する構造契約
- AE 型の制作モデル: 層・コンポジション・プロパティ・時間軸・直接操作

### 3.2 再定義するもの

signal/precision が引き継いだ「計測器」としての視覚基調 — 青みがかった面・線・文字、2〜4px の硬い角丸、影をほぼ使わない造形 — を、現代的デスクトップツールの言語へ置き換える。

| 領域 | signal/precision の状態 | slate での再定義 |
| --- | --- | --- |
| surface | 青黒の寒色階調(`bg-app #0a0c0f` → `bg-overlay #151b22`) | 無彩色に近い明度階調。面は色を持たず、境界は「面より一段明るい無彩色」 |
| line | `rgba(178,220,255,…)` の寒色 hairline | 無彩色の hairline(白 alpha または一段明るい実色)。強弱 2 段は維持 |
| ink | `#dce8f5` / `#8fa3b8` / `#66788d` の青み文字 | 無彩色の ink。primary は純白に近く、secondary/tertiary は明度差で階層化 |
| accent | `#5fd0ff` のシアン | 彩度を抑えた青系 1 色。選択・現在時刻・keyframe・playhead の意味は不変 |
| semantic | `#58d68d` / `#f0b95a` / `#ff7a70` | 無彩色面の上で読めるよう彩度を保ちつつ、状態色には対応する soft 面(`*-soft`)を用意する |
| label | 低彩度 8 色 | 維持(素材分類色は意味を持つ色であり、面の色味とは別系統) |
| radius | 2 / 4 / 6px | control 6px・浮遊面 8〜10px。panel と行は 0 のまま(密度の規律) |
| elevation | shadow は menu/dialog のみ・弱い | 浮遊面(menu/popover/dialog/tooltip/readout)に一貫した深い柔らかい影。panel 間・行内には影を使わない |
| motion | hover/色の即時変化 + twirl の rotate | color/border の 120ms ease を標準化し、押下に微小な scale feedback、浮遊面の出現に短い fade/translate を許す |
| control 造形 | bg-raised + hairline、focus は accent 1px outline | 角丸を一段上げ、hover は面の明度差、focus は 2px リング、disabled は透明度で統一。primary は accent 面 + 上端 inset highlight |

### 3.3 採用方向の名

新しい採用方向を **`slate`** とする。geology の層(strata)に対応する「粘板岩」の名で、無彩色に近い面と抑制された色使いを指す。`?variant=slate` で再現し、既定 render は slate とする。signal 以下の variant は比較・履歴のため残す。

### 3.4 各原則の STRATA での実装対応

| 参照原則 | STRATA での実装 |
| --- | --- |
| 面は role ごとの 1 値(T3Code) | `tokens.css` の surface/line/ink/accent/semantic を slate 値へ。`--bg-control`・`--bg-control-hover` を追加し、操作部品の面を panel 面から分離する |
| 意味色は fg/surface/foreground の組(T3Code) | `--ok`/`--warning`/`--danger` に対応する `*-soft` 面 token を追加し、status 表現・menu の checked・warning 表示が token だけで成立するようにする |
| 選択は無彩色の面 + font-weight(T3Code sidebar) | 既存の `accent-soft` 面 + 左端 accent bar は「選択対象」の意味を持つため維持するが、面色を accent の淡色ではなく中立の一段明るい面に寄せ、accent は左端 bar・border・文字に限定するかを実装時に検証する |
| accent は意味の記号に温存(T3Code/Codex) | playhead・keyframe・選択・focus だけに accent を使う。menu highlight・hover・panel 面には accent を使わない(T3Code の `bg-accent`=muted surface と同じ役割分担) |
| 浮遊面は角丸+深い影+一段明るい面(Codex/T3Code) | menu/popover/dialog/tooltip/graph readout/viewer の情報 chip を `--radius-md` 系 + `shadow-popover` に統一。panel・tab・行の角丸は増やさない |
| 押下・hover・focus・disabled の物性(T3Code button) | `.btn`/`.icon-btn`/`.input` に 120ms の色遷移、`:active` の微小 scale、`focus-visible` の 2px リング、disabled の opacity を実装する |
| quiet な従属操作(Codex) | signal の menu 集約を維持し、menu 内の項目は shortcut を `tracking` 付き mono で右端に揃える現行構造を保つ。新規の常時表示 control は増やさない |
| スクロールバーは細い(T3Code) | panel の scrollbar を 6〜8px の細い thumb に統一(現行 `.tl-rows` は 8px) |

### 3.5 適用しないもの

- チャット UI・AI 機能・スレッド型の情報構造は要求されていないため導入しない
- Codex/T3Code の light theme 配色をそのまま転記しない。STRATA は長時間点灯する pro の制作環境であり dark を維持する。参照するのは**明度階層・彩度抑制・部品の物性**であり、明暗の向きではない
- After Effects との機能パリティ拡大は行わない。機能スコープの freeze を維持する

## 4. 検証への接続

- 幾何契約(行高・列・タブ一意性・playhead 一致)は variant 間で不変であり、`bun run check:geometry` で検証する
- 視覚の比較は `docs/verification/` に signal と slate の同一条件 WebP を残す(Issue #332)
