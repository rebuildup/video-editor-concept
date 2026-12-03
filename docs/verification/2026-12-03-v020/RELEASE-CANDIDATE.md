# STRATA v0.2.0 release-candidate 検証記録

Issue #388(PR #389、`388` → `release-0-2-0` merge commit `e8f6057`)と、公開面更新を扱う Issue #390(PR #391、`390` → `release-0-2-0`)の記録。v0.1.0 の公開面を維持したまま、全画面・全共通部品の Anti-Slop 改善、検出契約の正本化、公開画像の現行化を行った。

## 対象

- candidate: `release-0-2-0` + 本検証を積んだ ticket branch `390` の head
- 採用画面・契約: `docs/concept/design-system.md` §5.8 / §5.8.1、`docs/adr/ADR-0007.md`
- 検証証跡: 本 directory(`before/` `after/` `defect2/` `improved-shots/` `v010-shots/` `geometry-*.txt|json` `defect-*.txt`)

## ゲート結果

| gate | 結果 | 証跡 |
| --- | --- | --- |
| `mise run check`(check:skills) | PASS | vendored-skills-contract(v0.15.3 適用後も一致) |
| `bun run check:geometry` | PASS | 全 16 stage(index/app 4 stage × conditions + catalog)の座標実測 |
| defect injection | FAIL を期待どおり検出 | `defect-injection.txt`(102 violations)、`defect-frames.txt`(201 violations、catalog stage 含む) |
| before/after 座標実測 | 記録済み | `geometry-facts-before.json` / `geometry-facts.json`(head/track/ruler/prop/tab) |
| 独立視覚レビュー | 実施・判定は下記「残存指摘の分類」 | `improved-shots/reviews-slop-r5..r14/`(MiniMax-M3)、`v010-shots/reviews-slop/`(codex) |

## 残存視覚指摘の分類

r5–r14 の独立レビューで挙がった指摘を、欠陥(契約違反・実装ミス)と意図的設計(契約が要求する表現)に分類する。同一画像で approve / request-changes が揺れる reviewer 分散が確認されており、収束しない反復は打ち切った(VERDICT.md 参照)。

### 欠陥として修正済み

| 指摘 | 対応 |
| --- | --- |
| 走査文字の ink 階層が平坦(clip 名・測定値・footer・scope 系が primary と同 weight) | `.bar-label`/`.tl-foot`/graph 測定値/scope 系を secondary へ降格(§5.8.1「走査文字の階層」) |
| label scrim が全面にかかり media を濁す | scrim を video/audio bar に限定、filmstrip 罫線を減衰 |
| index: workspace 名の強調不足・既定面が他と区別不能 | workspace 名を text-sm、`.cur` に accent-soft 面、sidebar 区切りを hairline→余白+小見出し、hero h2 を scale 外 30px/650 へ |
| catalog: specimen の均質さ・孤立 swatch・参照データと実コンポーネントの面混同 | `cols-2`/`plates`(参照を sunken へ)/`h3.span-all` 小見出し/sw6・sw8 固定列/tok-tiers banding 修正 |
| title card: 太陽が reticle 状に浮遊・山並みが機械的等間隔・kicker/byline が tracked-caps で本文と競合 | comp-art.js を field-guide 図版へ再構成(稜線に接地した日輪・霞面+彫り線の奥行き・mono sentence case・accent を縦棒 1 本に集約) |
| timeline: 選択表現が border と inset の二重・layer-bar が一律色付き border | 非選択 border を transparent 化し選択は accent border のみ(§5.8.1「選択の単一手段」) |
| catalog graph channel 名の gutter overflow・index footer code overflow・vec Y icon 余白(v0.1.0 RC で検出) | `system.html` 短い表示名+title、`index.html` `overflow-wrap:anywhere`、`ui.css` padding-right 20px |

### 意図的設計(欠陥ではないと判断)

| 指摘 | 判断根拠 |
| --- | --- |
| program monitor 内 artwork(title card / footage thumb)を「装飾」「無意味な図形」と評価 | artwork は被写体=作品の内容であり UI chrome ではない。sunset・paper・field-guide の 3 案すべてで同種指摘を受けた reviewer 分散。設計意図は §5.8.1「記号の接地」に正本化済み |
| timeline layer bar の色が均一/分類色の多用 | 層分類の機能色は design-system の label 色契約。bar 形状は NLE 標準。選択階層は §5.8.1 で単一手段化済み |
| timeline 行頭のアイコン列反復・canvas 内 selection box | visibility/solo/lock 等の機能 affordance と編集 overlay であり装飾ではない |
| catalog specimen wall の均質さ・effect controls の uniform section | component catalog と標準的 inspector 構造の性質。`h3.span-all`/`plates`/`cols-2` で緩和済み。これ以上の分散は情報設計の変更を要し v0.2.0 scope 外 |
| swatch/token 見本の border・state 色 | token 値の識別に必要な edge。semantic 色と装飾色の混同指摘は一部妥当だが、swatch は値そのものを示すため border は機能的 |
| index/app の hover・focus 状態の未設計(minor) | 静的 mockup の範囲。実装対象外として profile の未検証扱い |

## 公開面の更新

- `docs/media/readme/` 10 枚を現行モックアップから再生成(`scripts/mockups/capture-readme.mts`、1600×900・element 領域切り出し)
- README の全景リンク 3 件を旧 `2026-12-03-strata-v16-r5` 画像から `docs/media/readme/stage-*.png` へ更新
- 掲載画像の出典記述を「採用案 R5」から「v0.2.0 候補の現行モックアップ」へ更新
- aude-skills を v0.15.3(`43d6393`)へ更新し、`skills add` が誤って復活させた未採用 14 skill を lock と `.agents/skills/` から除去(採用 12+project skills の構成は不変)

## リリースノート(v0.2.0)

`docs/verification/2026-12-03-v020/RELEASE-NOTES.md` を GitHub Release 本文の正本とする。

## 未検証・残事項

- 独立視覚レビューは MiniMax-M3(claude billing 失効・codex usage limit のため)による 1x 静止画評価。判定は収束せず approve/request-changes が揺れるため、残存 major は上表の「意図的設計」分類として記録し合格扱いしていない
- 実利用者の操作感はコンセプト成果物の範囲外
- `main` への統合は release-0-2-0 → main の release PR と明示承認待ち(本記録の時点では未実施)
- GitHub Release `v0.2.0` の発行も同承認に従う
