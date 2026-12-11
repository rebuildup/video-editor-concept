# AGENTS.md — video-editor-concept

次世代の映像制作ソフトウェアの**コンセプトデザイン**を制作する project。実際に動く編集ソフトではなく、UI/UX・情報設計・操作性・造形美を高い水準で統合したコンセプト成果物を作る。

## 正本 (canonical sources)

- released state: `main`
- active release line: `release-0-3-1`(baseline closure の統合先)
- durable work: GitHub Issues / Pull Requests
- v0.3.0 の要求正本: [Visual & Control Redesign](docs/concept/visual-control-redesign/spec.md)。採用案が確定するまで、旧規定との矛盾は本要求を優先し、採用時に正本と検査を整合する。
- 基盤の要求正本: [Modular foundation](docs/concept/modular-foundation/spec.md)。#418 の標準契約・独立機能・旧経路撤去を満たすまで v0.3.0 の最終候補を確定しない。
- 次の要求: [Baseline closure](docs/concept/baseline-closure/spec.md) (#454) と [Unified production](docs/concept/unified-production/spec.md) (#451)。前者は残存欠陥の是正、後者は独立した価値設計。後者を patch の実装範囲に含めない。
- secret: この project は secret を使わない。`.env*` は commit しない

## Bootstrap / validation

```bash
mise install        # toolchain (bun) を導入
bun install         # 依存解決 (現在 dependency なし)
mise run check      # fast local quality gate (worker / integration 共通 entry point)
```

fresh clone / CI で vendored Skill を `skills-lock.json` から復元する場合:

```bash
bunx skills experimental_install --frozen-lockfile
```

## 作業の開始

1. GitHub Issue を起点にする(durable work の正本)
2. branch 名は Issue 番号のみ(`<issue-number>`)
3. 最初の meaningful commit を直ちに remote へ publish し、PR を作成する(active なら Draft、readiness を満たせば Ready)
4. ticket PR は `release-0-3-1` を target とし、merge commit のみで landing する

詳細は `.agents/skills/github-delivery/SKILL.md` と `quality/profile.json` を読む。

## Skill 能力表

| 能力 | Skill | 使う場面 |
| --- | --- | --- |
| routing | root contract (本 file) | 毎回ここから必要な Skill へ辿る |
| 実装判断の優先順位 | `.agents/skills/engineering-decisions/SKILL.md` | 設計・tool 選定など自律判断の境界を確認する時 |
| 実装前の設計整理 | `.agents/skills/design-refinement/SKILL.md` | 非自明な feature / product design を実装計画へ渡す前 |
| 発想の探索 | `.agents/skills/idea-discovery/SKILL.md` | 既存ソフトの延長ではない新しい原理を求められた時 |
| 上流の視覚設計基盤 | `.agents/skills/design-discipline/SKILL.md` | **2D 視覚成果物・UI を新規設計または大きく再構成する前に必ず読む** |
| 視覚方向・brief | `.agents/skills/design-intent/SKILL.md` | 視覚方向が未確定、または `DESIGN-BRIEF.md` を維持する時 |
| 構図監査 | `.agents/skills/composition-review/SKILL.md` | 完成した画面・ページ全体の構図を原則と照らして監査する時 |
| AI Slop 評価 | `.agents/skills/ui-slop-review/SKILL.md` | rendered 画像を独立評価して造形の失敗を抽出・正本化・改善する時。契約適合を完了根拠にしない |
| motion 設計 | `.agents/skills/motion-system/SKILL.md` | animation / motion graphics を設計・実装・改善する時 |
| Web 標準 | `.agents/skills/modern-web-guidance/SKILL.md` | HTML/CSS/DOM/client-side JS の mockup を書く・直す時 |
| 品質 gate | `.agents/skills/quality-gate/SKILL.md` | 検証 level・gate・CI を設計・実行・更新する時 |
| resource 効率 | `.agents/skills/resource-efficiency/SKILL.md` | ディスク・時間・再検証などの浪費を、品質を保ったまま削る判断をする時 |
| 全体品質 | `.agents/skills/system-quality/SKILL.md` | 新規実装・追加・要求変更で全体整合を扱う時 |
| 命名・構造 | `.agents/skills/code-naming/SKILL.md` | コード・file・識別子の新規作成・変更時 |
| delivery | `.agents/skills/github-delivery/SKILL.md` | Issue / branch / PR / release の運用時 |
| 復旧 | `.agents/skills/agent-recovery/SKILL.md` | 中断からの再開、checkpoint、外部 side effect の扱い |
| prose | `.agents/skills/writing-discipline/SKILL.md` | README / ADR / Issue / PR / commit 等の文章を書く時 |
| 日本語 prose | `.agents/skills/natural-japanese/SKILL.md` | 日本語の reader-facing 文章を書く・推敲する時 |
| 対話規律 | `.agents/skills/interaction-discipline/SKILL.md` | user とのやりとり、質問の絞り方、blocker の見せ方 |
| onboarding | `.agents/skills/onboarding/SKILL.md` | 会話履歴なしで始められる docs を整備・更新する時 |
| skill 選定 | `.agents/skills/skill-selection/SKILL.md` | Skill の追加・更新・採否を判断する時 |

外部 pack の router は入れない。能力ごとの担当は上表が正本。

## House rules

- 言語: source code(識別子・comment・log を含む)と commit message は英語。internal documentation・Issue・PR・review discussion は日本語
- commit message: `<work-prefix>: <extremely concise title>`(英語)
- package manager は Bun。`bunx skills` を優先する
- text search は `rg` / `rg --files`
- 新しい script を `.py` で追加しない。TypeScript (`.mts`) か shell を使う
- project 固有の rule はこの repository に残す(global 設定や私的 memory に置かない)
- vendored Skill(`.agents/skills/`)は直接編集しない。変更は配布元へ PR を出す。`skills-lock.json` の `computedHash` と一致し続けることを `mise run check` で検証する

## 成果物の形

- `docs/concept/` — コンセプト正本(vision・設計思想・情報設計)
- `docs/research/` — 既存プロ映像ソフトの分析
- `docs/adr/` — 長期的な決定記録
- `mockups/` — 静的 HTML/CSS/JS の画面モック(実装ではなくコンセプトの視覚的証拠)
- `DESIGN-BRIEF.md` — `design-intent` が必要と判断した場合のみ project root に置く

mockup の視覚確認は `python3 -m http.server <port> -d mockups` 等で serve し、browser で render して screenshot を取る。rendered artifact 自体を `composition-review` の原則と照らして確認し、未検証を検証済みと報告しない。
