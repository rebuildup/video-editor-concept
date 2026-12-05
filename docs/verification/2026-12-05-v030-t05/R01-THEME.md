# R01 theme selection — real-size candidate comparison

v0.3.0 受入契約 R01 / 再レビュー R01a(Issue #399)への対応。採用面
(`?variant=current` ほか ADOPTED_IA 3 variant)が共有する Tier-1
neutral/ink/accent ramp を、削除ではなく実寸比較で再設計した。

**本選択は暫定(provisional)であり、所有者の実画像確認をもって
確定する。** 比較画像と生成コードは Git に commit 済みで、
`.tmp` への依存はない。

## Candidates (same screen, `app.html?variant=current`, 1600x900)

| 案 | 画像 | 面の性格 | ink の性格 |
| --- | --- | --- | --- |
| a-cool | `r01-candidate-a-cool.webp` | 微寒色を精緻化した slate 系。app `#101216` | やや青寄りの灰 `#eef0f4`〜`#5d616a` |
| b-neutral | `r01-candidate-b-neutral.webp` | 完全無彩色(R=G=B)。明度段を独立に設定 app `#111111` | 完全無彩色の灰 `#ededed`〜`#5c5c5c` |
| c-deep | `r01-candidate-c-deep.webp` | 一段深い面 + 明るい ink。app `#0e1013` | 冷寄りの灰 `#f2f4f8`〜`#61666f` |

- 生成 script: `scripts/mockups/r01-theme-candidates.mts`
  (`:root` の Tier-1 primitives を差し替えて同一 fixture を撮影)
- 測定 script: `scripts/mockups/r01-theme-metrics.mts`
  (computed style から WCAG コントラストと面の明度段差を算出)
- 採用値: `mockups/css/tokens.css` Tier-1 primitives

## 判定軸(コントラスト単独では決めない)

- **hue**: 契約は「無彩色主体・機能色限定」。a-cool / c-deep は
  面・ink にわずかな寒色残差(B−R ≒ 3〜5)を持ち、旧 slate 系との
  色相的距離は小さい。b-neutral は R=G=B で残差ゼロだが、
  明度段・ink ramp を slate の単純な脱色ではなく独立に設定しており
  「無彩色の別 ramp」として成立する。
- **gradation**: 3 案とも app→panel→raised→sunken の明度段差は
  ほぼ同じ(0.003/0.005/0.010〜0.011)で、面の階層構造は等価。
  差は絶対レベルにあり、c-deep が最も深い app 面、b-neutral が
  最も明るい panel 面。
- **visual hierarchy**: c-deep は chrome(濃い app)と panel の
  分離が最も明確で、panel head / canvas / ruler の 3 層規則
  (design-system §採用結果)が画像上で最も読みやすい。b-neutral は
  面の分離が弱く、境界が ink の明度差だけに依存する。
- **readability**: 補助文字(ink3)の panel 上コントラストは
  c-deep 5.64 / a-cool 5.32 / b-neutral 4.76。dense な pro UI では
  i2/i3 が行の大半を占めるため、この差は実用上意味を持つ。
  いずれも WCAG AA(4.5)は満たす。

## 採用: c-deep (deep-contrast)— 暫定

- 面: `--p-n0 #07080a` 〜 `--p-n6 #2e333d`。app `#0e1013` / panel
  `#14161b` / raised `#1b1e25` / hover `#242832` / sunken `#0a0b0d` /
  selected `#20242c`
- ink: `--p-i0 #f2f4f8` / `--p-i1 #a8adb8` / `--p-i2 #8a909b` /
  `--p-i3 #61666f`
- accent(機能色はこれ 1 系統に限定): `#86aaff` / press `#7699f5` /
  soft `rgba(134,170,255,.15)` / line `rgba(134,170,255,.45)`
- semantic(ok/warning/danger)と classification 8 色は状態・分類の
  限定機能色として維持。面への色相 wash は行わない

### 残存する懸念(所有者判断へ)

c-deep の面・ink は旧 slate 系と色相差が小さい(B−R ≒ 3〜5)。
階層・可読性では c-deep が優るが、色相の独自性だけを取るなら
b-neutral(完全無彩色)が代替候補になる。採用確定は所有者の
実画像レビュー(`r01-candidate-*.webp` と `current-composite.webp`
の比較)を待つ。

## 証跡

- 候補の実寸画像(Git commit 済み):
  - `r01-candidate-a-cool.webp`
  - `r01-candidate-b-neutral.webp`
  - `r01-candidate-c-deep.webp`
- 採用後の実画面: `current-composite.webp` / `canvas-composite.webp` /
  `dockwin-composite.webp` / `catalog-current.webp`
- 測定値(computed、上表の通り):

| 指標 | current(=c-deep) | a-cool | b-neutral |
| --- | --- | --- | --- |
| ink1/panel | 16.44 | 15.57 | 15.02 |
| ink2/panel | 8.04 | 7.61 | 6.97 |
| ink3/panel | 5.64 | 5.32 | 4.76 |
| ink1/app | 17.30 | 16.43 | 16.13 |
| accent/panel | 7.94 | 7.43 | 7.07 |
| accent/app | 8.35 | 7.84 | 7.59 |
