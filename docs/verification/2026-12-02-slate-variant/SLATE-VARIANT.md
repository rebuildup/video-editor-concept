# STRATA slate variant — 採用方向の更新と統合候補の検証

結論: Issue #330 で定義し Issue #331 で実装した **`slate`** を新しい採用方向とし、既定 render を slate に切り替えた。signal が確立した情報設計(DOM・配置・menu 構造・行モデル・URL param)はそのまま継承し、視覚言語を「無彩色の明度階層 + 意味に基づく色 + 成熟した部品造形」へ再構成した。

対象 SHA: `61ea6fb`(PR #334 の merge commit = release-0-1-0 HEAD)。本書と WebP/mp4 はその SHA の working tree で撮影した。

## 条件

- データ: `mockups/app.html` の共有モデル(Main_Comp、4 秒、29.97fps)。variant 間で機能・行モデル・時刻モデルを変えない
- viewport: 1600×900、deviceScaleFactor 1、lossless WebP
- stage: `composite` / `animate` / `finish` / `review`
- 操作状態: Solo は `?solo=Text — Title`、context menu は `?ctx=layer`
- 撮影: `scripts/mockups/capture-design-variants.sh`(signal/slate の 2 variant × 6 状態 = 12 枚を抜粋)と `scripts/mockups/capture.sh`(既定 slate の代表画面 7 枚)

## signal → slate の設計差

| 層 | signal | slate |
| --- | --- | --- |
| surface | 寒色 tint のある panel 系 | 無彩色の明度階層(`#101114`→`#0b0c0e`→`#1f2126`→`#27292e`) |
| line | tint 入り hairline | `rgba(255,255,255,0.08/.16)` の無彩色 hairline 2 段 |
| accent | `#8fd0e8` 系シアン | `#7aa2ff` の低彩度青 1 色。用途を playhead・keyframe・選択・focus・現在時刻に限定 |
| 選択行 | `accent-soft` の全面 tint + accent bar | `--bg-selected`(#23262b)の中立面 + accent bar + 主要文字の weight 強調 |
| Button | panel 面 + hairline | `--bg-control` 面。hover は明度差のみ、`:active` は `scale(0.97)`、focus は inset 2px ring、disabled は `opacity:.55` |
| 浮遊面 | 平面的な popover | `--bg-overlay` + `--radius-md` + `--shadow-popover`、出現は 100ms fade + 2px translateY(reduced-motion 尊重) |
| semantic | 色のみ | 色 + soft 面の 3 要素(例: `--warning` / `--warning-soft`) |

実装は `mockups/css/variants/slate.css`。body は `variant-slate variant-signal` を併記し、signal.css の構造規約(配置・menu・media 行・g-bar・head 幅)を継承した上で slate.css が token と造形を上書きする。DOM 分岐は `SIGNAL_IA` で判定するため、signal の情報設計は variant 間で完全に同一。

## 契約検証(機能・状態モデルの維持)

- `mise run check`(vendored skills contract): PASS
- `bun run check:geometry`: PASS — 全 stage の行モデル・タブ一意性・prop 値位置など構造契約が variant 非依存で成立
- rendered DOM の computed style で token 解決を確認: `--bg-app` `#101114`、`--bg-selected` `#23262b`、`--accent` `#7aa2ff`、`.btn` radius `6px`、popover `box-shadow` 適用
- signal vs slate composite の pixel diff は全画素の 7.6%。同一 DOM の token 再塗装であり layout は一致
- `?variant=signal` で従来案を再現可能(全 variant の再現性を維持)

## 成果物

### signal ↔ slate 同一条件比較

- [signal vs slate composite(横並び)](signal-vs-slate-composite.webp)

| stage | signal | slate |
| --- | --- | --- |
| composite | [signal](signal-composite.webp) | [slate](slate-composite.webp) |
| animate | [signal](signal-animate.webp) | [slate](slate-animate.webp) |
| finish | [signal](signal-finish.webp) | [slate](slate-finish.webp) |
| review | [signal](signal-review.webp) | [slate](slate-review.webp) |

操作状態:

| 状態 | signal | slate |
| --- | --- | --- |
| solo | [signal](signal-composite-solo.webp) | [slate](slate-composite-solo.webp) |
| layer context menu | [signal](signal-composite-ctx-layer.webp) | [slate](slate-composite-ctx-layer.webp) |

### 既定 render(slate)

- [index](index.webp) — mockup 一覧。既定 variant が slate であることを示す
- [system](system.webp) / [system-full](system-full.webp) — component catalog 全体
- [app-composite](app-composite.webp) — 通常の合成状態
- [app-animate](app-animate.webp) — graph editor が timeline を置き換える状態
- [app-finish](app-finish.webp) — scope 帯と render queue
- [app-review](app-review.webp) — Preview / Info と再生用 timeline

### デザインシステム主要セクション

- [Foundations](system-sec-foundations.webp)
- [汎用プリミティブ](system-sec-primitives.webp)
- [複合コンポーネント](system-sec-composite.webp)
- [映像制作固有コンポーネント](system-sec-video-components.webp)
- [ワークスペース](system-sec-workspace.webp)

### 画面収録

- [playback-motion-path.mp4](playback-motion-path.mp4) — `?play=1&vpath=1&vtan=1` の約 12 秒。再生で playhead・timecode・motion path・速度 tangent が連動して動くことを確認できる。

## 未実施の検証

- 外部レビュアーによる視覚レビューは未実施(quota/認証状態を進行条件にしない方針)。構造契約と computed style、pixel diff による同一条件比較で代替した
- `release-0-1-0` → `main` のマージと正式リリースは明示承認待ち
