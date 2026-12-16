# 制作環境としての独立評価条件(#464)

[spec](spec.md) の SA-05 と [workspace-editing.md](workspace-editing.md) の編集面設計を前提に、UP-R1〜R3 反映後の `mockups/unified-production.html` を「実際の制作環境として成立しているか」で評価するための正本。契約試験・probe の PASS は前提証拠であり、制作環境の品質保証には代用しない。

## 対象と証拠の単位

- 対象: PR #463 / commit `4220f7f` の `mockups/unified-production.html`
- 基準 viewport: 3840×2160(DPR1)を主、1920×1080 を縮小構成として確認
- 4K 証跡の解釈: 3840×2160 capture は 3840 CSS px viewport での実レイアウトであり、type/制御寸法は FHD の約 2.1〜2.4 倍になる。#518 S2 の判定に従い、4K の価値は「同じ UI の拡大・可読性向上」ではなく、**追加の可視・識別・操作可能な制作対象・時間範囲・複雑な関係・比較能力**として評価する。scene 固有の 4K 追加容量(keyframe list・余白を使った同時表示など)は個別に確認し、拡大だけをもって 4K 対応の成功としない。面積・操作コストの定量判定は [records/space-efficiency.md](records/space-efficiency.md) を正本とする
- scene: `edit` / `mix` / `vars` を個別画面ではなく、同一 project・同一 store・同一 shared clock の連続した制作行為として評価する
- 証拠: 操作手順、操作前後の状態、rendered artifact、独立評価の原文、比較対象との対応を残す

## 評価する制作シナリオ

代表 project は [scenario.md](scenario.md) の NOVA Launch Film を使う。mockup が実装する範囲で、次の操作列を実際に行い、各段階の画面と状態を記録する。

1. **素材編集から nest 精密編集、親出力確認への往復**: sequence 上の clip/layer を選択し、nest trim、curve mode、ruler seek、play を行い、program/comp/inspector/timeline の対象・時刻・選択が対応することを確認する。
2. **信号・処理・automation と映像時間の連携**: routing node から device を選び、device param、automation key、fader、共有時計を編集し、操作対象と結果が同じ時間軸・同じ channel/device に対応することを確認する。
3. **変数変更と複数成果物比較**: Brand collection の値・mode を変更し、Master と cutdown 出力、instance override の範囲が同じ fixture から一貫して変わることを確認する。
4. **制作方法を横断する状態連続性**: edit→mix→vars→edit と `history.back()` を実操作し、trim・curve mode・device 選択・変数編集・共有時刻が保持されることを確認する。素の `?scene=` reload は状態を持たない負例として区別する。

## 判定軸

各 finding は次の軸で分類し、単なる情報量や空間充填を改善とみなさない。

- **視覚階層**: 最初に読むべき対象、現在の編集対象、操作結果が視覚的に区別できるか
- **空間配分**: 作品確認、時間編集、値編集、信号編集のそれぞれに、操作に足る面積と可読性があるか
- **操作対象と結果の対応**: click/drag/input の対象、表示が変わる面、共有状態への伝播が因果として追えるか
- **状態の連続性**: scene・view・対象・時刻・局所状態の保持/独立が、制作の中断と再開として自然か
- **意味モデルと操作体系の整合性**: clip/track/layer/comp/instance/variable/device/automation の区別が、表示と操作で矛盾しないか
- **実在する制作環境との比較**: After Effects / Premiere Pro / Ableton Live / Figma variables 等の同等操作・画面構成と比べ、具体的に優れる点・劣る点・根拠を示す

## 独立評価の要件

- rendered artifact を実装者と分離した評価主体が確認する。Claude CLI の認証状態を理由に省略せず、利用可能な別経路を使う
- 評価主体には画像と評価基準だけを渡し、実装意図や作業履歴を見せない cold review とする
- DOM 計測や click probe の結果は操作・状態の証拠として使うが、視覚品質の合格根拠にはしない
- 評価原文は要約せず保存し、採用した finding には画像上の証拠または再現可能な操作を対応付ける

## finding の記録

各問題は次を満たす形で記録する。

- 再現条件: scene、viewport、fixture 状態、操作列
- 観測結果: 画面上で何が起きるか
- 影響: どの制作行為が阻害・遅延・誤認されるか
- 判定: blocker / major / minor / note
- 修正要否: この評価で必須修正とするか、SA-05 判断材料として残すか、記録のみか
- 修正が必要なら Issue 化し、SA-05 受入との関係を明記する

## 非対象

- 意味モデルの最終確定
- SA-05 の最終受入
- main / release への統合
- 実編集 engine、OS window manager、実メディア codec の実装
- 情報追加や空間充填そのものを価値とみなす評価

## 成果物の置き場

評価証跡は `docs/verification/` 配下に置き、操作記録・manifest・rendered artifact・独立評価原文・finding 一覧を同じ directory で参照できるようにする。初回評価は `2026-12-12-unified-production-eval/`、Issue 別の再評価は `2026-12-12-unified-production-<issue>/` のように分ける。評価の結論は本書へ追記せず、検証記録と Issue / PR の判断材料として分離する。

証跡の生成・同期契約は次で固定する。`envEval.mts` が生成するのは `baseline/`・`interact/`・`manifest.json` のみで、`reviews/`・`evaluation-report.md`・復元来歴は生成物ではない。別 bundle へ写す場合は `bun scripts/mockups/unified/publishEnvEval.mts <srcDir> <dstDir>` を使い、生成 3 種だけを置き換える。`rsync --delete` など directory 全体の同期で review JSON や報告を消してはならない。復元した証跡は `reconstructed: true` 等の来歴を維持する。

## 是正と再評価(#473)

本評価で major と判定された項目は #466〜#472 として Issue 化し、[environment-remediation.md](records/environment-remediation.md) で契約層別の整理・依存順・受入条件を固定した。是正統合後は本書の手順で新規の独立評価を実施し、証跡は新しい `docs/verification/` directory へ保存する。
