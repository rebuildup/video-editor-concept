# video-editor-concept

次世代の映像制作ソフトウェアのコンセプトデザイン。

近年の個人開発映像ソフトに多い「汎用 Web アプリ風 UI / AI Slop 的 UI」の打破を目指し、映像制作という行為そのものから UI/UX・情報設計・操作性・造形美を再構成した、新しい映像制作環境のコンセプトを制作する。

本 project が作るのは**動くソフトウェアではなくコンセプト成果物**である。正本は `docs/concept/` の設計文書と `mockups/` の静的 HTML/CSS 画面モック。

## Structure

| Path | 内容 |
| --- | --- |
| `docs/concept/` | コンセプト正本(vision・設計思想・情報設計) |
| `docs/research/` | 既存プロ映像ソフトの分析 |
| `docs/adr/` | 決定記録 |
| `mockups/` | 画面モック(静的 HTML/CSS/JS) |
| `.agents/skills/` | project-local Agent Skills(vendored、`skills-lock.json` で pin) |
| `quality/profile.json` | project 固有の quality gate 定義 |

## Develop

```bash
mise install
bun install
mise run check
```

AI agent との作業規約は `AGENTS.md` が正本。Skill の導入版・固定 revision は `skills-lock.json` を参照。
