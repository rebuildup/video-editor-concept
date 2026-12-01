# 検証: tool palette の選択 tool (`?tool=`)

- Issue: #309
- 対象 SHA: (PR merge 後に release-0-1-0 HEAD)
- 実施日: 2026-12-02

## 変更

tool palette の 10 button が Hand active 固定で選択 tool を切り替えられなかったため、
`?tool=` で active tool を指定・click で更新できるようにした。

- `?tool=select|hand|zoom|rot|camera|anchor|mask|pen|type|shape`(既定 hand、不正値は hand)
- button は `TOOL_ALL`/`TOOL_ICON`/`TOOL_NAME` の配列から生成し、pro tool の palette 順を維持
- statusbar aid に `Tool <name>`(hand 以外)を追加

## 検証

Playwright DOM 実測(`.tmp/check-tool.mts`):

- 既定: hand active・10 button・aid なし
- `?tool=mask`: mask active・aid `Tool Mask`。`?tool=bogus` は hand にフォールバック
- click: `?tool=pen` へ nav → pen active。hand click で param を除去
- pageerror: 0

`bun scripts/quality/geometry-check.mts`: PASS
`mise run check`: PASS

## 証跡

- `tool-pen.webp` — `?tool=pen` の tool palette(Pen active)
