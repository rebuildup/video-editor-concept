# Time unit cycler 検証(Issue #283)

対象 SHA: branch `283`(base `release-0-1-0` @ `25acf78`)

## 変更

- toolbar の `Frames` / `Count` / `Feet` 3 button を `Unit` 1 button に統合
- click で timecode → frames → count → feet → timecode を cycle
- label は非既定 unit を表示(`Frames`/`Count`/`Feet`)、既定 timecode では `Unit`
- `?unit=` param・ruler/graph readout・status aid(`Frames`/`Frame Count`/`Feet+Frames`)は従来どおり

## 背景

toggle button が 16+ に増え、1440px viewport で toolbar の横 overflow が発生し stage seg が見えなくなっていた(実測 scrollWidth 1518 > clientWidth)。3 button → 1 で約 110px を削減。

## 検証結果

Playwright DOM 実測:

- cycle 遷移: `'' → ?unit=frames → ?unit=count → ?unit=feet → ''` を 1600px/1440px 両 viewport で確認
- label/aid/ruler: `frames`→`Frames`/`Frames` aid/`0f30f…`、`count`→`Frame Count`、`feet`→`Feet+Frames`、既定→`Unit`/aid なし
- overflow: 1440px で `scrollWidth === clientWidth`(解消)
- pageerror 0
- `bun run check:geometry`: PASS / `mise run check`: PASS

## 証跡

- `app-unit-frames.webp` — `?unit=frames` 状態(toolbar `Frames` 表示)

## 対象外

- 残り toggle button の menu 統合、catalog 標本、外部 visual-review、人間の受け入れレビュー
