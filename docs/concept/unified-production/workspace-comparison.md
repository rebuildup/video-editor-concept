# D03 作業面比較 — 4K 実寸の複数案(UP-08/09)

[spec](spec.md) UP-08/09 と SA-02/03 に基づき、同一 project fixture・同一 shared state で 3 つの作業面案を 3840×2160 native を主条件として実寸比較した記録。意味モデルの暫定推奨(案B: 単一 graph + capability 役割 + view 投影)を前提に、「投影をどう同居させるか」という view 層の問いを検証する。採否は D04 の ADR で確定する。

## 比較条件(同条件の担保)

- project: scenario.md の NOVA Launch Film。Master_90s・nest Hero_Title_12s・変数 Brand collection・A1 device chain/return/automation を全案に含む
- shared state: time `0:00:38:12`(frame 917)・selection `TitleRig.position`・mode JP を全投影で一致させた
- viewports: 3840×2160(DPR1 native 4K、UP-09 主条件)、2560×1440、1920×1080(DPR2 4K 物理相当の縮小構成)
- 証跡: [docs/verification/2026-12-11-unified-production/d03/](../../verification/2026-12-11-unified-production/d03/manifest-ws.json) の `ws-{all,focus,split}-{4k,1440p,1080p}.png` 9 枚 + DOM overflow/可視要素計測。3 viewport 全てで document overflow なし
- mockup: `mockups/unified.html?ws=all|focus|split`

## 案の定義

| 案 | 構成 | 意図 |
| --- | --- | --- |
| `all` | project tree / comp viewer / variables+inspector+routing / timeline を一画面に全表示 | 全投影の同時可視性の上限を測る |
| `focus` | 同一 DOM を再 grid。viewer を全面に使い、project tree を隠し、side を右列、timeline を 180px の概要帯に縮退 | 「常に全情報を見せない」方向の下限を測る |
| `split` | sequence 文脈(viewer+mini timeline)と comp 文脈(viewer+layer stack)を左右に dock、inspector+routing を右列、variables を下端共有 strip に | nest 境界をまたぐ同時編集(UP-08 dock)を測る |

## UP-09 評価軸での実測

| 軸 | all | focus | split |
| --- | --- | --- | --- |
| viewer 作業面積(@4K) | 1560×878 ≈ 1.37M px(全体の 17%) | 3408×1917 ≈ 6.53M px(79%) | seq 1792×1008 + comp 1598×899 ≈ 3.24M px(39%、2 面) |
| 同時に見える投影 | project/object・comp・変数・inspector・信号・編集 の 6 系統 | comp・変数・inspector・信号・編集(概要)の 5 系統。project は非表示 | sequence 編集・comp 合成・inspector・信号・変数の 5 系統 + layer stack。project は非表示 |
| 同時操作の成立 | 面は全て見えるが viewer が小さく、精密編集と一覧確認の両立は弱い | 一つの文脈に集中。別対象の確認は投影切替が必要 | nest instance の trim(seq 側)と comp 内編集(comp 側)を同時に見られる。O2/O6 の往復に最も素直 |
| 文字・操作寸法 | 最小 9〜10px の補助表示を含め実用圏 | 同左。viewer が大きく本体文字は読みやすい | minitl の tick/clip が 10px、`.tag2`/`.ctx-foot` が 9〜10px。4K でも小さく、D05 で要再校正 |
| 開示経路 | 全て常時表示。情報過多のリスクは残るが「何があるか」の発見性は最高 | project tree は topbar の示唆 chip のみ。変数/inspector は常駐 | variables は共有 strip で常駐。project/asset への導線が無い |

## D02(意味モデル)との相互検証

- **投影の切替が制作方法の切替として自然か**: 3 案とも「同じ node が投影ごとに別の見え方をする」構造自体は破綻しなかった。`split` では nest instance が seq 側 timeline/ viewer と comp 側 viewer/layer stack に同時に現れ、containment の境界が画面上でそのまま読める。案B の「view は投影でありデータ変換を伴わない」はこの密度でも成立する
- **役割の組合せが画面を破綻させないか**: layer stack の `.tag2`(child/parent/matte/var)と clip の `.nest`/`.fxchip`/`.send` が、役割の組合せを増やしても行構造を変えずに表示できた。ただし語彙の可読性は 9px の副ラベルに依存しており、UP-09 の文字寸法要求とは緊張関係にある
- **案A の利点の回収**: 「編集と合成で見え方が違う」は `split` の 2 文脈で自然に実現でき、単一 model の上で達成できることを確認。案A を選ぶ積極的理由は見つからなかった

## 所見と暫定判断

1. **単一の固定 topology には収束しない**。`all` は overview/検証(O11 的な「全部見る」)に、`focus` は精密編集に、`split` は nest 往復・複数 comp 同時作業にそれぞれ強い。UP-09 の「複雑さを扱えることと常に全情報を見せることを分離」と整合するのは、**文脈 dock(split)を既定とし、全投影 canvas(all)と集中面(focus)を開示経路として持つ構成**である
2. **split の欠落は project/asset 導線**。2 文脈 dock では object の一覧・別 comp への移動経路が画面から消える。variables strip と同様の「共有帯」に project/comp switcher を置くか、文脈の追加・切替を dock の操作として定義する必要がある(D04 の未決)
3. **文字寸法の再校正が必要**。9〜10px の副情報(役割 tag・ctx-foot・minitl)は 4K native でも小さい。役割語彙を保ったまま情報階層を一段上げる設計が D05 の課題
4. **時間・選択の shared 範囲は 3 案で一貫して表現できた**(F7 の正例)。view-local 状態(zoom/scroll)は `ctx-foot` の注記どおり分離可能

## D04 決定(2026-12-11)

所有者の判断により、**固定 mode としての topology 採用は行わない**。制作対象・編集文脈・パネル配置を分離し、「対象を開く/隣に展開/独立させる/閉じる」の操作から作業空間を構成する方向が採用された([ADR-0010](../../adr/ADR-0010.md))。3 案は配置例として保持する。project navigation は開いている対象の切替と分離し、全作業空間から到達可能な共通面とする。既定構成は NOVA の操作列から D05 で決定する。上記「D04 へ残す未決」のうち topology と project 導線はこの決定で解消し、文字階層・mini timeline・`all` の扱いは構成操作の設計へ引き継ぐ。

## 検証状況

- DOM overflow: 3 viewport × 3 案で `documentElement.scrollWidth/Height` が viewport を超えないことを計測(manifest-ws.json)
- visual-review: **UNVERIFIED** — claude CLI auth 期限切れのため未実施(#456 と同じ blocker)。合格扱いしない
