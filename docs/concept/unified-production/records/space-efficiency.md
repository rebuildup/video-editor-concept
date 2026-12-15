# 制作空間の定量評価と無駄領域の排除(#518)

[spec](spec.md) の UP-08/09 と SA-05 を、制作画面の占有面積・操作距離・到達可能な制作能力で評価するための正本。対象は `mockups/unified-production.html` と、同じ store / fixture を使う compact 候補である。ここでいう無駄は「画面を埋めること」ではなく、制作行為へ寄与しない占有である。

比較する layout は 3 系統ある。`current` は #518 以前の baseline(`?layout=current`)、`space` は chrome 圧縮・viewer への chrome dock・列再配分で W を回収した候補(既定)、`alt` は `space` の是正を共有しつつ pane topology 自体を変えた対照候補(inspector 全高 rail・automation 全幅 band・vars 全幅 seek)。`alt` は「既存 topology を前提にしない」ことの反証可能性を担保するためのもので、採用は操作コストと制作能力の比較で決める。

## 判定の単位

各測定は `task / state / viewport / layout` の組で行う。viewport は CSS px 基準で 3840×2160(DPR1)を主、2560×1440 と 1920×1080 を比較条件とする。DPR2 や OS scaling は別条件として記録し、物理 monitor での可読性は未検証のまま扱う。

代表 state は次の通り。

| scene | state | 確認する制作行為 |
| --- | --- | --- |
| edit | initial | program / comp / inspector / timeline の初期投影 |
| edit | dense | `?dense=1` 高複雑度 fixture(clip・key・lane を密化した同時対象数の実証) |
| edit | selected | clip と layer の選択が inspector・viewer・timeline へ伝播する状態 |
| edit | precision | curve mode・key 選択・timeline zoom を含む精密編集状態 |
| edit | pinned | 共有時刻が instance extent 外にある pinned preview 状態 |
| mix | initial | routing / automation / device / mixer の初期投影 |
| mix | device | device 選択と automation lane が同じ対象を編集する状態 |
| mix | fader | channel fader / meter が共有時計と結び付く状態 |
| vars | initial | variable editor と 3 output の初期比較 |
| vars | edited | mode / variable / instance override が output へ伝播した状態 |
| vars | located | binding / override の locate 操作で共有時刻が移動した状態 |

scene をまたぐ往復は S2 の操作コストで別途測る。静止状態の面積評価と、連続操作の距離評価を同じ証跡へ混ぜない。

## 面積台帳

viewport 面積 `A` を、可視・clip・遮蔽・重複を処理した排他的な領域へ分解する。

```text
A = U + J + W + X
```

- `U`: 実際の操作・判断・制作対象に必要な有効領域
- `J`: 実証された必要余白、hit target、時間/空間軸、表示精度、開示や再配置に必要な領域
- `W`: 削除・縮小・統合・移動しても当該能力を失わない回収可能領域
- `X`: 用途根拠が未検証の領域

`W` は `blank` / `oversized` / `duplicate` / `unneeded-chrome` / `spacing` に排他的に分類する。viewer 内部の背景、timeline 上の空時間、graph 内の空範囲は画素色だけで無駄と判定しない。時間軸・値軸・文脈・操作精度を証明できる場合は `J`、根拠がない場合は `X` のままにする。

混在アスペクトの preview grid や wire routing のように、固定アスペクト面と宣言済み surface のあいだに数学的に不可避な edge band が生じる場合、残差 spec が `edgeBand`(帯厚 `maxBand`・面積 `maxArea`・分類 category の上限)を宣言した時だけ、その範囲内の pane 端帯を `J`(`aspect-matte` / `wire-gutter`)として扱う。上限を超える帯・pane 内部の空白・未宣言の帯は例外なく `W`/`X` へ落ちる。`current` baseline の残差 spec にはこの例外を付けない — 是正候補の分類を baseline へ漏らさない。

領域は DOM の入れ子面積を二重計上しない。測定は「pane → 機能ブロック → 回収可能 residual」の順で、各 pane の残余を一つの分類へ帰属させる。pane 外へはみ出す rect、非表示要素、無効 affordance は有効面積へ入れない。

各領域 ID は最低限、`purpose`、`task`、`target`、`function`、`minimumBasis`、`counterfactual`、`evidence` を持つ。`counterfactual` には、縮小・統合・移動・削除のどれで回収するかと、失われない能力を書く。根拠のない領域は `X` とし、採用候補では `X=0` を要求する。

## 実行可能な評価基盤

評価は Playwright で rendered DOM を計測し、少なくとも次を保存する。

- JSON schema に沿った領域台帳(`space-ledger.schema.json` 相当の形を script 内で検証)
- state / viewport / layout ごとの面積集計 JSON と CSV
- 座標付き waste mask PNG と heatmap PNG
- 操作コスト JSON(移動距離・操作回数・scroll・誤操作)
- state ごとの同時操作可能ターゲット数(中心点が hit-test 可能な actionable 要素の可視数。4K の追加容量が「同一 UI の拡大」ではなく操作可能対象の増加であることの定量根拠)
- 実行 CLI、fixture、negative test の結果

幾何計測は DOM `getBoundingClientRect` / `Range` / SVG・canvas の機能領域を使う。clip と occlusion は viewport と親 pane の矩形で処理し、完全に隠れた要素を面積へ入れない。SVG/canvas 内部は自動で waste とせず、機能領域として宣言された矩形だけを計測対象にする。

