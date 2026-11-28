# Visual review — component catalog(2026-11-30)

Issue #50 / branch `50` の成果物検証。

## 対象

- `mockups/system.html` — design-system.md §6 の全部品カタログ
- `mockups/css/ui.css` — コンポーネント規約の実装
- `mockups/icons.svg` — 16px stroke アイコンスプライト(46 symbols)
- `mockups/index.html` — mockup 索引

## 再現手順

```bash
python3 -m http.server 8471 -d mockups
# または scripts/mockups/capture.sh docs/verification/2026-11-30-system
```

`docs/verification/2026-11-30-system/` に `index.webp` / `system.webp` / `system-full.webp` を保存。

## 検証内容

- token 適用: `getComputedStyle` で `.btn.primary` が `rgb(95,141,255)` / `rgb(23,24,28)`(accent/ink-inverse)、body が `rgb(23,24,28)`(bg-app)を返すことを確認
- アイコン: 外部スプライト `<use href="icons.svg#…">` が 16×16 で解決されることを DOM 計測で確認(118 use 要素)
- レイアウト: `documentElement.scrollWidth <= 1600` で水平オーバーフローなし
- ページ高: 5353px。foundations→プリミティブ→複合→映像固有→ワークスペースの順に全セクションが存在

## 限界

この環境では rendered image の直接目視ができないため、造形・整列・密度の最終評価は computed style / DOM 計測とコードレビューに基づく。WebP は再現可能な証跡として保存している。
