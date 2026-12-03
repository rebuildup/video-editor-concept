# STRATA

レイヤーベースの映像制作ソフトウェアの UI/UX コンセプト。

モーショングラフィックス、コンポジティング、アニメーションを、コンポジション・レイヤー・キーフレームを中心とする一つの制作環境として設計した。カット編集を主とする NLE ではなく、映像の積層と時間変化を扱う制作ツールを想定している。

![STRATA — Composite ワークスペース](docs/verification/2026-12-03-strata-v16-r5/after/composite-default.png)

## Workspaces

### Animate

キーフレームとグラフエディター。コンポジションを確認しながら、プロパティの時間変化を扱う。

![Animate — Graph Editor](docs/verification/2026-12-03-strata-v16-r5/after/animate-graph.png)

### Finish

色の確認、出力プレビュー、レンダーキューと出力設定。

![Finish — Scopes and Render Queue](docs/verification/2026-12-03-strata-v16-r5/after/app-finish.png)

### Review

作品の確認に集中するプレビュー、マーカー、ワークエリア。

![Review — Preview and Markers](docs/verification/2026-12-03-strata-v16-r5/after/app-review.png)

## Properties & interaction

選択レイヤーの種類に応じた Inspector と、関連するプロパティのグループ化。時間軸上の編集と値の操作を分けながら、キーフレームの状態を共有する設計。

![Effect Controls — Effects 展開](docs/verification/2026-12-03-strata-v16-r5/after/expand-effects.png)

[映像レイヤー](docs/verification/2026-12-03-strata-v16-r5/after/footage.png) · [音声レイヤー](docs/verification/2026-12-03-strata-v16-r5/after/audio.png) · [入力フォーカス](docs/verification/2026-12-03-strata-v16-r5/after/focus-editable.png)

## Design system

色、文字、余白、角丸、操作状態、プロパティ入力、映像制作固有の部品を共有するコンポーネント体系。

![STRATA — Component Catalog](docs/verification/2026-12-03-strata-v16-r5/after/system-cat-props.png)

- [デザインシステム](docs/concept/design-system.md)
- [制作領域と機能定義](docs/concept/product-definition.md)
- [情報設計](docs/concept/information-architecture.md)

## Explore the concept

静的 HTML/CSS/JavaScript のモックアップをローカルで閲覧できる。

```bash
python3 -m http.server 8000 -d mockups
```

ブラウザーで [localhost:8000](http://localhost:8000/) を開くと、ワークスペースやコンポーネントカタログを確認できる。

- [操作デモ](docs/verification/2026-12-02-strata-final/operations.mp4)
- [再生とモーションパス](docs/verification/2026-12-02-strata-final/playback-motion-path.mp4)

掲載画像は採用案 R5 の実レンダリング。動画はそれ以前の操作デモ収録であり、最新画面の動作証明ではない。v0.1.0 の公開範囲とバージョン対応は [ADR-0006](docs/adr/ADR-0006.md) を参照。

本プロジェクトの成果物はコンセプトデザインであり、実用の映像編集アプリケーションではない。映像処理・レンダリングエンジン、制作データへの永続的な編集、長尺タイムラインのズームなどは実装対象外または未実装。

## Repository

| Path | 内容 |
| --- | --- |
| `docs/concept/` | コンセプト・機能定義・情報設計・デザインシステム |
| `docs/research/` | 制作ツールの参照分析 |
| `docs/adr/` | 設計判断 |
| `docs/verification/` | 実画像・比較・操作証跡 |
| `mockups/` | 画面モックアップ・コンポーネントカタログ |

開発環境のセットアップと検証は `mise install`、`bun install`、`mise run check`。作業規約は [AGENTS.md](AGENTS.md) を参照。
