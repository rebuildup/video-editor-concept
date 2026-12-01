# Layer markers catalog 標本 検証(Issue #275)

対象 SHA: branch `275`(base `release-0-1-0` @ `1157147`)

## 変更

- `mockups/system.html` の timeline 標本に `.lmark` を静的配置 — video bar(hero_001)に 2 個、audio bar(ambient_loop)に 1 個。app の `?lmarkers=1` と同じ class・形状規則
- `docs/concept/design-system.md` §4.2 LayerRow に layer marker の規則を明記(keyframe diamond より一段小さい面持ち diamond、comp marker は ruler 上の別系統)

## 検証結果

Playwright DOM 実測(`.tmp/check-catlmark.mts`):

- `.lmark` 3 個が描画(title: hero peak / cut to broll / VO hit)
- pageerror 0

- `bun run check:geometry`: PASS
- `mise run check`: PASS

## 証跡

- `cat-lmark-tl.webp` — catalog timeline 標本の layer marker(1534×248)

## 対象外

- 外部 visual-review、人間の受け入れレビュー
