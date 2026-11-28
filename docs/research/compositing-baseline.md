# コンポジティング系ツールのベースライン分析

Issue #48 の成果物。`product-definition.md` の機能定義と `information-architecture.md` の画面設計は、この文書で確定した「プロとして成立するための下限」に対して検証する。目的は競合の模倣ではなく、**到達すべきベースラインの具体化**である。

分析対象は After Effects、DaVinci Resolve(Fusion / Color / Fairlight)、Cavalry の 3 製品。公開されている公式ドキュメント・ユーザーガイドに基づく。実機での操作検証は行っていないため、観察事実と推定を区別して記す。

## 1. 各製品の実画面構成

### After Effects

- **領域の分割**: 上段に Project panel(左)・Composition panel(中央)・Effect Controls / Effects & Presets / Preview / Info(右)、下段に Timeline panel。パネルは dock/float 可能で、workspace preset で配置を切替える。
- **Timeline**: レイヤーが行として並び、各行に layer bar(時間範囲)とキーフレームのダイヤが表示される。行を展開するとプロパティとキーフレームが現れる。Graph Editor に切替えると値/速度の曲線が表示される。
- **Composition panel**: comp の結果を表示。resolution・guide・overlay(layer 名・mask・path)を切替えられる。Viewer は単一。
- **Effect Controls**: 選択レイヤーの transform・effects・mask・matte を一覧し、値を直接編集する。ストップウォッチでキーフレーム化する。
- **Render Queue**: 書き出し対象の comp をキューに登録し、output module で形式・解像度・範囲を設定する。
- **出典**: Adobe 公式ユーザーガイド。【検証済み: 公式文書】

### DaVinci Resolve(Fusion / Color / Fairlight)

- **ページ制**: Edit / Fusion / Color / Fairlight / Deliver のページに作業を分割する。Fusion はノードベースの合成、Color はカラーグレーディング、Fairlight はオーディオミキサー。
- **Fusion**: ノードエディタが中心。レイヤーはノードとして接続され、インスペクタでパラメータを編集する。タイムラインは補助的な位置づけ。
- **Color**: ノードベースのカラーグレーディング。scope(waveform・vectorscope・histogram)が中心的な判断材料。
- **Fairlight**: トラック型のオーディオミキサー。EQ・dynamics・send をチャンネルストリップで扱う。
- **Deliver**: render queue に相当するページ。ジョブの登録と出力設定。
- **出典**: Blackmagic 公式 Editor's Guide。【検証済み: 公式文書。各ページの詳細 UI は【未検証】部分あり】

### Cavalry

- **ノード + タイムラインのハイブリッド**: レイヤーはタイムライン上に並び、各レイヤーのプロパティはノードグラフとしても編集できる。Behavior(プロシージャルなアニメーション)をレイヤーに付与する。
- **Canvas**: コンポジションの結果を表示。ガイド・グリッド・ruler を持つ。
- **Graph editor**: キーフレームの値と速度を曲線として編集。AE の Graph Editor に相当するが、ノードグラフと同じ画面体系で扱う。
- **出典**: Cavalry 公式ドキュメント。【検証済み: 公式文書。実画面の詳細は【未検証】】

## 2. 相互作用の事実

コンポジティング系ツールに共通する操作意味論。STRATA の操作体系はこれを下限として満たす。

| 操作 | 共通の意味論 | 出典 |
| --- | --- | --- |
| レイヤー選択 | タイムラインの行または comp 上の要素をクリック。複数選択は Shift/Cmd | 【検証済み】 |
| Transform 編集 | Effect Controls で値を編集、または comp 上で直接ドラッグ。anchor/position/scale/rotation/opacity が基本 | 【検証済み】 |
| Keyframe | ストップウォッチでプロパティの時間変化を有効化。値を変えると現在時間にキーフレームが打たれる | 【検証済み】 |
| Graph Editor | キーフレームの補間を曲線として編集。speed graph(速度)と value graph(値)の切替 | 【検証済み】 |
| Mask | レイヤー上のベクターパス。add/subtract/intersect の mode を持つ | 【検証済み】 |
| Track Matte | 別レイヤーをマットとして使う。luma matte / alpha matte / inverted の種類 | 【検証済み】 |
| Parenting | レイヤーの transform を別レイヤーに継承。pick whip またはドロップダウンで設定 | 【検証済み】 |
| Pre-compose | レイヤー群を別コンポジションにまとめる。ネストした comp として再利用 | 【検証済み】 |
| Adjustment Layer | レイヤー群に一括でエフェクトを適用。下の全レイヤーに影響 | 【検証済み】 |
| Render Queue | comp をキューに登録。output module で形式・解像度・範囲を設定 | 【検証済み】 |
| Work Area | タイムライン上の範囲を指定。preview と render の対象 | 【検証済み】 |
| Time stretch | レイヤーの時間伸縮。speed 変更とフレーム補間方式 | 【検証済み】 |
| Undo/Redo | 履歴ベース。Cmd/Ctrl+Z / Shift+Z が事実上の標準 | 【検証済み】 |
| Preview | Space で comp のプレビューを開始/停止。resolution・frame rate を切替 | 【検証済み】 |

