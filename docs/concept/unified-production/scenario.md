# 制作シナリオと代表データ(D01)

[Unified production spec](spec.md) の UP-01〜10 を一つの制作場面で横断検証するための代表 project と操作列。機能の網羅ではなく、「編集・合成・音/処理・再利用・出力が同じ project の中で断絶しない」ことを判定できる複雑さを持つ fixture とする。数値・名称は mockup と検証でそのまま使える具体値とする。

## 代表 project: NOVA Launch Film

架空のオーディオ機器ブランド NOVA の製品発表映像。依頼は一人のモーション/編集制作者(以下「制作者」)。

| 項目 | 値 |
| --- | --- |
| Master | 90 秒、3840×2160、24 fps(2,160 frames)、16:9 |
| Deliverables | master 1 本 + 15 秒 SNS cutdown 3 種(16:9 / 9:16 / 1:1)+ JP/EN のテキスト差分 |
| 素材 | カメラ素材 6 本(RAW proxy)、音楽 stem 2 本(120 BPM)、VO 3 言語、ロゴ、フォント |
| 制作体制 | 単独。編集・合成・音処理・変数管理を同じ project で行う |

### Project 構造(設計検討の対象となる骨格)

```text
Project NOVA
├─ Assets/
│   ├─ cam/        hero_take3.mov, crowd_wide.mov, macro_detail.mov,
│   │              stage_reveal.mov, bts_handheld.mov, drone_intro.mov
│   ├─ audio/      music_full.wav, music_stem_drums.wav, vo_ja.wav,
│   │              vo_en.wav, vo_de_off.wav
│   ├─ design/     nova_logo.svg, brand_guide.pdf
│   └─ fonts/      InterVariable.ttf, NotoSansJP.otf
├─ Sequences/
│   ├─ Master_90s            … 本編集 + 一部合成の親 sequence
│   ├─ Cutdown_15s_161       … Master から派生させたい 15 秒版
│   ├─ Cutdown_15s_916       … 同上 9:16
│   └─ Cutdown_15s_101       … 同上 1:1
├─ Comps/
│   ├─ Hero_Title_12s        … 0:34–0:46 に nest。タイトル演出の精密合成
│   ├─ LowerThird_Brand      … 2 箇所に nest。ブランド lower third
│   ├─ Grade_Pass            … adjustment layer 用の null/grade comp
│   └─ EndCard_4s            … 末尾カード
└─ Variables/
    └─ Collection "Brand"    modes: JP / EN
        ├─ accent_color  (color)   #E8FF47 / #FF5A1F
        ├─ product_name  (string)  "NOVA ONE" / "NOVA ONE Pro"
        ├─ tagline       (string)  「音が、形になる。」/ "Sound, made visible."
        └─ cta_label     (text)    「詳しく見る」/ "Learn more"

        ※ endcard の長さを変える duration 変数は時間可変 binding(meaning-contract FC-13)が未対応のため、現行 fixture では CTA 文言 `cta_label` を収録する。duration binding は将来の拡張として残す。
```

Master_90s の track 概略: V1 カメラ素材、V2 テキスト/カード layer、V3 lower third、V4 adjustment、A1 music_full、A2 VO、A3 効果音、A4 return 送り先。Hero_Title_12s の内部は text 4 layer + null 親 + shape matte + camera null。

## 操作列と前後状態(SA-01 の素材)

各操作は「開始状態 → 操作 → 終了状態 → 影響が及ぶ surface」を記録する。D02 の意味モデル比較と D03 の mockup はこの操作列を共通 fixture とする。

