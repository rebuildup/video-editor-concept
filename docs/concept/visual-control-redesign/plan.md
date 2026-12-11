# 実施計画・タスク

[仕様](spec.md) / [検出・受入](acceptance.md) / [将来構想](future-concepts.md) / [#393](https://github.com/rebuildup/video-editor-concept/issues/393)

## Technical context

静的 HTML/CSS/JS + Bun/Playwright、既存 mockups、tokens、ui.css、geometry-check、ui-slop-review を活用。新しい編集エンジン・フレームワークは不要。現行正本 design-system.md、product-definition.md、information-architecture.md、ADR を読んだ上で、採用後に矛盾する規定を更新する。最新正式 aude/design-skills を着手・再開時に適用し lock と採用能力を確認。既存プロジェクトの release-driven 運用を維持。

## Dependency order

- [ ] T01 (FR-01〜11): v0.2.0 baseline audit。全所有者指摘を原寸 crop / DOM / 情報配置 inventory に対応付ける。独立レビューが旧版を良いとしたことを免除理由にしない。
- [ ] T02 (FR-01,02,04,09): 実寸の theme/control/topology 比較。少なくとも平面/canvas型と dock/window型を含む二つの統合案。色と構造を別々に評価し、最終採用方向は所有者の早期受入を得る。未採用案は比較証拠として隔離。既存案の小変更だけを二案と数えない。
- [ ] T03 (FR-03,04): semantic slots、control family、状態・affordance を catalog と実画面で設計。新規 role/token/primitive と旧規約の差分を確定。
- [ ] T04 (FR-05,06,07,08,10): PROJECT、情報所在、時間表示、layer controls の構造・密度・操作経路を再設計。採用 topology に統合。
- [ ] T05 (FR-01〜10): 採用案を design-system / information-architecture / product-definition / ADR の正本へ反映。旧規定（青選択輪郭、分類 rail、常設操作列、timecode 3箇所、旧配置/固定 slot の過剰制約等）と検査を同時に整合。既存 route/state の意味を保ち全画面・catalog を刷新。
- [ ] T06 (FR-02,03,06,08,11): 既存 geometry-check / ui-slop-review へ必要最小の検出差分と負例を追加。局所 Proof と全画面 coverage ledger を保持。未知 finding の発見を妨げない。検出基盤の開発を Goal にしない。
- [ ] T07 (FR-12): future-concepts の未決 ID を保持し、今回の構造判断による不要な制限を確認。別の機能設計に引継ぐ。
- [ ] T08 (SC-01〜05): ticket 統合、freeze、全画像比較/検査、README・公開画像更新、release notes。所有者が実画像で受入し、release→main の明示承認を得るまで公開不可。

T01→T02、T02→T03/T04（同一契約の範囲で並行）、T03/T04→T05→T08。T06 は変更に追従し、T07 は並行可能。Issue 単位で独立した成果/受入に分け、PR は release-0-3-0 へ依存順統合。採用案決定前に current 全体を不可逆に置換しない。

## Definition of done

全 FR/SC の evidence ledger、変更後画像、検出負例、正本整合、対象範囲の検証。明確なユーザー指摘が残った状態で release を準備済みとしない。人間の細かな geometry 選択承認を増やさず、全体視覚方向の選択と release 受入に集約。最終 freeze の全画面レビューは実装 ticket の暗黙完了条件にしない。

## Foundation extension

[#418](https://github.com/rebuildup/video-editor-concept/issues/418) の [追加計画](../modular-foundation/plan.md) を T08 の最終 freeze 前に完了する。既存 T01〜T08 の候補証跡は比較元として保持し、旧候補を採用済みとしない。最終受入は両要求の成立を確認する。
