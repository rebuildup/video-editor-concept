# Unified production — ベースラインの先の制作環境
Tracking [#451](https://github.com/rebuildup/video-editor-concept/issues/451). Status: product direction / design pending. 基準 v0.3.0 と baseline closure #454。所有者指摘 2026-12-11。旧 [future-concepts FC-01〜13](../visual-control-redesign/future-concepts.md) と [modular foundation](../modular-foundation/spec.md) を継承する。以下は製品価値の要求であり、実装済みでも確定 UI/API でもない。

## Problem / goal
Anti-Slop は最低品質であり差別化ではない。従来の compositing UI の制約の中に機能を足すことをやめ、精密なレイヤー合成、素材編集、音楽/音声・信号処理、変数による再利用、自由な制作空間を相互に利用できる制作環境を設計する。Affinity のように作業方法を統合する UX を参照し、複数アプリの模倣や常設パネルの総和を価値としない。標準契約と独立 module を維持する。実編集 engine、外部 plugin ABI、実際の Adobe/Ableton ファイル互換やリアルタイム通信の実装は現コンセプトの非対象。外部連携の可能性・境界は設計論点として保持。

## Reference (設計参照、機能の移植命令ではない)
- [Affinity](https://www.canva.com/newsroom/news/all-new-affinity/): vector/photo/layout の一体化。制作物を共有し、作業面を切り替える価値。
- [After Effects layer properties](https://helpx.adobe.com/after-effects/desktop/work-with-layers/layer-properties/layer-properties.html), [track mattes](https://helpx.adobe.com/after-effects/using/track-mattes-and-traveling-mattes.html), [nesting](https://helpx.adobe.com/after-effects/desktop/work-with-compositions/precomposing-and-nesting/precomposing-nesting-pre-rendering.html): 精密な合成・依存・時間評価。
- [Premiere nested sequences](https://helpx.adobe.com/premiere/desktop/edit-projects/edit-nested-sequences/about-nested-sequences.html), [AE/Premiere clip transfer](https://helpx.adobe.com/premiere/desktop/use-premiere-with-other-apps/working-with-other-adobe-applications/copy-clips-from-premiere-to-after-effects.html): clip/track/sequence と comp の関係、変換で失われうる意味。
- [Ableton Arrangement](https://www.ableton.com/en/live-manual/12/arrangement-view/), [Session](https://www.ableton.com/en/manual/session-view/), [Racks](https://www.ableton.com/en/live-manual/12/instrument-drum-and-effect-racks/), [Routing](https://www.ableton.com/en/manual/routing-and-i-o/), [Second Window](https://help.ableton.com/hc/en-us/articles/209071749-Dual-Monitor-Support): 素材配置・非線形な試行、処理チェーン、送受信、独立作業面。
- [Figma variables](https://help.figma.com/hc/en-us/articles/14506821864087-Overview-of-variables-collections-and-modes): 型付き値、collection、mode、参照による変更伝播。
- [Nade](https://github.com/potistudio/Nade): #418 の標準化・共通操作・独立機能設計を維持。

## User stories
- P1: 編集者は複数素材を時間順に配置して編集し、その一部分を精密なレイヤー合成へ掘り下げ、元の編集に戻れる。ファイル出力・複製による断絶を既定にしない。
- P1: モーショングラフィックス制作者は階層、マット、親子、次元分割、変数、曲線を用いて複数成果物を一貫して調整できる。
- P1: 音と映像の制作者は素材、処理 chain、automation、routing、拍/フレームを一緒に扱い、試行や反復を本編集と連携できる。
- P1: プロの制作者は4Kの作業領域を意味ある複数のビューと詳細操作に利用し、狭い画面にも文脈を失わず移れる。

## Requirements / detection / acceptance
| ID | 要求・保持する区別 | 検出する不足 | 設計達成条件 |
| --- | --- | --- | --- |
| UP-01 | AE/Premiere/DTM 的制作方法を連携する同一 project/document の意味モデル。clip、track、layer、comp/sequence、asset を区別。全てを同一種類の row にする必要はない。 | 別モードに移ると複製・再入力・書出が必須、同じ対象の ID/選択/時刻/変更が断絶、別々の製品を横並びにしただけ。 | 同じ映像プロジェクトで素材編集→部分合成→音/処理→全体確認へ往復する storyboard と実寸 linked mockup。編集・共有/独立状態・戻る経路・変更伝播を説明し、単なる画面切替を成功としない。共通 model の採否は実例で決定。 |
| UP-02 | 合成モード・トラックマット。blend と alpha/luma matte（反転含む）、入力対象・適用範囲・合成順・mask との違いを設計。FC-07/10。 | ドロップダウンの列挙だけ、matte 参照元/対象/結果・順序が不明、隣接レイヤーに暗黙依存。 | 複数の合成モード、matte source の共有/変更、欠落/無効参照、group/comp 内外の境界を含む実寸例。標準 parameter/参照/command の適用と結果・対象の可視化。 |
| UP-03 | 親子リンク、ディレクトリ階層、グループ、ネストを区別。asset folder と制作物の構造・変換継承・処理範囲は同義ではない。FC-02/03/13。 | すべて indentation または link icon で表現、親子移動と folder 移動が混同、循環参照/削除/展開時の対象が不明。 | 複数階層、group/precomp/parent/asset directory、展開・移動・リネーム・参照先変更・無効状態を実例で比較。安定 ID と時間・選択保持。親子・値参照・編集同期を分ける。 |
| UP-04 | パラメータの次元分割、2D/3D、独立軸 animation、value/speed graph、補間、単位、編集同期。FC-12/13。 | 2軸値の見た目だけ、分割で curve/ID/値を失う、同期と依存を混同。 | vector ↔ split channel の編集・キー/曲線・再結合の意味と変換/制限を明示。独立した X/Y/Z animation と両 graph mode の実寸例。値精度・数値整列・clip・独立 editor/registry 契約を維持。 |
| UP-05 | Figma 的な変数。型、collection、mode、alias/参照、scope、上書き、複数 property/comp/出力バリエーション。 | 単なる preset、変更が binding 先へ伝播しない、型不一致/循環/未解決参照が見えない。 | 例えばタイトル文字列、アクセント色、サイズを横断 binding し、変更/モード/override で複数 comp/出力に反映される一貫した fixture。変数管理・参照元/依存先・解除/復元・エラー状態を設計。time-varying/expressions は別の意味で検討。 |
| UP-06 | Premiere 的な素材の track。1 track 上の複数 clip、trim、split、gap、transition、重なり、複数音声/映像、ネスト。FC-08。 | layer=1素材固定、素材時間と sequence 時間が混同、track と layer の変換が不可逆/意味不明。 | 代表編集シーンに複数 track/clip と切替/ネスト/部分合成への往復を表示。source/sequence/comp の timebase と変換・trim/remap・順序を説明。素材編集と精密合成に適した表現を別々に比較。 |
| UP-07 | Ableton/DTM 的な素材 track・effect track、clip 試行/反復、device/effect chain、group/bus/send/return、automation、routing、拍・小節/実時間・frame。FC-07/08/12。 | 音声メーターの追加だけ、信号/処理順・対象範囲・時間対応が不明、素材 track と処理 track が同義。 | 複数素材・エフェクト chain、映像/音声処理範囲、clip 試行から arrangement、automation、routing の操作例。音と映像の拍/時刻の対応を示す。専用 module と共有 parameter/command/時間契約で成立。すべての DAW 機能の模倣を要求しない。 |
| UP-08 | 拡張ウィンドウ、Figma 的な平面展開、dock、Blender 複数視点、クリスタ minimap。FC-01/04/05/06。 | 固定パネルの再配置だけ、4K で空白/引き伸ばし、複数画面で選択/時刻不一致、各ビューの独立状態混同。 | 同一 project で平面・dock・独立/拡張 window の構成を比較。複数 viewer/graph/処理ビューを再利用し、shared time/selection と local zoom/scroll/camera を区別。overview/navigation と視点移動・再配置・縮幅の実寸例。 |
| UP-09 | 4K professional 作業空間。FHD を複雑度の上限にしない。UI logical viewport と capture pixel/DPR と作品解像度を区別。 | 1600/1920 の絵を4Kへ upscale、DPR=2 だけを作業面積増加と数える、均等拡大/巨大空白、無意味な情報常設、狭幅で全機能消失。 | 主設計比較は native 3840×2160 CSS viewport/DPR1 で実寸 capture（4K 100%相当）、2560×1440 logical と 1920×1080 logical（DPR2 の4K物理表示相当）も検討、FHD/1280×720 を縮小構成として確認。OS scaling の実機証明とは区別。多層/多素材/複数 comp/長尺/変数/処理/ビューを持つ代表 project を同条件で比較し、作業面積・可視情報・同時操作・文字/操作寸法・開示経路を評価。複雑さを扱えることと常に全情報を見せることを分離。 |
| UP-10 | 既存将来構想を接続: 3D合成/カメラ、エフェクト作用範囲、AI制作指示、値依存、複数ビュー等 FC-01〜13 を継続。 | 上の要求で未言及の FC を close、AI はチャット追加だけ、3Dは別製品で shared state なし。 | FC→UP の対応を設計記録に残し、未決を維持。AI は project/対象/時間/変更案/差分/適用/取消、3D は camera/view/座標/合成の区別で設計。各機能は独立 module で追加/交換可能。 |

## Integrated acceptance (設計段階)
SA-01: 機能カタログだけでなく、同じ複雑な代表作品が編集・合成・音/処理・再利用・出力へ連続する具体的シナリオ。各操作の前後状態と cross-surface 伝播。
SA-02: 作業方法/データ関係の比較から有効な製品構造を決定する。旧固定4 stage の延長や三つの既存製品の外観合成に固定しない。必要に応じ複数の実寸案と ADR。名称・最終 topology・track/layer model/API は比較前に固定しない。
SA-03: 4K の実寸で高い複雑度を扱う見本、縮小構成・複数 window の見本。代表作品の内容、情報配置、操作性、造形を評価。既存 MF/MS/FR/SC と BL-01〜03 の基盤品質を保持し、色/パラメータ/選択状態が再び崩れない。
SA-04: 独立機能追加で host/他 module を変えない標準契約の実証、app/catalog の意味一致、UI上の不正状態と負例。必要のない汎用抽象や実 engine の追加を成功としない。
SA-05: 所有者が価値と視覚方向を受入。未設計・未実装を明示し、FC の台帳を保持。次期リリースの scope・版番号・具体的要件は design decisions と個別 specs/tickets で確定する。

## Plan
D01 制作シナリオ/代表データと参照調査 → D02 意味モデル・制作方法の統合案（UP-01〜07）と比較 → D03 4K/複数作業面/視覚言語の実寸探索（UP-08/09）を D02 と相互検証 → D04 採用する価値/範囲を ADR・独立 specs/tickets に正本化 → D05 採用範囲の mockup と局所証跡を実装 → D06 統合シナリオ/全画面・所有者受入。#454 は baseline の独立是正であり、D01〜03 の調査設計と並行可能。全 UP を一つの release で実装するとは決めない。実装着手前に latest aude/design-skills を適用し、判断を正本に記録。
