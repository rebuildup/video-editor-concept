# Unified production の要求と受入条件

出典: [`docs/concept/unified-production/spec.md`](../../concept/unified-production/spec.md)。原文は要求・検出する不足・設計達成条件をそのまま転記し、判定用要約を追記した。要求は設計段階であり、達成済みを意味しない。

## Requirements / detection / acceptance

### UP-01

- 要求・保持する区別: AE/Premiere/DTM 的制作方法を連携する同一 project/document の意味モデル。clip、track、layer、comp/sequence、asset を区別。全てを同一種類の row にする必要はない。
- 検出する不足: 別モードに移ると複製・再入力・書出が必須、同じ対象の ID/選択/時刻/変更が断絶、別々の製品を横並びにしただけ。
- 設計達成条件: 同じ映像プロジェクトで素材編集→部分合成→音/処理→全体確認へ往復する storyboard と実寸 linked mockup。編集・共有/独立状態・戻る経路・変更伝播を説明し、単なる画面切替を成功としない。共通 model の採否は実例で決定。
- 証跡判定に使う要約: 同一作品の編集・合成・処理の往復と状態伝播を実寸例で確認する。

### UP-02

- 要求・保持する区別: 合成モード・トラックマット。blend と alpha/luma matte（反転含む）、入力対象・適用範囲・合成順・mask との違いを設計。FC-07/10。
- 検出する不足: ドロップダウンの列挙だけ、matte 参照元/対象/結果・順序が不明、隣接レイヤーに暗黙依存。
- 設計達成条件: 複数の合成モード、matte source の共有/変更、欠落/無効参照、group/comp 内外の境界を含む実寸例。標準 parameter/参照/command の適用と結果・対象の可視化。
- 証跡判定に使う要約: blend と matte の対象・順序・参照境界と無効状態を確認する。

### UP-03

- 要求・保持する区別: 親子リンク、ディレクトリ階層、グループ、ネストを区別。asset folder と制作物の構造・変換継承・処理範囲は同義ではない。FC-02/03/13。
- 検出する不足: すべて indentation または link icon で表現、親子移動と folder 移動が混同、循環参照/削除/展開時の対象が不明。
- 設計達成条件: 複数階層、group/precomp/parent/asset directory、展開・移動・リネーム・参照先変更・無効状態を実例で比較。安定 ID と時間・選択保持。親子・値参照・編集同期を分ける。
- 証跡判定に使う要約: 各階層の操作と参照を比較し、ID・時刻・選択の保持を確認する。

### UP-04

- 要求・保持する区別: パラメータの次元分割、2D/3D、独立軸 animation、value/speed graph、補間、単位、編集同期。FC-12/13。
- 検出する不足: 2軸値の見た目だけ、分割で curve/ID/値を失う、同期と依存を混同。
- 設計達成条件: vector ↔ split channel の編集・キー/曲線・再結合の意味と変換/制限を明示。独立した X/Y/Z animation と両 graph mode の実寸例。値精度・数値整列・clip・独立 editor/registry 契約を維持。
- 証跡判定に使う要約: 分割と再結合、独立軸の曲線、両 graph mode と契約を確認する。

### UP-05

- 要求・保持する区別: Figma 的な変数。型、collection、mode、alias/参照、scope、上書き、複数 property/comp/出力バリエーション。
- 検出する不足: 単なる preset、変更が binding 先へ伝播しない、型不一致/循環/未解決参照が見えない。
- 設計達成条件: 例えばタイトル文字列、アクセント色、サイズを横断 binding し、変更/モード/override で複数 comp/出力に反映される一貫した fixture。変数管理・参照元/依存先・解除/復元・エラー状態を設計。time-varying/expressions は別の意味で検討。
- 証跡判定に使う要約: 型付き変数の横断 binding、伝播、解除とエラーを確認する。

### UP-06

- 要求・保持する区別: Premiere 的な素材の track。1 track 上の複数 clip、trim、split、gap、transition、重なり、複数音声/映像、ネスト。FC-08。
- 検出する不足: layer=1素材固定、素材時間と sequence 時間が混同、track と layer の変換が不可逆/意味不明。
- 設計達成条件: 代表編集シーンに複数 track/clip と切替/ネスト/部分合成への往復を表示。source/sequence/comp の timebase と変換・trim/remap・順序を説明。素材編集と精密合成に適した表現を別々に比較。
- 証跡判定に使う要約: 複数 track・clip の編集と合成への往復、時間変換を確認する。

### UP-07

- 要求・保持する区別: Ableton/DTM 的な素材 track・effect track、clip 試行/反復、device/effect chain、group/bus/send/return、automation、routing、拍・小節/実時間・frame。FC-07/08/12。
- 検出する不足: 音声メーターの追加だけ、信号/処理順・対象範囲・時間対応が不明、素材 track と処理 track が同義。
- 設計達成条件: 複数素材・エフェクト chain、映像/音声処理範囲、clip 試行から arrangement、automation、routing の操作例。音と映像の拍/時刻の対応を示す。専用 module と共有 parameter/command/時間契約で成立。すべての DAW 機能の模倣を要求しない。
- 証跡判定に使う要約: 素材・処理・routing・automation と拍／時刻の対応を確認する。

