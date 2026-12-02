# 選択表現とプロパティ操作の参照分析 — §1.16 次期候補

`docs/concept/design-system.md` §1.16 の視覚言語・プロパティ UX 再設計に使った参照分析。ツール本体の構造 baseline は `pro-tool-ui-baseline.md`(AE / Figma / Blender / Cavalry)と `modern-desktop-tool-references.md`(T3Code / Codex)が正本であり、本稿はそれらを §1.16 の設計判断へ写像した記録である。新しい実機観測は行っていない。

## 1. 参照から採用した判断

### 1.1 選択は「対象自身の輪郭と面」で示す

- Figma は canvas 上の選択を対象 object の bounding box(青い輪郭)で示し、layer 一覧の選択も行の面で示す。輪郭は「選択されたものの形」に沿う。
- T3Code の sidebar row は accent 帯ではなく「一段明るい無彩色の面 + font-medium」で選択を示し、色は状態の意味に残す(`modern-desktop-tool-references.md` §1.1)。
- Blender の Outliner・AE の Project も選択行は全面の明度差が主で、左端ラインは補助に留まる。

→ STRATA では選択対象ごとに「対象の形に沿った面 + 内側輪郭」を採用した。list/tree/table/project media 行は radius 付きの面 + `accent-line` の内側 1px 輪郭、timeline の head は名前 chip、track は lane 全面の帯、graph channel は raise 面 + accent-line 輪郭。左端 2px bar は全廃した。

### 1.2 タブは丸みのある選択面

- T3Code の control radius は `0.5rem` 基準で、浮遊面(menu)は一段大きい radius を持つ「内側半径」規則(`modern-desktop-tool-references.md` §1.3)。面の角丸は部品寸法と親子関係から決まる。
- AE の panel tab は面の切替で、下線ではなく面の明度差で active を示す。

→ active tab は上辺だけ丸めた面として tab strip から一段浮かせ、下辺は内容面へ続く構成にした。accent の下線ハイライトは廃止。角丸は `--radius-sm`(6px)で、strip 高さ(28px)と整合する範囲に留め、カード化・ピル化はしない。

### 1.3 プロパティ行は label → 状態 → value、値幅は固定しない

- 4 ツール共通の暗黙規約は「label 左・value 右」(`pro-tool-ui-baseline.md` §5-2)。値は右端に揃える。
- Figma の右 sidebar は section disclosure で関連プロパティをまとめ、X/Y/W/H は「Lock aspect ratio」の連動 icon を 2 つの値フィールドの間に置く。値フィールド自体は枠なしの面。
- Blender / Cavalry は vector 値を軸ごとに分割し、Cavalry の Opacity は slider + 数値の同一行構成(§5-4・§5-6)。
- AE の stopwatch は property ごとの keyframe affordance で、値の keyed 状態を示す。

→ `.prop` は固定 3 列 grid をやめ、flex の order で **label → keyframe affordance → value** の読み順にした。label は最小幅の列として揃え、affordance はその右の状態列に揃う。value は内容なりの幅で右端に揃え(`margin-left:auto`)、固定値幅を持たない。連続量は hover/focus で操作面(sunken + 内側輪郭)を持つ枠なしテキストとし、「黒い小矩形の反復」を解消した。pv-vec は X/Y の独立した scrub 面に軸ラベルを添え、Scale は Figma の lock icon に倣って連動 icon を示す。

### 1.4 keyframe affordance は左端固定を前提にしない

- AE / Cavalry の先例は「ラベルのすぐ左」(`pro-tool-ui-baseline.md` §5-7)。Figma には keyframe が存在しない。
- §1.16 は「keyframe affordance の左端固定を次期設計の前提としない」と明示する。

→ affordance は行の左端ではなく label と value の間の状態列に置いた。「どの property が keyed か」は label に隣接した列で走査でき、値の編集面とは分離される。keyed / keyable(未設定)/ 対象外の 3 状態は key icon・細い diamond・空欄で区別し、値セルの色には頼らない。

### 1.5 Inspector は選択対象の種類で構成する

- Figma の right sidebar は選択対象(frame / text / component 等)で section 構成が変わり、Dev Mode では Inspect 専用の読み取り面になる。
- AE の Effect Controls も layer 種別で source/effect 群が変わる。

→ Effect Controls は共通の Transform 骨格の上に、対象の種類に応じた section を載せる。footage は素材情報(In/Out/Duration は `pv-read` の読み取り専用)、null は rig、adjustment は grade、audio は音声設定、text は従来の Source Text + Masks + effect を維持する。`?layer=` で対象を切り替え、timeline の選択行・statusbar と同一の選択を指す。

## 2. 参照から採用しなかった判断

- **全面 tint の選択**: `accent-soft` の全面塗りは menu の highlight 語彙であり、選択対象の既定表現にはしない(T3Code の選択は無彩色面)。solo は「いま対象」の強い状態なので accent-soft 面 + accent 輪郭を許容する。
- **値セルの枠・well**: Figma の値フィールドは枠を持たず、操作面は hover で現れる。全値を同じ sunken well にすると「押せる/押せない/選択中」の区別が形から読めないため、枠なし + `pv-read` の secondary 文字で読み取り専用を示す。
- **ピル化・カード化**: §1.16 が明示的に要求しない。行は radius 6px の面に留め、メニュー・浮遊面の radius-md 体系を壊さない。
- **Figma 的な keyframe 廃止**: STRATA の制作モデルは時間変化が中核であり、keyframe affordance を削らない(§6 の注意を維持)。

## 3. 参照の限界

- 4 ツールとも公式ドキュメントは pixel 寸法・hex を公開していない(`pro-tool-ui-baseline.md` §0)。本分析は構造・配置・状態の判断に限定し、寸法の正当化には使わない。
- Figma の W-H 間 lock icon の正確な形状・配置は未確認(§2.5)。STRATA では既存の `i-link` icon を流用した。
