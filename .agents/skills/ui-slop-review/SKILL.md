---
name: ui-slop-review
description: Rendered UI 画像を独立評価して AI Slop(造形の失敗パターン)を抽出し、design-system へ正本化して実装を改善する時に使用する。契約適合(geometry-check)の合格をもって視覚品質の完了としない。
---

# ui-slop-review

契約検査(`geometry-check`)が「構造の正しさ」を見るのに対し、この Skill は
**rendered 画像としての造形品質**を扱う。完了根拠は契約適合ではなく、
公開版との実画像比較と独立レビューの verdict である。

## 手順

1. **対象画像を揃える**。`scripts/mockups/capture.sh <dir>` で全ページ
   (index / app 4 stage / system / system-full)を 1600x900・DSF1 の WebP で撮る。
   比較対象がある場合は同じ手順で別 revision(tag / worktree)の画像も撮り、
   同名で並べる
2. **独立レビューを実行する**。`scripts/quality/ai-slop-spec.md` を判定基準に、
   実装を見ない reviewer(別 CLI セッション等)へ画像を渡す。
   出力は `{verdict, slop_findings[], suggestions[]}` の JSON とし、
   `reviews-slop/<name>.json` に保存する。reviewer が使えない場合は
   `unverified` と記録し、合格扱いしない
3. **finding を正本化する**。抽出したパターンを個別の思いつきで終わらせず、
   `docs/concept/design-system.md` §5.8.1 の規則として書き下す。
   spec と正本が乖離したら spec を更新する
4. **構造から直す**。CSS の数値いじりではなく、面・構図・階層の構造を変える。
   生成メディア(thumb / scope / filmstrip)は識別子として機能する構図にする
5. **再撮影して比較する**。before/after を同じ viewport・同じ命名で保存し、
   `geometry-check` も再実行する。判定文書(VERDICT.md 等)に証拠を残す

## 判定の境界

- `slop_findings` は rendered 画像で確認できるものだけ。DOM 実測で裏を取れる
  指摘は測定し、推測は `suggestions` に落とす
- severity: blocker=使用を阻害 / major=品質を明確に損なう / minor=改善余地
- 契約違反はこの Skill の対象外。`geometry-check` の領分
- 「もっと綺麗に」ではなく、spec の pattern 名で分類できる具体的問題だけを扱う