負例として、必要領域を圧縮して能力を失う変更、巨大 preview、空箱、無意味な重複、非表示 DOM、極小文字、task 削除による見かけ上の改善を用意し、いずれも受理しないことを確認する。

## 操作コスト

同一 fixture・同一目標に対し、次を task 別に記録する。

- pointer の移動距離(CSS px と viewport 対角比。実イベント経路と中心点近似を区別)
- click / key / drag の回数
- scene・context の切替回数
- scroll 回数と量
- 対象探索に要した操作
- 誤操作・再操作
- 操作対象と対応結果の画面距離

Fitts の `ID = log2(1 + D / We)` は pointing 操作に適用できる場合の補助指標とし、視線や首の実測とは扱わない。画面上の視覚参照間距離を代理指標として明記する。

## 4K の追加容量

4K の追加面積は、同じ UI の拡大ではなく、追加の可視・識別・操作可能な制作対象、時間範囲、複雑な関係、比較能力へ使われなければならない。高複雑度 fixture で、4K だけが成立する情報密度または同時操作能力を示す。件数の水増し、小文字化、均等充填、viewer の拡大だけでは成功としない。

## 是正と受入

- baseline は `release-0-4-0` の現行 `mockups/unified-production.html` とする
- 既存 manifest の占有率は補助情報であり、`W` の証明には使わない
- 現行 topology を維持する必要はない。compact 候補は必要時展開、対象近傍操作、異なる構成を含めて比較する
- 採用候補は全代表 state・viewport で `X=0`、既知の回収可能 `W=0` を満たす
- 未達は平均値で隠さず、state / viewport ごとの最大値と領域座標を報告する
- 操作距離・操作回数・制作能力が退行した削減は無駄排除として受理しない
- 不可避の余白は根拠付き `J` とし、空白ゼロや総充填を要求しない

## 成果物の置き場

測定仕様は本書、実行コードは `scripts/mockups/unified/`、証跡は `docs/verification/` 配下へ置く。比較 report では before / after の全 state・viewport を対応付け、waste mask、面積台帳、操作コスト、能力比較、未達・未検証を同じ directory から参照できるようにする。

## 結果(#518 実施記録)

証跡: `docs/verification/2026-12-13-unified-production-space/`(report.md・states/・masks/・ops/・area-summary.csv・manifest.json)。比較は `current` baseline と是正候補 `space`(既定)・`alt`(別 topology)の 3 系統 × 11 state(edit-dense の高複雑度 fixture を含む)× 3 viewport = 99 計測。

- 採用候補 `?layout=space` は全 state・viewport で `W=0`・`X=0`、台帳誤差 max 0.001%(gate 0.5% 以内)、schemaViolations 0、重複面積 0、JS error 0 を達成した
- `?layout=alt`(inspector 全高 rail・automation 全幅 band・vars 全幅 seek)も W=0/X=0 を達成したが、U が全 viewport で `space` を下回り(4K −1.91M 等)、同時対象の occlusion も多く(mix 系で最大 18 件)、pointer path は最短ながら能力面で劣後するため不採用 — topology を変えても同じ是正手法で無駄を回収できることと、`space` の列配分が操作・到達性の両面で優位であることを同時に示した
- baseline `?layout=current` の W 合計は 4K 11.34M / QHD 3.14M / FHD 2.28M px²(各 11 state 合計)。vars editor scroll の trailing void・vars 出力列の matte band・mix route/device の分散空白・edit viewer 周囲に集中していた
- 操作コストは click 17 / drag 5 / scroll 3 / key 1 / scene 切替 3 が全条件で一致(実 drag・scroll 経路を含む task 列)。pointer path は space で current と同等〜微減(4K −7px、QHD −183px、FHD −69px)、alt が最短。旧 proxy 指標の「space 微増」は実 drag 距離の過小評価による見かけで、実測では退行していない
- 同時可視・操作可能ターゲット数は space が current をほぼ全 state・viewport で維持または増加(QHD edit/vars 系 +5〜17、FHD vars 系 +6)。唯一の減少は edit-dense/4K の 43 vs 44(−1)で、report に未達として記録した。4K は高複雑度 fixture で最多の同時対象(43)と、fit 全 90s + 4× zoom・`.kf4k` keyframe list という FHD にない時間範囲・精度能力を持つ
- W 排除の手段は chrome 圧縮・scroll 余剰の実 surface 成長/機能面吸収・bounded edgeBand 宣言(J 分類)の 3 系統で、空白を別の空白へ移す再配分ではないことを zone 単位で確認した
- 負例は `--self-test` と `--neg-test` 15 件で、hidden DOM の不算入・空箱の W 検出・重複の台帳 error 検出・未宣言 surface の U 不算入・用途未検証の X 維持・clip 遮蔽の可視部のみ計上に加え、分散空白・grid 空白・巨大 viewer・oversized row・duplicate display・極小文字・task 削除の拒否と、edgeBand 例外の上限内受理/上限超過拒否を確認した
- 未検証: DPR2/scaling、物理 monitor 可読性。rendered 画像の独立レビューは codex CLI で代替実施(FHD 9 枚)。実 defect 3 件(共有ルーラのラベル重なり・出力ヘッダのトグル折り返し・その副作用の QHD matte 超過)を修正し、残りは DOM 実測で棄却。visual-review.sh(claude CLI)本来経路での再確認は未実施。採用は SA-05 の最終受入とは分離する
