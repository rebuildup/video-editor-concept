# video-editor-concept

映像制作ソフトウェアのコンセプトデザイン。

対象は長尺自然科学ドキュメンタリー(自然・野生動物・地形・営み)の取材映像をオフライン編集する環境「BENCH」。固有の見た目を作る前に、まず映像編集という仕事の仕様(領域・工程・機能・操作体系)を定義し、その仕様から情報設計とデザインシステムを導出し、到達すべきベースラインを実際に操作できる画面として作る。独自の制作体験と視覚的アイデンティティは、ベースラインの合理性が立ってから加える。

本 project が作るのは**動くソフトウェアではなくコンセプト成果物**である。正本は `docs/concept/` の設計文書と `mockups/` の静的 HTML/CSS 画面モック。

## Structure

| Path | 内容 |
| --- | --- |
| `docs/concept/` | コンセプト正本(領域と機能・設計思想・情報設計・デザインシステム) |
| `docs/research/` | 既存プロ映像ソフトの分析 |
| `docs/adr/` | 決定記録 |
| `mockups/` | 画面モック(静的 HTML/CSS/JS) |
| `.agents/skills/` | project-local Agent Skills(vendored、`skills-lock.json` で pin) |
| `quality/profile.json` | project 固有の quality gate 定義 |

## 進め方

工程は次の順で進む。前の段が未確定のまま次へ進まない。

1. 領域・工程・機能・操作体系を定義する(`docs/concept/product-definition.md`)
2. 既存プロソフトの実際の画面と操作体系からベースラインを確定する(`docs/research/pro-editor-baseline.md`)
3. 機能定義から情報設計と画面構造を導く(`docs/concept/information-architecture.md`)
4. グリッドを中核にデザインシステムを定義し、コンポーネントカタログで検証する(`docs/concept/design-system.md`)
5. デザインシステムに従い、ベースラインのプロトタイプを作る(`mockups/`)
6. ベースラインの合理性を崩さずに、固有の制作体験と視覚的アイデンティティを仕上げる

## Develop

```bash
mise install
bun install
mise run check
```

AI agent との作業規約は `AGENTS.md` が正本。Skill の導入版・固定 revision は `skills-lock.json` を参照。
