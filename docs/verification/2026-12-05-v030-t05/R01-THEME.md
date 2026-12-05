# R01 theme selection — real-size candidate comparison

v0.3.0 受入契約 R01(Issue #399)への対応。採用面(`?variant=current` ほか
ADOPTED_IA 3 variant)が共有する Tier-1 neutral/ink/accent ramp を、
削除ではなく実寸比較で再設計した。

## Candidates (same screen, `app.html?variant=current`, 1600x900)

| 案 | 特徴 | 測定( computed ) |
| --- | --- | --- |
| a-cool | 現行の微寒色を精緻化。app `#101216` 系 | ink3/panel 5.32, ink2/panel 7.61, accent/panel 7.43 |
| b-neutral | 完全無彩色(R=G=B)。app `#111111` 系 | ink3/panel 4.76, ink2/panel 6.97, accent/panel 7.07 |
| c-deep | 一段深い面 + 明るい ink。app `#0e1013` 系 | ink3/panel 5.64, ink2/panel 8.04, ink1/app 17.30, accent/panel 7.94 |

現行 ramp は ink3/panel 4.99・ink2/panel 7.27。b-neutral は無彩色として
最も純粋だが、補助文字の可読段階が全案で最低になり、dense な pro UI の
「読ませる補助情報」(i2/i3)で不利。a-cool は現行の微調整に留まり
「新しい ramp」という要求に対して差分が弱い。c-deep は面を一段沈めて
ink を持ち上げ、選択面(`--p-n-sel #20242c`)と hover/pressed の段差を
保ったまま、補助文字コントラストを最大にする。

## 採用: c-deep (deep-contrast)

- 面: `--p-n0 #07080a` 〜 `--p-n6 #2e333d`。app `#0e1013` / panel `#14161b` /
  raised `#1b1e25` / hover `#242832` / sunken `#0a0b0d` / selected `#20242c`
- ink: `--p-i0 #f2f4f8` / `--p-i1 #a8adb8` / `--p-i2 #8a909b` / `--p-i3 #61666f`
- accent(機能色はこれ 1 系統に限定): `#86aaff` / press `#7699f5` /
  soft `rgba(134,170,255,.15)` / line `rgba(134,170,255,.45)`
- semantic(ok/warning/danger)と classification 8 色は状態・分類の
  限定機能色として維持。面への色相 wash は行わない

## 証跡

- 候補の実寸画像: `.tmp/r01-candidates-{a-cool,b-neutral,c-deep}.png`
  (検証 dir には採用後の `current-composite.webp` 等を収録)
- 測定スクリプト: `.tmp/r01-theme-metrics.mts`(WCAG コントラストと
  面の明度段差を computed style から算出)
- 採用値: `mockups/css/tokens.css` Tier-1 primitives
