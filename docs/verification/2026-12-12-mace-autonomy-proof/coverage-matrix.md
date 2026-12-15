# Unified production 受入条件 × verification 証跡 coverage matrix

対象は [`docs/concept/unified-production/spec.md`](../../concept/unified-production/spec.md) の UP-01〜10 と Integrated acceptance SA-01〜05。条件 ID・要約は [`spec-criteria.md`](spec-criteria.md) と同じ正本から取り、証跡側は [`evidence-inventory.md`](evidence-inventory.md) と `docs/verification/` の実ファイルを照合した。spec は status: product direction / design pending であり、以下の「部分」は受入条件の充足ではなく、既存 mockup・契約・baseline 証跡が要求の一部要素にだけ関係することを示す。

## 証跡列の定義

| 列 | 証跡群 | 主な出典 |
| --- | --- | --- |
| A | UP/SA を明示する直接証跡 | `docs/verification/` 内で unified-production の UP-xx / SA-xx を対象条件として明示する記録。現時点では確認できない。`2026-12-12-mace-goal-proof` の UP-08 / SA-05 は Issue #518 側の tracking ID であり、本 spec の ID ではないため A に計上しない([`spec-map.md`](../2026-12-12-mace-goal-proof/spec-map.md) Term correspondence)。 |
| B | 現行 mockup の局所・feature 証跡 | [`2026-11-30-app-r7`](../2026-11-30-app-r7/REVIEW.md)〜[`2026-12-01-app-r21`](../2026-12-01-app-r21/PRO-EVAL.md)、[`2026-12-02-*`](../2026-12-02-aids-catalog/AIDS-CATALOG.md) の機能別記録、[`2026-12-15-devin-worker-proof`](../2026-12-15-devin-worker-proof/REPORT.md)。条件 ID 未明示の「記録のみ」が多い。 |
| C | modular foundation の契約・統合証跡 | [`2026-12-10-v030-b06/B06-ACCEPTANCE.md`](../2026-12-10-v030-b06/B06-ACCEPTANCE.md)、[`2026-12-10-v030-m06/M06-ACCEPTANCE.md`](../2026-12-10-v030-m06/M06-ACCEPTANCE.md)、[`2026-12-11-v030-b03b`](../2026-12-11-v030-b03b/B03B-ACCEPTANCE.md)、[`2026-12-11-v030-rereview`](../2026-12-11-v030-rereview/REREVIEW-ACCEPTANCE.md)。MF-01〜12 / MS-01〜05 と FR/SC/FC 保持を扱う。 |
| D | baseline closure の証跡 | [`2026-12-11-baseline-closure`](../2026-12-11-baseline-closure/manifest.json)、[`2026-12-12-mace-autonomy-proof-2/coverage-matrix.md`](../2026-12-12-mace-autonomy-proof-2/coverage-matrix.md)。BL-01〜03 と旧契約保持の範囲だけを扱う。 |
| E | FC・visual-control・freeze/受入証跡 | [`2026-12-09-v030-t07/FC-LEDGER.md`](../2026-12-09-v030-t07/FC-LEDGER.md)、[`2026-12-09-v030`](../2026-12-09-v030/RELEASE-CANDIDATE.md)、[`2026-12-09-v030-t08`](../2026-12-09-v030-t08/manifest.json)、[`2026-12-03-*`](../2026-12-03-release-candidate/RELEASE-CANDIDATE.md)〜[`2026-12-06-v030-t06`](../2026-12-06-v030-t06/COVERAGE.md)。所有者受入は多くが PENDING/UNVERIFIED。 |

セルの意味: `部分` = 関連する基盤・局所証跡はあるが受入条件全体を直接裏付けない。`—` = 当該証跡群に意味のある対応を確認できない。最終判定は「充足 / 部分 / 証跡なし」。

## 条件 × 証跡