### UP-08

- 要求・保持する区別: 拡張ウィンドウ、Figma 的な平面展開、dock、Blender 複数視点、クリスタ minimap。FC-01/04/05/06。
- 検出する不足: 固定パネルの再配置だけ、4K で空白/引き伸ばし、複数画面で選択/時刻不一致、各ビューの独立状態混同。
- 設計達成条件: 同一 project で平面・dock・独立/拡張 window の構成を比較。複数 viewer/graph/処理ビューを再利用し、shared time/selection と local zoom/scroll/camera を区別。overview/navigation と視点移動・再配置・縮幅の実寸例。
- 証跡判定に使う要約: 複数作業面の比較と共有状態・ローカル状態の区別を確認する。

### UP-09

- 要求・保持する区別: 4K professional 作業空間。FHD を複雑度の上限にしない。UI logical viewport と capture pixel/DPR と作品解像度を区別。
- 検出する不足: 1600/1920 の絵を4Kへ upscale、DPR=2 だけを作業面積増加と数える、均等拡大/巨大空白、無意味な情報常設、狭幅で全機能消失。
- 設計達成条件: 主設計比較は native 3840×2160 CSS viewport/DPR1 で実寸 capture（4K 100%相当）、2560×1440 logical と 1920×1080 logical（DPR2 の4K物理表示相当）も検討、FHD/1280×720 を縮小構成として確認。OS scaling の実機証明とは区別。多層/多素材/複数 comp/長尺/変数/処理/ビューを持つ代表 project を同条件で比較し、作業面積・可視情報・同時操作・文字/操作寸法・開示経路を評価。複雑さを扱えることと常に全情報を見せることを分離。
- 証跡判定に使う要約: 指定 viewport の実寸比較で複雑な作業と縮小構成を評価する。

### UP-10

- 要求・保持する区別: 既存将来構想を接続: 3D合成/カメラ、エフェクト作用範囲、AI制作指示、値依存、複数ビュー等 FC-01〜13 を継続。
- 検出する不足: 上の要求で未言及の FC を close、AI はチャット追加だけ、3Dは別製品で shared state なし。
- 設計達成条件: FC→UP の対応を設計記録に残し、未決を維持。AI は project/対象/時間/変更案/差分/適用/取消、3D は camera/view/座標/合成の区別で設計。各機能は独立 module で追加/交換可能。
- 証跡判定に使う要約: FC 対応台帳と AI・3D の設計、独立 module を確認する。

## Integrated acceptance (設計段階)

SA-01: 機能カタログだけでなく、同じ複雑な代表作品が編集・合成・音/処理・再利用・出力へ連続する具体的シナリオ。各操作の前後状態と cross-surface 伝播。

証跡判定に使う要約: 同一の代表作品の連続操作と前後状態・伝播を確認する。

SA-02: 作業方法/データ関係の比較から有効な製品構造を決定する。旧固定4 stage の延長や三つの既存製品の外観合成に固定しない。必要に応じ複数の実寸案と ADR。名称・最終 topology・track/layer model/API は比較前に固定しない。

証跡判定に使う要約: 制作方法とデータ関係の比較に基づく製品構造の決定を確認する。

SA-03: 4K の実寸で高い複雑度を扱う見本、縮小構成・複数 window の見本。代表作品の内容、情報配置、操作性、造形を評価。既存 MF/MS/FR/SC と BL-01〜03 の基盤品質を保持し、色/パラメータ/選択状態が再び崩れない。

証跡判定に使う要約: 4K・縮小・複数 window の見本と基盤品質を確認する。

SA-04: 独立機能追加で host/他 module を変えない標準契約の実証、app/catalog の意味一致、UI上の不正状態と負例。必要のない汎用抽象や実 engine の追加を成功としない。

証跡判定に使う要約: 独立機能の標準契約、意味一致と負例を確認する。

SA-05: 所有者が価値と視覚方向を受入。未設計・未実装を明示し、FC の台帳を保持。次期リリースの scope・版番号・具体的要件は design decisions と個別 specs/tickets で確定する。

証跡判定に使う要約: 所有者受入、未決事項と FC 台帳、次期範囲の決定方法を確認する。

## 関連する正本

[`baseline-closure/spec.md`](../../concept/baseline-closure/spec.md)、[`modular-foundation/spec.md`](../../concept/modular-foundation/spec.md)、[`visual-control-redesign/spec.md`](../../concept/visual-control-redesign/spec.md) を確認した。これらの本文に個別の UP-01〜UP-10 番号への参照はない。基盤品質への関係は上記 SA-03・SA-04 と unified-production の Problem / goal に記載される。