## 3. 画面密度の観察

1600×900 を基準として、主要画面で同時に見えているもの。

| 製品 | 画面 | 同時に見えるもの |
| --- | --- | --- |
| After Effects | 全体 | Project・Composition・Timeline・Effect Controls・Effects & Presets・Preview・Info。パネルを全て開くと comp の表示領域は画面の 40% 程度まで圧縮される【推定: 公式スクリーンショットと解説記事からの推定。実測ではない】 |
| Resolve Fusion | 全体 | Node editor・Viewer・Inspector・Timeline。ノードが中心で、タイムラインは補助 |
| Cavalry | 全体 | Canvas・Timeline・Graph・Properties・Library。ノードとタイムラインが同じ重さで存在 |

共通する観察:

- **comp viewer は常に画面の中心**にある。結果を見る場所であり、他のパネルはその補助である。
- **timeline は画面下部の最大面積**を持つ。層構造と時間変化は timeline で見る。
- **右側のパネル群は tab または stack**で、作業対象によって前面が変わる。全てを同時に見せるのではなく、必要なものを切り替える。
- **パネルは dock/float 可能**で、配置はユーザーが変えられる。既定の配置は workspace preset として提供される。

## 4. ベースライン機能チェックリスト

STRATA の prototype が満たすべき下限。各項目は「プロの制作者が日常的に使う操作」であり、欠けると制作作業が成立しない。

### プロジェクトと素材

- [ ] Project panel で bins・footage・compositions を一覧・検索・分類できる
- [ ] footage を audition(comp viewer でプレビュー)できる
- [ ] footage に label 色を付け、selects bin に集められる
- [ ] 複数 footage を見比べて選択できる

### コンポジションとレイヤー

- [ ] composition を作成・複製・設定変更できる
- [ ] layer をタイムラインに追加し、順序・開始時刻・長さを変更できる
- [ ] layer の種類(footage・solid・text・shape・adjustment)を使い分けられる
- [ ] transform(anchor・position・scale・rotation・opacity)を編集できる
- [ ] pre-compose でレイヤー群を別 comp にまとめられる
- [ ] parenting でレイヤー間の transform を継承できる
- [ ] track matte でレイヤーをマットとして使える

### キーフレームと時間

- [ ] keyframe を打ち、値を編集できる
- [ ] graph editor でキーフレームの補間を曲線として編集できる
- [ ] work area を指定して preview/render の範囲を決められる
- [ ] time stretch でレイヤーの時間伸縮ができる

### エフェクト・マスク・合成

- [ ] effects & presets からエフェクトを検索・適用できる
- [ ] effect controls でパラメータを編集できる
- [ ] adjustment layer でレイヤー群に一括エフェクトを適用できる
- [ ] mask を描き、mode を選択できる
- [ ] shape layer で図形を作成できる
- [ ] text layer でテキストを作成・編集できる
- [ ] trim paths で shape の描画範囲を時間変化させられる

### 色・音・納品

- [ ] scopes(waveform・vectorscope・histogram)で色を確認できる
- [ ] color effects(Curves・Exposure・White Balance・Levels)を適用できる
- [ ] audio levels で音量を調整できる
- [ ] waveform をタイムラインに表示できる
- [ ] render queue に comp を登録し、output module で出力設定できる
- [ ] undo/redo ができる

## 5. ベースラインからの差分候補

上記のベースラインを満たした上で、STRATA が独自に扱う領域固有の差分は `product-definition.md` の「この領域でしか成立しない点」に集約される。ベースライン分析の段階では、既存ソフトが**扱っていない**操作を特定することが目的である。

- ドキュメンタリーの素材選別をコンポジション制作の前段として明示すること(既存ソフトは footage と comp を同列に扱う)
- 複数カメラの同じ瞬間を audition で見比べること(既存ソフトは単一 footage のプレビューが基本)
- 図版・地図・ラベルを同じ時間軸のレイヤーとして扱うこと(既存ソフトでも可能だが、ドキュメンタリーの文脈では中核的な要素)
- 縦横バージョンを同じ comp 設計から派生させること(既存ソフトは comp ごとに別々に作る)

これらはベースラインの**代替**ではなく**上乗せ**である。ベースラインを欠いたまま独自性だけを追うと、操作体系が既存の制作作業を満たせない。

## 6. 未検証事項

- After Effects の既定 workspace preset の詳細な panel 配置は【未検証】
- Resolve Fusion の node editor の詳細な操作体系は【未検証】
- Cavalry の behavior と node graph の詳細な関係は【未検証】
- 画面密度の数値(panel サイズ・comp viewer の比率)は公開スクリーンショットと解説記事からの推定であり、実測ではない【未検証】
- scopes の詳細な種類と表示形式は製品ごとに異なり、【未検証】

## 参照

- `docs/concept/product-definition.md` — 領域・機能・操作体系の正本
- `docs/concept/information-architecture.md` — 画面構成の正本
- Adobe After Effects 公式ユーザーガイド
- Blackmagic Design DaVinci Resolve Editors Guide(公式)
- Cavalry 公式ドキュメント
