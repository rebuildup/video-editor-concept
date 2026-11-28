# video-editor-concept

映像制作ソフトウェアのコンセプトデザイン。

対象は長尺自然科学ドキュメンタリー(自然・野生動物・地形・営み)のポストプロダクション環境「STRATA」。After Effects に近い**レイヤー・コンポジション・キーフレームを中核とするコンポジティング環境**として設計する。見た目を作る前に、制作という仕事の仕様(領域・工程・機能・操作体系)を定義し、その仕様から情報設計とデザインシステムを導出し、到達すべきベースラインを実際に操作できる画面として作る。

本 project が作るのは**動くソフトウェアではなくコンセプト成果物**である。正本は `docs/concept/` の設計文書と `mockups/` の静的 HTML/CSS 画面モック(再設計中)。

## Structure

| Path | 内容 |
| --- | --- |
| `docs/concept/` | コンセプト正本(vision・製作領域と機能・情報設計) |
| `docs/research/` | 既存コンポジティングツールの baseline 分析 |
| `docs/adr/` | 決定記録 |
| `mockups/` | 画面モック(静的 HTML/CSS/JS)。再設計に伴い現在は空 |
| `.agents/skills/` | project-local Agent Skills(vendored、`skills-lock.json` で pin) |
| `quality/profile.json` | project 固有の quality gate 定義 |

## 進め方

工程は次の順で進む。前の段が未確定のまま次へ進まない。

1. 領域・工程・機能・操作体系を定義する(`docs/concept/product-definition.md`)
2. 既存コンポジティングツールの実際の画面と操作体系からベースラインを確定する(`docs/research/compositing-baseline.md`)
3. 機能定義から情報設計と画面構造を導く(`docs/concept/information-architecture.md`)
4. デザインシステムをゼロから設計し、コンポーネントカタログで検証する(Issue #49・#50)
5. デザインシステムに従い、ベースラインのプロトタイプを作る(Issue #51)

## Develop

```bash
mise install
bun install
mise run check
```

AI agent との作業規約は `AGENTS.md` が正本。Skill の導入版・固定 revision は `skills-lock.json` を参照。
