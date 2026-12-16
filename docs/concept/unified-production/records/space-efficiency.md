# 制作空間の定量評価と無駄領域の排除(#518)

[spec](spec.md) の UP-08/09 と SA-05 を、制作画面の占有面積・操作距離・到達可能な制作能力で評価するための正本。対象は `mockups/unified-production.html` と、同じ store / fixture を使う compact 候補である。ここでいう無駄は「画面を埋めること」ではなく、制作行為へ寄与しない占有である。

初期比較の layout は 4 系統ある。`current` は #518 以前の baseline(凍結 artifact `mockups/unified-production.prev.html` @ `0bc16fd`)、`space` は chrome 圧縮・viewer への chrome dock・列再配分を試した候補、`alt` は `space` の是正を共有しつつ pane topology 自体を変えた対照候補(inspector 全高 rail・automation 全幅 band・vars 全幅 seek)、`focus` は program monitor を常設の細い strip として保持し必要時に overlay 展開する候補で、comp curve を viewer の隣の専用カラムへ移す近傍操作構成を含む。`alt`/`focus` は「既存 topology を前提にしない」ことの反証可能性を担保するためのもので、採用は操作コストと制作能力の比較で決める。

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

固定アスペクトの preview や wire routing の端帯は、それ自体を必要余白とはみなさない。pane の寸法・配置・表示有無を変え、同一制作目標と判読性・操作精度を維持できるかを試す。不可避性を実証した残差だけを J とし、回収できる面積は W、未検証は X とする。帯厚・面積・比率の閾値は候補間で共通とし、layout 名や採用候補だけに適用する例外を禁止する。基準版の計測にも同じ判定を適用する。

領域は DOM の入れ子面積を二重計上しない。測定は「pane → 機能ブロック → 回収可能 residual」の順で、各 pane の残余を一つの分類へ帰属させる。pane 外へはみ出す rect、非表示要素、無効 affordance は有効面積へ入れない。

各領域 ID は最低限、`purpose`、`task`、`target`、`function`、`minimumBasis`、`counterfactual`、`evidence` を持つ。`counterfactual` には、縮小・統合・移動・削除のどれで回収するかと、失われない能力を書く。根拠のない領域は `X` とし、採用候補では `X=0` を要求する。

DOM の占有矩形・子孫の bounding box・宣言済み purpose は用途の仮説を作る手段であり、必要な面積の証明ではない。viewer、timeline、curve、property、layer、chrome、余白等について、目的ごとに縮小・非表示・必要時展開・統合・近傍配置した実際の render を比較し、同一の制作目標と操作結果を維持できる最小有効寸法を求める。縮小によって回収可能な面積は W、まだ試していない寸法は X。行の引き伸ばし、同一情報の再表示、空の flex spacer への J/U 宣言では評価を改善できない。用途ごとに証明を再利用する場合は適用条件と測定結果を明示する。

## 実行可能な評価基盤

評価は Playwright で rendered DOM を計測し、少なくとも次を保存する。

- JSON schema に沿った領域台帳(`space-ledger.schema.json` 相当の形を script 内で検証)
- state / viewport / layout ごとの面積集計 JSON と CSV
- 座標付き waste mask PNG と heatmap PNG
- 操作コスト JSON(移動距離・操作回数・scroll・誤操作)
- state ごとの同時操作可能な制作対象と操作の集合（対象 ID・操作 ID・可視/遮蔽/無効・実効ヒット領域・操作結果。親コンテナや同じ対象の複数投影を別対象として加算しない。中心点 hit-test は候補抽出に限り、実際に作用することを検証する）
- 実行 CLI、fixture、negative test の結果

幾何計測は DOM `getBoundingClientRect` / `Range` / SVG・canvas の機能領域を使う。clip と occlusion は viewport、祖先の clip、描画順を考慮して処理する。完全に交差しない clip は空集合とし、透明な要素・遮蔽された面・無効な操作対象は U に入れない。SVG/canvas 内部は自動で waste とせず、機能領域として宣言された矩形だけを計測対象にする。

負例として、必要領域を圧縮して能力を失う変更、巨大 preview、空箱、無意味な重複、非表示 DOM、極小文字、task 削除による見かけ上の改善を用意し、いずれも受理しないことを確認する。負例は本番と同じ判定器・機能契約で評価する。負例にだけ maxArea や欠損判定を追加して拒否する試験は、該当する本番領域の検出能力を証明しない。

## 操作コスト

同一 fixture・同一目標に対し、次を task 別に記録する。

- pointer の移動距離(CSS px と viewport 対角比。実イベント経路と中心点近似を区別)
- click / key / drag の回数
- scene・context の切替回数
- scroll 回数と量
- 対象探索に要した操作
- 誤操作・再操作
- 操作対象と対応結果の画面距離

