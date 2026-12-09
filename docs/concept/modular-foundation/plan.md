# 実施計画

[要求](spec.md) / [受入](acceptance.md) / [#418](https://github.com/rebuildup/video-editor-concept/issues/418)

## Delivery

v0.3.0 の公開は未承認のため release-0-3-0 を継続する。dcd47fc は比較元の候補として保存し、旧候補を最終 freeze と扱わない。最新正式 aude/design-skills を適用し、system-quality、design-refinement、design-discipline、layout-system 等の採用能力に従う。静的モックの技術基盤を維持し、必要がないフレームワーク移行を行わない。

- M01 — 責務・重複・依存 audit / architecture comparison（MF-01〜12）。型・状態・登録・描画・配置・操作の所有者を列挙し、最小の契約と移行後構成を決定。Nade 参照と既存設計の比較を踏まえる。成果物: [audit](audit.md) / [contracts](contracts.md)。
- M02 — Parameter foundation（MF-01〜05）。型付き definition/instance/channel、共通 numeric/editor/row、操作と状態契約を確定し、Transform と effect の代表例で実証。実寸の造形候補・狭幅を比較。
- M03 — Independent features（MF-06/07/09）。effect/layer/tool/command の登録・投影、追加/削除 challenge。特殊 editor 一例。M02 の契約上で進める。
- M04 — Panel/workspace/theme composition（MF-08/10）。panel module の再配置、複数 instance、独立 theme の実寸比較と実画面適用。M01 の境界確定後、M02/M03 と独立可能な部分を並行。
- M05 — Consumers and removal（MF-02/11/12）。Inspector/Timeline/Graph/catalog/全 current workspace を移行、旧重複 renderer/variant override/状態・個別例外の撤去。新契約と design-system/IA/product-definition/interaction-model/ADR/検査を整合。採用しない variant は比較証拠に隔離。
- M06 — Integration and acceptance（MS-01〜05）。全 ticket を依存順統合、FR-01〜12/SC-01〜05/FC-01〜13 の追跡、実画像と負例、追加 challenge、README・release notes を更新。独立レビューと所有者受入を区別。最終 freeze・公開承認は既存境界を維持。

M01→M02→M03、M01→M04、M02/M03/M04→M05→M06。M02/M03/M04 は独立した PR と局所 Proof。M05 の移行と旧経路撤去を後続リリースへ先送りしない。通常 ticket の完了に全体撮影/フル CI を暗黙に要求しない。

## Non-goals and decisions

実エンジン/ABI/外部実行 plugin の設計は行わない。module loader ではなく標準契約による独立性を証明する。theme と topology の最終採用は依然未決であり、選択肢の名前や配色を先に固定しない。実装に必要な局所判断は契約に従い決定し、実際の全体視覚方向を所有者判断に集約する。
