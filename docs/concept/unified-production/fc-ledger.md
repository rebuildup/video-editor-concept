# FC→UP 対応台帳

[spec.md](spec.md) UP-10 / SA-05 の要求「FC→UP の対応を設計記録に残し、未決を維持」に対応する台帳。[future-concepts.md](../visual-control-redesign/future-concepts.md) の FC-01〜13 を Unified production の UP-01〜10 と D01〜D06 の証跡へ対応付ける。status は `evidenced`(mockup/記録で扱った)/ `partial`(一部のみ)/ `deferred`(後続 spec へ送る)の 3 値。deferred は失敗ではなく、UP-10 が要求する「未決の維持」である。

| FC | 内容 | 対応 UP | status | 現在の設計記録・証跡 | 残る未決 |
| --- | --- | --- | --- | --- | --- |
| FC-01 | 平面展開 / window 集合 | UP-08 | partial | `unified-ops.html` の dock pane + detached window + 要求時 explorer が「固定配置以外の関係」を実演。`all`/`focus`/`split` は配置例として保持 | overview/minimap 的な俯瞰、window 間の視点移動操作 |
| FC-02 | comp/layer の種類と編集 | UP-01/03 | partial | meaning-model 案B の object graph、comp pane の layer stack、vars/sig 投影 | text/shape/solid/adjustment/camera/light 等の種類別編集面の網羅 |
| FC-03 | group/階層/nest の区別 | UP-03 | partial | meaning-model で containment/parent/binding を別 edge 型に分離。explorer の SEQUENCES/COMPOSITIONS 階層、nest clip の `▸ comp` 表現 | group/precomp/parent の操作例(展開・移動・循環参照)の実装 |
| FC-04 | 複数ビュー・視点 | UP-08 | partial | detached EndCard window が shared time/selection を維持する独立 view の最小形。`?cut=916` で対象(deliverable)ごとに aspect の違う viewer(9:16)へ切替わることを実演 | 独立 camera/視点・local zoom/scroll の状態分離 |
| FC-05 | minimap / overview | UP-08 | deferred | — | 時間 overview と空間 overview を分けた設計が未着手 |
| FC-06 | layer 名・トグルの所在 | UP-08(間接) | deferred | baseline の head/行構造を継承 | 頻度・対象範囲・操作コストによる配置決定は baseline 側の継続課題 |
| FC-07 | effect の作用範囲 | UP-02/07 | partial | `?view=sig` の node chain が signal routing の最小表現。matte source/target は comp pane に表示 | scope の意味モデル、対象表示・変更・競合 scope の例 |
| FC-08 | layer/フレーム時間座標 | UP-06/07 | evidenced | `unified-ops.html` の fixture 導出: timecode/frame/playhead/clip span/nest comp local(`?trim`)/拍グリッド(`?beat`)/deliverable 固有 timebase(`?cut=916` の frame 192/360)が同一 fixture から計算される。V2 lane の LowerThird instance override badge と vars 投影の overrides 行が対応 | source/sequence/comp/deliverable timebase の変換規則の正本化、sample/subframe |
| FC-09 | AI 制作指示 | UP-10 | deferred | — | project/対象/時間/変更案/差分/適用/取消の指示モデルは未設計 |
| FC-10 | 3D 合成・カメラ | UP-10 | deferred | — | 2D/3D 座標・深度・描画順の区別は未設計 |
| FC-11 | camera layer | UP-10 | deferred | — | active camera と viewer 視点の区別は未設計 |
| FC-12 | easing value/speed graph | UP-04 | deferred | meaning-model で「view 投影の一種」として位置づけのみ | value/speed 選択条件・keyframe state・channel 比較は未設計 |
| FC-13 | 値同期・依存関係 | UP-05 | partial | meaning-model で binding/parent/sync を別 edge 型に分離。`?mode=en`/`?view=vars` で変数伝播と override 表示 | time-varying 値・expression・循環/破損状態の評価規則 |

## 読み方

- `evidenced` は「mockup 上で fixture 導出または操作列の対応として扱った」意味であり、製品実装の完了を意味しない
- `partial` は構造上の受け皿(意味モデル・投影・配置例)があるが、FC が要求する操作例・状態例が未網羅
- `deferred` は UP-10 の「未決を維持」に該当し、後続の独立 spec/ticket で扱う。AI(FC-09)・3D(FC-10/11)・graph(FC-12)・minimap(FC-05)が主な deferred 群