| # | 操作 | 開始 → 終了の要点 | 横断する意味 |
| --- | --- | --- | --- |
| O1 | カメラ素材 6 本を V1/A1 に配置し 90 秒の rough cut を組む | source 時間と sequence 時間の対応が未確定 → trim/split/transition で確定 | UP-06 clip/track、時間座標系 |
| O2 | 0:34–0:46 を選択して comp 化(nest)し Hero_Title_12s を作る | sequence 内 clip → 独立 comp + 元位置に nest instance | UP-01/03 nest、編集↔合成の往復 |
| O3 | comp 内で text 4 layer を null "TitleRig" の子にし、shape layer を track matte にする | 平坦 layer 列 → 親子 + matte 参照 | UP-02/03 親子・matte・group |
| O4 | text の product_name/tagline/accent を Brand collection に bind し、JP/EN mode を作る | 固定文字列 → 変数参照 + mode | UP-05 変数・mode・alias |
| O5 | 変数 mode を EN に切替え、Master と 3 cutdown を確認する | JP 表示 → EN 表示へ全 comp へ伝播 | UP-05 伝播範囲・override |
| O6 | nest した Hero_Title_12s の頭を 4 frame 分 trim する | comp 先頭から表示 → source in 点がずれる | UP-06 nest の時間変換、trim 意味 |
| O7 | LowerThird_Brand を Master に 2 箇所 nest し、片方だけ accent を override する | 同一 comp の 2 instance → instance 差分 | UP-05 override と共有/独立 |
| O8 | A1 に EQ + compressor の device chain、A4 return に reverb send、volume に automation を書く | クリップ gain のみ → track/device/return/routing | UP-07 chain・send/return・automation |
| O9 | 120 BPM の音楽に拍グリッドを表示し、カット位置を拍に合わせる | 実時間目盛のみ → 拍/小節と frame の対応 | UP-07 時間基準の併存 |
| O10 | Cutdown_15s_916 を Master の一部分から作る(構造の選択肢: nest / 複製 sequence / 同一 comp の別 view) | 90 秒構造 → 15 秒・縦長の別 deliverable | UP-01/08 再利用と topology |
| O11 | 3840×2160 で Viewer + Timeline + Graph + Mixer + Variables を同時に開き、TitleRig の position を編集する | 単一画面 → 複数 workspace/window | UP-08/09 4K・複数 view・共有状態 |
| O12 | master 書き出し → 変数 EN mode で書き出し → cutdown 書き出し | 単一出力 → mode/解像度違いの複数出力 | UP-05/09 出力バリエーション |

## 判別 fixture(設計の分かれ目を炙り出す最小ケース)

D02/D03 で必ず扱うべき「意味が壊れやすい」点。各 fixture は正例と負例を持つ。

- **F1 nest 時間**: nest instance の trim が comp 内時刻・source in 点・親 sequence 時刻のどれを動かすか。負例: 4 frame trim でテキストが 1 frame 早く出る/遅れる。
- **F2 matte 越境**: comp A の shape を comp B の layer の matte に使う場合の有効性、source 無効化/削除時の挙動、ループ/循環参照。
- **F3 変数伝播**: collection mode 変更が nest instance・override・文字列結合へどう波及するか。負例: override した instance だけ旧値のまま残る、未解決参照が空文字になる。
- **F4 containment の区別**: parent(変換継承)/group(編集単位)/folder(asset 整理)/nest(comp 化)の 4 操作を同一対象で比較。負例: folder 移動が parent 変換を変える、nest が ID/選択/時刻を失う。
- **F5 時間系の併存**: clip の source/sequence 時間、comp の local/global 時間、audio の拍/小節と frame、automation の envelope 時間。負例: nest 内で書いた key が親の別時刻に評価される。
- **F6 audio routing**: clip gain / track device / send / return / master の信号経路と automation 対象。負例: return に書いた automation が clip に効く。
- **F7 4K 同時状態**: 複数 viewer/graph/mixer が共有する time/selection と、view ごとの zoom/scroll/camera。負例: window をまたぐと playhead がずれる、別 instance の graph mode が混線する。

## 代表データの規模根拠

UP-09 の「FHD を複雑度の上限にしない」を検証するため、master は 4K24・90 秒・2,160 frame。layer/clip/変数の総数は「一人が破綻なく扱える上限」ではなく「4K の作業面で情報が溢れる手前」の密度を狙い、Master の track 5 + comp 内 layer 10 前後、変数 4〜6、device chain 3 段を基準値とする。密度の増減は D03 の実寸比較で再校正する。
