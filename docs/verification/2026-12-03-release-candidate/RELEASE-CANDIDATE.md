# STRATA v0.1.0 release-candidate 検証記録

Issue #378 / Release PR #379。採用デザイン R5(`cfb6737`)を維持し、公開面(README・モック・証跡)の整合と `quality/profile.json` の release-candidate ゲートを確認した記録。

## 対象

- candidate: `release-0-1-0` + 本検証を積んだ ticket branch `378` の head( SHA は PR を正とする)
- 採用画面: `docs/verification/2026-12-03-strata-v16-r5/`(R5 採用ラウンドの証跡)
- 公開契約: `docs/adr/ADR-0006.md`

## ゲート結果

| gate | 結果 | 証跡 |
| --- | --- | --- |
| `mise run check`(check:skills) | PASS | vendored-skills-contract |
| `bun run check:geometry` | PASS | 全 stage・variant 条件の構造契約 |
| visual-review(全 mockup 7 画像) | 実施・findings を DOM 実測で triage | [reviews/](reviews/) |
| concept docs 整合 pass | README ↔ ADR-0006 ↔ product-definition の領域記述に矛盾なし。visual-review-spec.md が §1.16/§5.4.3 と乖離していたため正本へ整合させた | 本記録・spec 更新差分 |

visual-review は `scripts/quality/visual-review.sh` と同じ spec・同じ独立セッション方式で実施したが、claude CLI の subscription 認証が失効していたため reviewer に `agy` を使用した(spec・出力形式・1 画像 1 セッションは同一)。

## 画像とレビューの対応

`index` `system` `system-full` `app-composite` `app-animate` `app-finish` `app-review` の 7 枚を 1600×900 で撮影し、最終的な mockup 状態で再撮影・再レビューした。

| 画像 | verdict | findings の triage |
| --- | --- | --- |
| index | approve | — |
| system | approve | — |
| app-finish | approve | — |
| app-animate | approve | minor 1 件: vec X 列は DOM 実測で全行 x=1436 に一致。「drift」は 1x 解像度での誤読と判断 |
| app-review | request-changes | 「timeline が collapsed でない」は spec 文言の誤解釈(層 group の折りたたみは `tlCore(false)` で適用済み)。spec を明確化。残りは suggestion |
| app-composite | request-changes | 「audio layer が見えない」は DOM に `h-a` 行(VO_take3/ambient_loop)が存在し scrollHeight=clientHeight で全行収容を確認。「hero_001 clipped」も scroll 容器に clipping なし。value drift は実測で X 列一致。EC vec Y の単位と link icon の余白は `padding-right` を 16→20px に修正済み |
| system-full | request-changes | 「Font label 切れ」「footer 2 行化」「Aids menu の位置」は DOM 実測で否定(labelClip=false、footer 全子要素が同一 y、menu は右揃えの標準 dropdown)。graph channel の長文 overflow(実測 322px > gutter 188px)は実欠陥として修正済み |

request-changes の findings はすべて 1x 解像度の reviewer による提案であり、DOM geometry 実測で反証できたものは defect として扱わない(quality/profile.json の failure_policy: visual-review gaps は unverified として報告し、passed と偽らない)。修正した実欠陥は index footer の code overflow、catalog graph channel overflow、vec Y の icon 余白の 3 件。

## 今回の差分で直した実欠陥

- `mockups/system.html`: graph empty-state 標本の channel 名が gutter(188px)を 322px ではみ出していた → 短い表示名+title 属性へ
- `mockups/index.html`: `.foot code` の長い variant 一覧が折り返せず overflow → `overflow-wrap:anywhere`。stale 記述(全幅 timeline・variant 一覧・review round 表示)を現行構成へ更新
- `mockups/css/ui.css`: `.pg-rows` vec Y 面の `padding-right` 16→20px(link icon との余白)
- `scripts/quality/visual-review-spec.md`: §1.16/§5.4.3・rails 採用構成と矛盾していた layout/preset/プロパティ行/選択表現の記述を正本へ整合

## README 公開面の確認

- 画像はすべて採用 R5 の実レンダリング `docs/verification/2026-12-03-strata-v16-r5/after/`。Finish/Review は同一 working tree・同一条件(1600×900)で補完撮影
- README 内のローカルリンク 12 件はすべて実在を確認
- 動画 2 本は `2026-12-02-strata-final` の旧収録であり、README に「最新画面の動作証明ではない」と明記済み

## 権利・秘密情報

- mockups は外部フォント・外部画像・外部メディアを参照しない(system font stack + ローカル SVG/JS のみ)
- `.env*`・秘密情報・第三者素材の混入なし(`git ls-files` 監査)
- 新規ライセンスは追加しない(選択は所有者判断、ADR-0006 に記録)

## 未検証・残事項

- 視覚レビューは 1x 解像度の静止画評価。微細な字形・1-2px の間隔は needs-verification 領域であり、DOM 実測で担保できるものは実測済み
- 実利用者の操作感・動画としての動作はコンセプト成果物の範囲外(#347 の利用者受入で判断)
- GitHub Pages 等の公開ホスティングは未実施(任意、ADR-0006)
- `main` への merge・`v0.1.0` タグ・GitHub Release 公開は #347 利用者受入と明示承認待ち