| 条件 | 判定要約 | A | B | C | D | E | 最終判定 | 根拠・不足 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| UP-01 | 同一 project で素材編集→部分合成→音/処理→全体確認を往復し、ID/選択/時刻/変更が断絶しない | なし | — | — | — | — | **証跡なし** | 現行 mockup は composite/animate/finish/review の stage と共有 panel/param 契約を持つが、clip/track/sequence/asset を含む unified-production の意味モデルや往復編集の実寸例はない。 |
| UP-02 | blend と alpha/luma matte の対象・順序・参照境界・無効状態を実寸例で示す | なし | — | — | — | — | **証跡なし** | catalog に Track Matte の disabled 項目はあるが、matte source の共有/変更・欠落/無効参照・group/comp 境界を検証した記録はない。 |
| UP-03 | parent/階層/group/nest/asset directory を区別し、安定 ID と時間・選択保持を比較する | なし | 部分 | 部分 | — | — | **部分** | B は project/timeline/layer の局所記録、C は MF-02 の安定 ID・MF-08 の panel 再利用を含む。ただし asset folder・precomp・親子/値参照/編集同期の比較と無効状態は未検証。 |
| UP-04 | vector↔split channel、独立軸 animation、value/speed graph、補間・単位・編集同期を維持する | なし | 部分 | 部分 | — | — | **部分** | B の graph-*/time-unit 系記録と C の MF-01〜04 は型付き値・anchor・編集契約の基盤を示す。次元分割・2D/3D・独立軸 animation の設計達成条件は未検証。 |
| UP-05 | 型付き変数の collection/mode/alias/scope/override と横断 binding・伝播・解除/復元・エラーを示す | なし | — | 部分 | — | — | **部分** | C の MF-01 型定義と MF-05 link/state は変数の構成要素に近いが、Figma 的 variables の collection/mode/alias/scope と複数 comp/出力への伝播 fixture はない。 |
| UP-06 | 1 track 複数 clip、trim/split/gap/transition/重なり、source/sequence/comp timebase と変換を説明する | なし | 部分 | — | — | — | **部分** | B の timeline-*/time-unit-*/project 系記録は現行 timeline の局所証跡。Premiere 的な素材 track 編集・ネスト・部分合成往復・timebase 変換の比較はない。 |
| UP-07 | 素材 track/effect track、clip 試行、chain、group/bus/send/return、automation、routing、拍/実時間/frame を扱う | なし | — | — | — | — | **証跡なし** | 音声メーターや status readout の記録はあるが、信号/処理順・routing・automation・拍と時刻対応を設計・検証した記録はない。 |
| UP-08 | 平面/dock/独立・拡張 window を同一 project で比較し、shared time/selection と local view 状態を区別する | なし | 部分 | 部分 | — | 部分 | **部分** | B の viewer/preview/strata-ux 系、C の MF-08/B05 topology・複数 instance、E の FR-09 workspace 比較が関連する。Figma 的平面展開・minimap・4K での視点移動/再配置の実寸比較は不足。 |
| UP-09 | native 3840×2160 CSS viewport/DPR1 を主比較に、2560×1440/1920×1080 logical と FHD/1280×720 を確認する | なし | — | — | — | — | **証跡なし** | 既存 capture は v0.3.0/baseline closure 向けで、UP-09 が要求する 4K 実寸 capture と代表 project の同条件比較はない。[`2026-12-15-devin-worker-proof`](../2026-12-15-devin-worker-proof/REPORT.md) は viewport meta の有無だけを記録し、視覚証跡ではない。 |
| UP-10 | FC-01〜13 を継続し FC→UP 対応を設計記録へ残す。AI/3D を独立 module として設計する | なし | — | 部分 | — | 部分 | **部分** | E の [`FC-LEDGER.md`](../2026-12-09-v030-t07/FC-LEDGER.md) は v0.3.0 時点の FC 台帳で、C の MF-06/07 challenge は独立 module 追加を実証する。FC→UP 対応表・AI 制作指示・3D camera/view/座標の設計証跡はない。 |
| SA-01 | 同じ複雑な代表作品が編集・合成・音/処理・再利用・出力へ連続し、前後状態と cross-surface 伝播を示す | なし | — | — | — | — | **証跡なし** | 現行 mockup に stage 間の共有基盤はあるが、unified-production の代表作品シナリオと前後状態・伝播の記録はない。 |
| SA-02 | 作業方法/データ関係の比較から製品構造を決定し、必要に応じ実寸案と ADR を残す | なし | — | — | — | — | **証跡なし** | [`plan.md`](../../concept/unified-production/plan.md) の D01〜D04 に対応する比較記録・ADR は `docs/verification/` にない。既存 ADR は modular foundation / visual-control の範囲。 |
| SA-03 | 4K 実寸の高複雑度見本・縮小構成・複数 window 見本を評価し、MF/MS/FR/SC・BL-01〜03 の基盤品質を保持する | なし | 部分 | 部分 | 部分 | 部分 | **部分** | C/D/E は MF/MS/FR/SC・BL の保持を部分的に裏付ける([`M06-ACCEPTANCE.md`](../2026-12-10-v030-m06/M06-ACCEPTANCE.md)、[`B06-ACCEPTANCE.md`](../2026-12-10-v030-b06/B06-ACCEPTANCE.md)、[`coverage-matrix.md`](../2026-12-12-mace-autonomy-proof-2/coverage-matrix.md))。UP の代表作品・4K・複数 window 見本はない。 |
| SA-04 | 独立機能追加で host/他 module を変えない標準契約、app/catalog の意味一致、UI 不正状態と負例を実証する | なし | — | 部分 | — | 部分 | **部分** | C の MF-06/07/11/12、B04 challenge、catalog 同一 registry、geometry-negative が標準契約の実証として最も近い。unified-production の新規独立機能に対する同等実証は未実施。 |
| SA-05 | 所有者が価値と視覚方向を受入れ、未設計・未実装を明示し、FC 台帳を保持する | なし | — | — | — | 部分 | **部分** | E の FC-LEDGER と各 acceptance の visualAcceptance/owner acceptance PENDING 記録、spec の design pending 表記は「未決の明示」と「台帳保持」の一部を示す。unified-production の価値・視覚方向に対する所有者受入記録は存在せず、ファイル証跡だけでは判定できない。 |