操作列の一致はイベント数の一致ではなく、対象・意図した編集値・前後の state・実際の scroll offset・結果投影の一致で確認する。操作が対象に届かない、noop、異なる値を編集する場合は失敗として記録し、成功した task のコストに混入させない。距離を task/leg ごとに比較し、頻繁な往復と最悪値、操作対象と結果の距離を独立して扱う。

Fitts の `ID = log2(1 + D / We)` は pointing 操作に適用できる場合の補助指標とし、視線や首の実測とは扱わない。画面上の視覚参照間距離を代理指標として明記する。

## 4K の追加容量

4K の追加面積は、同じ UI の拡大ではなく、追加の可視・識別・操作可能な制作対象、時間範囲、複雑な関係、比較能力へ使われなければならない。高複雑度 fixture で、4K だけが成立する情報密度または同時操作能力を示す。件数の水増し、小文字化、均等充填、viewer の拡大だけでは成功としない。viewport 間だけでなく 4K の基準版と各候補も比較し、追加された対象・同時比較・編集精度等を実タスクで示す。zoom が選択できることと、同時に時間範囲と精度が得られることを区別する。

## 是正と受入

- baseline は #518 の開始時点の `release-0-4-0` の `mockups/unified-production.html` と fixture を固定する。候補の共通修正で baseline を書き換えない。各成果物に実際に render したソース、計測器、fixture、条件の identity を記録し、集計はその一致を検証する
- 既存 manifest の占有率は補助情報であり、`W` の証明には使わない
- 現行 topology を維持する必要はない。制作目標→必要な対象/操作/判断→最小構成の順に設計する。鑑賞用の常設大画面を前提としない。少なくとも常設 preview の縮小・必要時拡大、対象近傍操作、必要時展開を含む、既存 pane 配分とは異なる候補を比較する。採用は基準版に対する制作能力と task 別操作負荷への効果で決め、U の面積の大きさだけを最大化しない
- 採用候補は全代表 state・viewport で `X=0`、既知の回収可能 `W=0` を満たす。最終判定器は反証試験と台帳を領域 ID・条件で結合し、能力維持が確認できた回収面積を W と扱う。証明が不足する領域は X とする。反証結果と台帳の矛盾、必須能力の退行、証拠欠落を非0終了で拒否する。幾何測定の完走や probe 件数を受入判定に代用しない
- 未達は平均値で隠さず、state / viewport ごとの最大値と領域座標を報告する
- 操作距離・操作回数・制作能力が退行した削減は無駄排除として受理しない
- 不可避の余白は根拠付き `J` とし、空白ゼロや総充填を要求しない
- 変更後の rendered artifact の独立視覚評価を主条件の 4K と変更対象 viewport で行う。判読性・情報階層・操作の発見性は視覚的根拠で判定し、DOM の矩形非重複や baseline にもある欠陥を棄却理由としない。独立評価の実行経路ではなく、レビューの独立性・対象・根拠・修正後の disposition が受入証拠となる。quality/profile.json と実運用を整合させる。

## 成果物の置き場

測定仕様は本書、実行コードは `scripts/mockups/unified/`、証跡は `docs/verification/` 配下へ置く。比較 report では before / after の全 state・viewport を対応付け、waste mask、面積台帳、操作コスト、能力比較、未達・未検証を同じ directory から参照できるようにする。

## 比較結果の扱い

証跡は [report.md](../../../verification/2026-12-13-unified-production-space/report.md) と同 directory の台帳・実験結果に保存する。候補 9f42cee は凍結 baseline、共通幾何分類、実操作 probe、必要時展開候補 focus を追加した。ただし、反証試験が面積判定へ接続されておらず、制作能力も退行しているため採用は未確定。[具体的な反証と受入残件](https://github.com/rebuildup/video-editor-concept/pull/519#issuecomment-7737381922) に従う。

- 4K edit-initial では space の program viewer が基準版比 27.7% 拡大し、curvebox が 6.3% 縮小した。focus は program viewer を縮小したが comp viewer を拡大した。両候補の比較可能な 4K 10 状態で actionable は増えていない。
- space/focus とも基準版比 7 状態・viewport で actionable 減少。space の 4K pointer path は 92px 増加。
- probe の pass/skip を実面積台帳に反映した評価で全条件を判定するまで W=0/X=0 は未成立。独立 4K レビューには過大 preview の major 指摘が残る。

全条件再計測に先立ち、4K edit-initial/dense と QHD vars-initial で局所試験と実 render により設計・判定器の改善を示す。その後、必要な全条件を評価する。DPR2/scaling と物理 monitor は未検証として区別する。SA-05 の最終採用は別途判断する。
