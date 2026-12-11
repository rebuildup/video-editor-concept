# STRATA

レイヤーベースの映像制作ソフトウェアの UI/UX コンセプト。

モーショングラフィックス、コンポジティング、アニメーションを、コンポジション・レイヤー・キーフレームを中心とする一つの制作環境として設計した。カット編集を主とする NLE ではなく、映像の積層と時間変化を扱う制作ツールを想定している。

**これはコンセプトデザインの公開物であり、動作する編集ソフトウェアではない。** 画面はすべて静的モックアップで、映像処理・レンダリング・制作データの永続編集は対象外。実際に画面を操作して見るには、リポジトリを clone してモックアップをローカルで開く(手順は末尾)。

![STRATA — Composite ワークスペース全景](docs/media/hero-composite.png)

## 同じ選択、同じ時間。作業に応じて面が変わる

STRATA の画面は一つのコンポジションと選択状態を共有し、作業領域が目的ごとに切り替わる。下の4点は同じ作品・同じ再生位置から切り取った部分拡大で、対象の選択と時間はすべての面で共有される。キーフレームの編集状態は Timeline・Graph・Inspector の間で同じものを指し、Scopes はその共有状態を色で確認するための面である。全景と実際の画面遷移はモックアップで確認できる。

### Timeline — 時間軸の編集

レイヤーバー、キーフレーム、オーディオ波形を同じ時間軸上で扱う。

![Timeline 領域の部分拡大](docs/media/detail-timeline.png)

全景: [Composite ワークスペース](docs/media/hero-composite.png) / モックアップ `mockups/app.html?stage=composite`

### Graph — 値の時間変化

選択したプロパティのカーブを、タイムラインとは別の面で編集する。

![Graph 領域の部分拡大](docs/media/detail-graph.png)

全景: [Animate ワークスペース](docs/media/stage-animate.png) / モックアップ `mockups/app.html?stage=animate`

### Scopes — 色の確認

仕上げの段階では波形モニターがタイムラインを置き換え、出力に向けた確認に集中する。

![Scopes 領域の部分拡大](docs/media/detail-scopes.png)

全景: [Finish ワークスペース](docs/media/stage-finish.png) / モックアップ `mockups/app.html?stage=finish`

### Inspector — プロパティの確認と編集

選択レイヤーの種類に応じて構成が変わり、値の入力とキーフレームの有無を同じ面で扱う。

![Inspector の Transform 領域](docs/media/detail-inspector.png)

## ワークスペース

一つの作品を、目的に応じた四つの面で開く。

| ワークスペース | 役割 |
| --- | --- |
| Composite | レイヤーとプレビューを中心とする既定の制作面(上の全景) |
| Animate | タイムラインとグラフエディターで時間変化を編集する |
| Finish | スコープとレンダーキューで確認と出力設定を行う |
| Review | マーカーとワークエリアを使って作品の確認に集中する |

全景: [Review ワークスペース](docs/media/stage-review.png)

## Design system

色、文字、余白、操作状態、プロパティ入力、映像制作固有の部品を共有するコンポーネント体系。カタログでは状態比較やトークン階層を個別の見本として確認できる。

![コンポーネントカタログ — viewer の状態比較](docs/media/catalogViewerStates.png)

![コンポーネントカタログ — デザイントークン階層](docs/media/catalog-tokens.png)

- [デザインシステム](docs/concept/design-system.md)
- [制作領域と機能定義](docs/concept/product-definition.md)
- [情報設計](docs/concept/information-architecture.md)
- [v0.3.0 Visual & Control Redesign 要求正本](docs/concept/visual-control-redesign/spec.md)
- [Modular foundation 要求正本](docs/concept/modular-foundation/spec.md)

## Explore the concept

静的 HTML/CSS/JavaScript のモックアップをローカルで閲覧できる。入口ページから各ワークスペースとコンポーネントカタログ、設計ドキュメントへ辿れるよう、リポジトリのルートでサーバーを立てる。

```bash
python3 -m http.server 8000
```

ブラウザーで [localhost:8000/mockups/](http://localhost:8000/mockups/) を開く。`mockups/` だけを serve する場合は `python3 -m http.server 8000 -d mockups` で `localhost:8000/` を開けばよいが、その場合は入口ページの Documents リンクが解決しない。

- [操作デモ](docs/verification/2026-12-02-strata-final/operations.mp4)
- [再生とモーションパス](docs/verification/2026-12-02-strata-final/playback-motion-path.mp4)

掲載画像は v0.3.0 候補の現行モックアップ(採用面 `variant=current`)を同一条件(1600×900)で撮影した実レンダリングと、そこからの部分切り出し。動画はそれ以前の操作デモ収録であり、最新画面の動作証明ではない。バージョン対応は [ADR-0008](docs/adr/ADR-0008.md)・[ADR-0009](docs/adr/ADR-0009.md) と [v0.3.0 release-candidate 記録](docs/verification/2026-12-09-v030/RELEASE-CANDIDATE.md)、[リリースノート](docs/verification/2026-12-09-v030/RELEASE-NOTES.md) を参照。

## Repository

| Path | 内容 |
| --- | --- |
| `docs/concept/` | コンセプト・機能定義・情報設計・デザインシステム |
| `docs/research/` | 制作ツールの参照分析 |
| `docs/adr/` | 設計判断 |
| `docs/verification/` | 実画像・比較・操作証跡 |
| `mockups/` | 画面モックアップ・コンポーネントカタログ |

開発環境のセットアップと検証は `mise install`、`bun install`、`mise run check`。作業規約は [AGENTS.md](AGENTS.md) を参照。