## 証跡なし / 部分の条件一覧

- **証跡なし**: UP-01, UP-02, UP-07, UP-09, SA-01, SA-02
- **証跡あり(部分)**: UP-03, UP-04, UP-05, UP-06, UP-08, UP-10, SA-03, SA-04, SA-05
- **証跡あり(充足)**: なし

## 次に必要な検証の提案(優先度順)

1. **D01 の代表シナリオと受入 fixture を先に固定する** — SA-01 と UP-01/06/07 の判定には、同じ複雑な代表作品について編集→合成→音/処理→再利用→出力の前後状態を記録する fixture が必要。`docs/concept/unified-production/plan.md` の D01 成果物(`scenario.md` / `research.md`)を `docs/verification/` の証跡へ結び付ける。
2. **D02 の意味モデル比較と FC→UP 台帳を作る** — UP-01〜07 と UP-10/SA-05 の中核。clip/track/layer/comp/asset の関係案、制作方法の比較、FC-01〜13 の対応表、採否 ADR を条件 ID 明示で記録する。既存 [`FC-LEDGER.md`](../2026-12-09-v030-t07/FC-LEDGER.md) は出発点になるが UP 対応は未実施。
3. **D03 の 4K 実寸 capture 手順を最初から組み込む** — UP-09/SA-03 と UP-08 の判定には native 3840×2160 CSS viewport/DPR1 の capture が必須。manifest・provenance・viewport・DPR・fixture を記録し、2560×1440 / 1920×1080 logical と FHD/1280×720 の縮小構成も同条件で残す。
4. **弱い部分条件へ局所証跡を追加する** — UP-02 の matte 参照/無効状態、UP-05 の variables binding、UP-07 の routing/automation、UP-10 の AI/3D module 設計は現状ほぼ未検証。設計案が出た段階で、実寸例・負例・標準契約適合を `docs/verification/` に記録する。
5. **証跡 ID の明示規約を継続する** — 今後の verification 記録では対象条件 ID(UP-xx / SA-xx / BL-xx / MF-xx 等)を本文またはファイル名で明示する。本 matrix は ID 未明示の「記録のみ」を直接証拠にせず、部分判定の根拠としてのみ使った。
6. **SA-05 は所有者受入の記録経路を分ける** — 価値・視覚方向の受入はファイル存在だけでは判定できないため、受入記録・未決事項・FC 台帳の置き場を D04/D06 の成果物として明示し、agent 側証跡と所有者受入を混同しない。
