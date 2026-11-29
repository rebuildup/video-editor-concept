# プロツール実画面の UI 構造 baseline

STRATA のデザインシステムを、プロ制作環境の実画面から観測できる**構造ルール**で底上げするための調査。競合の模倣ではなく、到達すべき下限を確定するための材料。

調査対象は After Effects / Figma / Blender / Cavalry の 4 製品。公開されている公式ドキュメント・ユーザーガイド・公式スクリーンショットに基づく。実機での操作検証は行っていない。

## 0. 信頼性と読み方

| ラベル | 意味 |
| --- | --- |
| `[doc]` | 公式ドキュメント本文で確認した |
| `[screenshot]` | 公式・第三者スクリーンショットで確認した(URL 併記) |
| `[unverified]` | 一般的理解や他資料からの推定。当セッションで一次確認できていない |

**最重要の注意**: 4 製品とも公式ドキュメントは「機能名と操作」を記すのみで、**panel の pixel 寸法・行高・角丸半径・hairline の太さ・hex 値を一切公開していない**。本稿で「not confirmed」とした数値は「未計測」である。隙間は「未確認」ではなく「未計測」と読むこと。spacing token の実測による正当化には、同一縮尺での実画面撮影が別途必要。

## 1. After Effects

### 1.1 パネル解剖

- パネルは **tab strip → body → footer** の 3 段構造。tab strip は panel 名(`Comp 1`、`Effect Controls video-1.mov`)+ tab close `×` + lock glyph + panel-menu `≡` から成る。タブは「現在どの viewer .Content を選択しているか」を見せる面を持つ。複数 panel は stacked / tabbed の両状態。[doc][screenshot: https://helpx-prod.scene7.com/is/image/HelpxProd/effects-animation-presets-overview-51-ae]
- タブが収まらない場合、タブ列の上にスクロールバーが現れる。[doc: workspaces-panels-viewers]
- **panel menu** は右上 `≡`、context menu は右クリック。**Columns** の概念は Project / Timeline / Render Queue にあり、panel menu の `Columns` 項目か見出しの右クリックで表示・非表示・リサイズ・並べ替え。[doc: general-user-interface-items]

### 1.2 Effect Controls

- 複数 layer を同時に open できる viewer。構造は tab → body 先頭に **layer コンテキスト行**(`Comp 1 • video-1.mov`)→ effect ごとの stack。[screenshot: overview-51-ae]
- **effect 行の構成**: `[twisty ▸] [effect の eye] [color label swatch] [effect 名]`。行背景に label color を tint 可能(`Use Label Color for Effect Background`)。[doc+screenshot]
- **property 行の構成**: `[twisty ▸] [stopwatch アイコン] [ラベル(左)] … [値(右端に右寄せ)]`。値は青。section group 例 `Tweaking`。[screenshot: overview-51-ae 拡大]
- 値は **右カラムの固定幅スロット**として描かれる。label 列は左、値列は右。stopwatch は property ごとに個別配置。[doc: layer-properties「Most properties have a stopwatch」]
- control の種別: 数値=下線付きテキスト値(ドラッグ可)/ slider / angle control(円内ドラッグ)/ menu / **color swatch**(`Fill Color`)/ **eyedropper**。angle control と slider は **Effect Controls 側にのみ存在**し Timeline にはない。[doc: AE 7.0 User Guide Effect Controls 節]
- Reset は effect 名右の icon / `Reset` リンク。informational icon は **panel 右端に集約**。[doc: effects-animation-presets-overview]

### 1.3 Timeline

- 左 = **layer control の列群**、右 = **time graph**(time ruler / markers / keyframes / expressions / duration bars / Graph Editor)。公式 callout は **A. Current-time display / B. CTI / C. Time ruler / D. Layer switches / E. Time graph**。[doc: composition-basics, screenshot: timeline-panel-2]
- **上部**: comp タブ行 → **current time display**(`0:00:01:14`、下に `00044 (29.97 fps)`)→ search field → toggle row。CTI は time graph 上の縦線だが、公式スクリーンショットでは **青縦線 + ruler 上端の青マーカー**。本文と画像が矛盾するため色は要検証。[doc+screenshot 矛盾]
- **下部 footer**: `Layer Switches` / `Transfer Controls` / `In-Out-Duration-Stretch` のトグル群 → `Frame Render Time: 13ms` → `Toggle Switches / Modes`。[screenshot: timeline-panel-2]
- **layer 行の列並び**: `[eye] [speaker] [solo] [lock] [label swatch] [#] [type icon] [twisty ▸] [layer name] … [switch icons] [Parent & Link dropdown]`。type icon は `T`(text)、film アイコン(footage)、precomp アイコン等。[screenshot: timeline-panel-2 / overview-51-ae]
- **A/V Features 列**(既定で layer name の左)に Solo / Lock / Video / Audio / keyframe navigator。**Switches 列**(右)に Shy, Collapse Transformations, Quality, Effects, Frame Blending, Motion Blur, **3D Layer**。列の並びは変更可(F4 = Switches/Modes, Shift+F4 = Parent)。[doc: layers.html]
- **layer duration bar** = In→Out の帯、左右端ドラッグで trim。trim 済み footage 部分は背後に淡色矩形(slip-edit bar)で表現。layer-time marker は layer bar 上に小三角。[doc: AE 7.0 / selecting-arranging-layers]
- **work area**: time ruler 上に start/end bracket と work-area bar。`B`/`N` で設定。**Time Navigator**(絶対 work area と CTI のミニマップ)は time graph 上部の細いストリップ。[doc: AE 7.0 Timeline panel 節]
- ruler 表示は既定 **SMPTE timecode**、切替可: `Timecode` / `Frames` / `Feet + Frames` / `Frame Count`。graph 切替は `Shift+F3`。[doc: timecode-time-display-units / keyboard-shortcuts-reference]
- **keyframe 色**: layer bar mode は未選択 gray / 選択中 blue outline。Graph Editor mode は 選択=solid yellow / 未選択=graph の色 / semi-selected=hollow yellow box。補間 method により keyframe icon の左右半が別 icon になる。[doc: keyframes / AE 7.0]

### 1.4 Graph Editor

- time graph 領域を **value graph(値)** と **speed graph(速度)** の 2 種で表示、横軸は再生時間。[doc: speed-between-keyframes]
- graph 種別は `Choose graph type and options` メニュー。speed graph は **direction handle**(上下=加速減速、左右=影響範囲)を持つ。[doc: speed.html]
- **footer ボタン群**: `Show Properties` / `Graph Options`(Show Reference Graph, Show Audio Waveforms, Show Layer In/Out Points …)/ `Auto-zoom graph height` / `Fit Selection` / `Fit All` / `Easy Ease` ほか。[doc: speed.html / keyframes / AE 7.0 Graph Options]
- **Snap on**: keyframe / CTI / In-Out point / marker / work area 端 / comp 端に吸着、吸着時は **orange line**。複数 property 同時表示時、**各 graph の色は layer outline の色と一致**。[doc: AE 7.0]

### 1.5 Composition viewer

- Comp panel は **viewing frame(中央)** とその外側の work area。黒背景が既定(pasteboard 色は変更可)。[doc: AE 7.0 / composition-basics]
- **Transparency Grid**(checkerboard)は panel menu / トグルボタン。**Region of Interest** button で矩形プレビュー範囲を限定。[doc: AE 7.0 / previewing]
- **bottom bar 右側**に comp controls: view-layout dropdown、transparency grid、safe zone/grid、channel-shading、camera snapshot、viewer lock eye、そして**最右端の current-time フィールド**。timecode は **viewer の右上ではなく bottom bar 右端**。[doc: timecode ページ / screenshot: composition-basics-01-ae]
- **Magnification ratio control は panel の lower-left**(既定 Fit)。3D view は `Active Camera` / `Front / Left / Top` 等、view 内に view label(`Top`)を表示し `Show 3D View Labels` で非表示可。[doc: modifying-using-views]

### 1.6 Tools / Project / menu bar

- **Tools panel** は window 上部の toolbar にも dockable panel にもできる。tool button は **icon + 右下に小さな三角**(押下で hidden tools 展開)、tooltip に tool 名と shortcut。[doc: general-user-interface-items]
- grouping(AE 7.0 時点): A. Selection / B. Hand / C. Zoom / D. Rotation / E. Orbit・Track camera / F. Pan Behind / G. Mask / H. Pen 系 / I. Type / J. Brush / K. Clone Stamp / L. Eraser / M. Axis Mode。現行の正確なグループ順とアイコン配置は公式図で未確認。[doc: AE 7.0 / unverified]
- **Project panel**: list + columns(Name / Type / Size / Duration / In/Out/Duration/Stretch)、左上に選択 item の thumbnail + info area、footer に preview / `8 bpc` / flowchart button、search box は上端。[screenshot: composition-basics-01-ae]
- **Character panel**: font family dropdown(favorite star / Adobe Fonts icon)、font style、**font size(単位 pixels)**、leading、kerning、tracking、Fill/Stroke Color swatch + eyedropper + Swap Fill And Stroke。**Font と Style は別 control**。[doc: character-panel]
- **menu bar**: File / Edit / Composition / Layer / Effect / Animation / View / Window / Help。[doc 各所]

### 1.7 AE で未確認のもの

pixel 値・hex・行高・角丸半径・hairline 幅すべて / layer name column の既定幅 / **value column が固定幅か可変か** / layer bar の既定色と corner radius と行高に対する相対比 / `px` サフィックスの既定表示 / swirl glyph の正体 / Graph Editor の配色・line weight・grid 間隔 / **comp viewer 右上の情報オーバーレイ** / Transparency checkerboard の sierra 寸法 / Tools panel の正確なグループ順 / menu bar の正確な並び順。

## 2. Figma

### 2.1 ウィンドウフレーム

- 4 層構造: 最左 **navigation bar**(縦、Figma メニュー / Files / Agents / Assets / Tools / Variables / 通知のタブ)→ **left sidebar** → 中央 **canvas** → 右 **right sidebar / properties panel**。[doc: https://help.figma.com/hc/en-us/articles/360039831974-Explore-the-navigation-bar-and-left-sidebar]
- 旧来の File / Edit / View / Arrange / Plugins のようなトップメインメニュー行は現行 UI3 で廃止され、navigation bar + **Actions menu**(`Cmd/Ctrl + K`)へ統合。[doc: https://help.figma.com/hc/en-us/articles/23570416033943-Use-the-actions-menu-in-Figma-Design]
- **UI3 では toolbar は画面下中央のフローティングバー**に移動。[doc: https://www.figma.com/blog/making-the-move-to-ui3-a-guide-to-figmas-next-chapter/]
- **Zoom / view options は right sidebar 右上**。pixel preview / pixel grid / snap to pixel grid / layout guides / property labels / prototype connections を含むメニュー。[doc: https://help.figma.com/hc/en-us/articles/360041065034-Adjust-alignment-rotation-position-and-dimensions]

### 2.2 Right sidebar(Properties)

- 編集権限: **Design** / **Prototype** の 2 タブ。閲覧権限: **Comment** / **Properties**。Dev Mode では Inspect パネル(layer 名・型、更新時刻、component metadata、variants、properties、styles、variables、prototype interactions)+ **Code** セクション + **List** ビュー。[doc: 360039832014 / https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma]
- 公式に列挙されたセクション順序: **Alignment, rotation, and position** → **Frame size and orientation** → **Corner radius** → **Constraints** → **Layout guides** → **Component properties** → **Instance** → **Auto layout** → **Blend Modes** → **Text** → **Fill** → **Stroke** → **Effects** → **Export settings**。[doc: 360039832014]

### 2.3 Property row

- **X / Y** = layer の top-left corner 基準の pixel 座標。**W / H** = width/height。W-H 間のアイコンは公式名 **"Lock aspect ratio"**。**Rotation** は Design タブ内、正=counterclockwise 180°、負=clockwise −180°、単位 **deg**。[doc: https://help.figma.com/hc/en-us/articles/360039956914-Adjust-alignment-rotation-position-and-dimensions]
- **Opacity** = 0–100%、reset to 100% あり。**Fill** = swatch + opacity field + eye visibility toggle、`+`/`-` で追加削除、左端 hover で drag handle で並べ替え。[doc: 360041003694 / 360049283914]
- **Color picker**: **Hex / RGB / HSL / HSB** の入力欄 + 各々に alpha/percentage 欄。Hex は 6 桁 + opacity%。Hue と Opacity スライダーの下に color model 切替 dropdown。[doc: https://help.figma.com/hc/en-us/articles/360043042113-About-color-models]
- **Stroke**: `Add stroke` から開始。行構成 = Fill → **Position**(inside/outside/center)→ **Weight**(pixel)→ **Width profile** → **Individual strokes**(All/Top/Bottom/Left/Right/Custom)→ **End points**。view-only ではパネル名 **"Borders"**。[doc: 360049283914]
- **Effects**: **Drop shadow**(X/Y offset, Blur, Spread, Fill, blend mode)/ **Layer blur**(uniform または progressive)/ **Background blur**。複数 effect は行として並び visibility toggle・drag handle で reorder。[doc: 360041488473]
- **Export**: format dropdown(PNG/JPG/SVG/PDF)、**Scale**(`2x`, `200w` …)、**Suffix**、color profile・image quality。[doc: 360039956914 / 13402894554519]
- **Text**: font family dropdown → font style → font size → line height → letter spacing → horizontal alignment → vertical alignment → type settings。[doc: 360039956634]
- **Auto layout**: direction = Vertical / Horizontal / Grid、alignment box、**Gap**(Auto: Between/Around/Evenly)、**Padding**、sizing = **Hug contents / Fill container / Fixed**。[doc: 360040451373]

### 2.4 Layers / Toolbar / Canvas

- **Layer row**: type icon(Frame / Group / Component / Instance / Text / Shape / Image / Section / Slot)+ name。子要素は parent 下にネストし collapse/expand chevron で開閉。**Visibility** は eye、閉じると canvas 上で隠し layers panel では greyed out。**Lock** は layer 名横に padlock。[doc: 360041112614 / 360041596573]
- toolbar grouping: **Move tools**(Move/Hand/Scale)→ **Region tools**(Frame/Section/Slice)→ **Shape tools**(Rectangle 既定 + Line/Arrow/Ellipse/Polygon/Star)→ **Creation tools**(Pen/Pencil)→ **Text** → **Comment tools** → **Actions menu** → **Dev Mode toggle**。[doc: 360041064174]
- **Ruler** は Main menu > View > **Rulers** で有効化、frame 選択時に ruler 座標が blue でハイライト。**Guide** は dotted line。[doc: 360040449713]
- **frame label は canvas 上で frame の上に浮かぶ**(`Frame 1`)。選択時に **blue bounding box と resize handle**、W/H 値は blue bounding-box label に表示。[doc: 360039956914]

### 2.5 Figma で未確認のもの

現行 UI のトップメニュー行(廃止済み)/ section 見出しの「Layout/Position/Size」表記 / **disclosure twisty の描画形状** / W-H 間の chain icon の形状 / hover ellipsis / toolbar の Fill/Stroke swatch / toolbar group 間の divider / layer row の color chip / resize handle の個数 / spacing・density 相关的すべての px・hex 値。

## 3. Blender

### 3.1 Window / Area / Region

- Blender は 1 つの OS window に `Areas`(矩形領域)が分割され、各 Area が 1 つの editor を担当。Area は corner から split / join、`Ctrl+Space` で Maximize Area。**Area 間は 1px 共有**で、UI scale = 1 のとき 1 pixel の gap が生じ、見える border は各 editor に重なるように描画される。[doc: https://developer.blender.org/docs/features/interface/screen/]
- Region 種別: **Main region**、**Header**(editor 上部の水平 strip)、**Toolbar**(左側 tool 列)、**Tool Settings**、**Adjust Last Operation**、**Sidebar**(右側 panel 群)、**Footer**。[doc: https://docs.blender.org/manual/en/latest/interface/window_system/regions.html]
- **Properties editor は 1 つの editor**で、その内部は Header + **Navigation Bar(縦タブ)** + Main region。[doc: properties_editor]

### 3.2 Properties editor

- Navigation Bar はアイコンの縦リスト、RMB > "Flip to Left/Right" で左右反転可能。2.80 で旧 horizontal tab 列から縦タブへ移行。
- 現行(5.3)のタブはグループ化: Active Tool & Workspace Settings、Scene(**Render** → **Output** → **Scene** → **View Layer** → Compositor & Effects → **World**)、**Collection**、Object(**Object** → **Modifiers** → Effects → Particles → Physics → Object Constraints)、**Object Data**、Object Shading、Strips。"Visible Tabs" filter で tab ごとに隠せる。
- Header: **Display Filter** 検索(`Ctrl-F`)、**Data Context Path**(`Cube (Object) → Mesh → Material` のような data-block path)、**Toggle Pin ID**、右上の **Options** popover。
- Object Properties の panel 順: **Transform**(内に Delta Transforms / Parent Inverse Transform)→ **Relations** → **Instancing** → **Visibility** → **Viewport Display** → **Line Art**。
- Transform panel 内の control 行: **Location**、**Rotation**、**Rotation Mode**(Euler / Axis Angle / Quaternion)、**Scale**、**Dimensions**。padlock icon による locking があり、locked でも number field からの非対話的変更は可能。
- **Panel の展開/折りたたみは ▼ / ► の三角**で header の LMB で切替。`A` で toggle、header を drag すると複数一括、panel header 右の grip widget(::::)で順序入替。[doc: tabs_panels]

### 3.3 Property row / control

- **Number field は 2 種**: ①左右に `<` `>` 三角を持つ通常 field(hover 時のみ表示)②**背景に着色 bar を持つ slider**(範囲に対して値を表示)。値は LMB 左右 drag、Ctrl+Wheel、keyboard 入力。式入力可(`3*2`, `pi`, `sqrt(2)`)。soft/hard limit があり keyboard 入力は hard limit 超越可。[doc: buttons/fields]
- **Checkbox** は active 時に tick 表示。toggle button は icon 背景の色 or icon 形状の変化で active 表現。
- **Color**: swatch クリックで **Color Picker popover**(Circle HSV / Circle HSL / Square(SV+H) / (HS+V) / (HV+S) を選択)。大きな color field + 縦の Value/Lightness slider、Linear/Perceptual、RGB/HSV/HSL の Color Model 選択、component 数値 field(0.0–1.0)、**Hex** 表記、alpha slider/field。
- **Enum / dropdown** は Menus 控件。Reset は "Reset to Default Value(s)"(Backspace または RMB メニュー)。
- **Tree View** は disclosure triangle で展開/折りたたみ、子はインデント、改名 F2、RMB context menu。

### 3.4 Outliner / Timeline / Dope Sheet

- Outliner Header: **Display Mode** dropdown、**Search** textbox、**Options** popover(funnel icon: Restriction Toggles / Sort / Sync Selection / Expand on Focus / Show Mode Column)、New Collection、Filter by Type、Keying Sets、Drivers、Purge。
- **行の右端に Restriction Toggles column**(collection / object / bone / modifier / constraint ごとに icon。`Exclude from View Layer` / `Disable Selection` / `Hide in Viewports`(eye)/ `Hide in Renders`(camera))。
- **左端に Object Interaction Mode column**(`Show Mode Column` が on のとき)。active object の mode icon と同 type の object に dot。
- Timeline は frame へ jump、keyframe 操作、playback 制御用。**X 軸が frame 番号(0/50/100…)**、**Playhead は blue line**、keyframe は **diamond 形状**。MMB pan、`Ctrl`+MMB / wheel で zoom。`View > Use Timecode`(`Ctrl-T`)で frame 番号を timecode に切替。
- **Channels region** は「objects と animatable properties の tree」。channel list 上に search field、**filter は header の funnel に集約**: Summary、**Only Show Selected**、Show Hidden、Only Show Errors、Search、Filter by Type、Sort。
- **Keyframe 表現**: 灰色=unselected、黄色=selected、Diamond=Free Handle、Round=Auto Clamped、Circle=Automatic、Square=Vector、Rhombus=Aligned、key 間の gray bar=Held key、green line=custom interpolation。

### 3.5 Blender で未確認のもの

header row の正確な pixel 高 / region border・hairline separator の pixel 幅 / hairline と strong separator の区別 / **property row の「label 左・value 右」配置と value column の幅制約** / Transform panel の XYZ 行の 2-color slider bar の描画規則 / 値変更時に現れる reset cursor icon の見た目 / Outliner 行の object color tag の描画 / playhead marker の形状。

## 4. Cavalry

### 4.1 アプリシェル

- Cavalry は固定 dock の AE ではなく **Workspace 依存のドッキング型**。Window メニューで 25 個の window/panel(Scene Window, Attribute Editor, Assets Window, Toolbar, Shelf, Viewport, Graph Editor, Color Window, Control Centre, Dependency Graph, Tag Window, Render Manager, Tool Settings, JavaScript Editor 他)。[doc: https://cavalry.studio/docs/user-interface/menus/window-menu/]
- **上部の水平 object toolbar は存在しない**。ツールは **Viewport 左側の縦一列 Toolbar window**。画面上端の水平ストリップは **Shelf**(ショートカットボタン列)。
- **レイヤー一覧は下部 Scene Window の左半分 = "Scene Tree"**(右パネルではない)。Scene Window は画面下端の横長 window。
- **Properties 相当は "Attribute Editor"**。属性は Layer ごとに固有 UI として積み重なる。既定配置は左カラム。**右カラムは Color Window / Add Layers / Align**。[screenshot: https://nstudio.uk/ll-cavalry-interface/]

### 4.2 Scene Tree(layer 行)

- 行の並び: **Lock switch(鍵)→ Visibility switch(eye、非描画レイヤはチェックマーク)→ 2.5D 切替 → 音声再生切替 → 色チップ(label colour)→ tag アイコン → 階層矢印＋形状サムネ → 名称 → 行末のアニメート属性ドット**。名称クリック→Return でリネーム。[doc: scene-tree]
- **label colour は実在し、Time Editor のレイヤーバー色がこの label colour を継承**。[doc: time-editor]
- Scene Tree 内には属性行がネスト表示され、右端に値の control が並ぶ(例 `Position.X`, `Rotation.Z` と `X 64.528` 形式の右寄せフィールド)。

### 4.3 Attribute Editor

- グループ見出しは「Transform / Appearance / Typography」ではない。公式に存在するのは **Layer 単位のタブ**(`Shape | Fill | Stroke | Masks | Advanced`)+ 属性行の並び。
- ヘッダ操作: Search Bar / UI Count / Live Mode / Show Selected / Clear All / Dependency Graph / Connection Icons / User Presets / Pin / Close。検索は `position.x` 形式。
- 属性名(Shapes 共通): **Position**(原点=Composition center)/ **Rotation**(degrees)/ **Scale**(X,Y)/ **Skew** / **Pivot** / **Opacity** / **Blend Mode** / **Deformers** / **Filters** / **Motion Blur**。Fill 系: **Fill / Color / Shaders / Alpha**。Stroke 系: **Stroke / Color Mode / Color / Gradient / Width / Cap Style / Join Style / Dash Pattern / Trim / Tapered Width**。外観: **Feather**(=ぼかしエッジ。**「Blur」属性名は存在しない**)、Clipping Masks / Track Mattes / 2.5D。
- Typography は Text Shape 固有: **String / Font / Typeface / Font Size / Style / Alignment / Vertical Alignment / Character Spacing / Word Spacing / Line Spacing / Text Box Size / Auto Width / Auto Height / Shrink to Fit Text Box / Text Path**。
- **Control type**: Values(int, double, int2, double2, double3)/ Color / Slider / String / Graph / Input List / Generator / Checkbox。[doc: control-rows-types]
- 実 UI: X/Y/Z は**分割数値入力**(`X 64.528`)、Scale に**比例維持 chain link**、Opacity は**スライダー＋`% 100.0`**、Blend Mode は dropdown、Fill は**色チップ＋hex**。
- **単位**: "unitless unless the attribute itself defines one"。Opacity フィールドのみ `%` プレフィックス、Position/Rotation は `X`/`Y`/`Z` プレフィックス。**px 単位はルーラー側にあり数値欄には出ない**。
- **Keyframe affordance は stopwatch ではなく菱形/ダイヤル状アイコン**(hover で出現、未設定=中空、設定=緑塗り)、3 状態。**Auto Key は既定 ON**。

### 4.4 Timeline / Time Editor / Viewport

- **Timeline ストリップ**: ルーラーは**フレーム番号**(0, 5, 10, 15…)。`F`/`T` クリックで timecode 表示に切替。
- **Playhead**: 細い **green/teal 縦線** + ルーラー上部の**下向き三角マーカー**。
- **In/Out**: Time Editor 上端のブックエンド(縦 bar)、その間の bar をドラッグで range を shift。色は docs 内で teal と green に矛盾 → not confirmed。
- **Keyframe**: ダイヤル/菱形マーカー、間に **keybar**(値変化=実線、変化なし=破線)。
- **Layer bar**: label colour で塗られ、左端にレイヤー名。高さは行高より薄く。
- タイムコード表示は Viewport 下部に `00:00:00:00` 形式(HH:MM:SS:FF)。
- **左側(文脈依存・テキスト)**: `Snap Angle: 15` / `Manipulator` / `Group | Individual` / `Layer Tools`。**中央**: `Demo Scenes` / `Try Pro`。**右側**: 約 18 個の icon-only ボタン(パネル表示切替系)。**縦ツールパレット**(Viewport 左、全 icon-only): Select / Pivot / Edit Shape / Pen / Pencil / Stroke Width / Camera / Line / Mesh / Text / Rectangle / Ellipse / Polygon / Star / Arc / Cogwheel / Arrow / Capsule / Tracking。
- 構図フレーム外は**ダークグレー**の canvas(Preferences の "Viewport Canvas Color" で変更可)。透過時は checkerboard。Composition 自身の背景は Composition Settings の **Background Color**。
- **ルーラーは Viewport の上と左**。Origin は Centre / Bottom Left、px / % 切替。**Guide は細い赤線＋X/Y 数値**、nearest pixel にスナップ。
- Viewport 下部: transport(先頭/前/再生/次/末尾 + loop)、タイムコード、`Viewport Quality: High`、ズーム dropdown。

### 4.5 Cavalry で未確認のもの

**「右に Properties、左に Layers」ではない**(Layers = Scene Tree は下部左、Properties 相当 = Attribute Editor は左カラム既定・Workspace 依存)。**「Transform / Appearance / Typography」グループ見出しは存在しない**。「Size」「Blur」属性名も存在しない。stopwatch アイコンは未確認。Timeline ruler の既定表示はテキスト明示なし。Playback range のブックエンド色は docs 内矛盾。**title-safe / safe-area ガイドは確認できない**。キャンバス上の解像度オーバーレイ文字列は確認できない。数値・色・寸法の具体値はいずれのソースにも記載なし。

## 5. 共通構造ルール(抽出)

4 ツールのどれかで確認できた構造ルールのみ。STRATA のレビュー基準に転用してもよい確度のものだけを採った。

1. **Panel は必ず「header / tab strip → body → footer」の 3 層**。タブは無印の多条ではなく「現在どの viewer .Content を選択しているか」を見せる面。
2. **Property row は必ず「label 左・value 右」。値は右カラムに寄せる**。label 左揃え・値右揃えが 4 ツール共通の暗黙規約。
3. **単位は常に値の近傍**。Cavalry は `%` を prefix、AE は `%` `°` を suffix。**px 単位を数値欄に出さない**運用が Cavalry にもある。
4. **スライダーとテキスト入力は同一行に両方を置く**(Blender の着色 bar field、Cavalry の Opacity のスライダー＋`% 100.0`)。連続量の目盛と正確な数値を同じ control の二面として扱うのは普遍パターン。
5. **色 control は swatch が主、数値(hex)が従**(Figma / Cavalry / AE / Blender の 4 ツールすべて)。
6. **Vector 値は「1 軸 1 行」に分割される**(Blender の X/Y/Z 別行、Cavalry の `X 64.528` 分割入力)か連結される(AE の `1948.8,1080.0`)。分割のほうが行高を増やし読みやすい。
7. **Keyframe affordance は「ラベルのすぐ左」に置かれる**(AE の stopwatch、Cavalry の菱形アイコン)。**Blender は行内 dotted diamond、Figma には keyframe が存在しない**。
8. **タイムラインは「左の layer/track header 列 + 右の time graph」の 2 軸構造で、両者が同じ行高グリッドを共有**。
9. **Ruler は「フレーム番号が既定、timecode は切替モード」**。フレームが正、timecode は派生的表示。
10. **Playhead は ruler 上端の三角マーカー + 縦線**。縦線だけの表示は全 tool で採用されていない。
11. **Layer / clip bar は「行高より薄く、label color で塗る」**。clip の外側領域を消さない(slip-edit bar / in-out ブックエンド)。
12. **Snap したときの視認は色が変わる**(AE の orange line、Blender の keyframe 色分け、Cavalry の keybar 実線/破線)。
13. **成果物フレームの外側に「作業用の余白」がある**(AE の viewing frame + 外側 work area、Cavalry の dark gray canvas、Figma の独立 artboard)。余白は「compositions themselves の外側」として明示的に扱う。
14. **Transparency checkerboard は共通の慣用表現**。ただし**不透明な comp の外側に checkerboard を敷かない**。
15. **Timeline の filter / search は header に集約**する。
16. **「状態の凡例」を UI 自身が持つ**(Blender の Only Show Selected / Show Hidden、Figma の Property labels トグル、AE の switches 列)。
17. **Keyframe と「その値がアニメーション対象か」を別の記号で表す**(AE は stopwatch と diamond を分離、Blender は keyframe type を形状で識別、Cavalry は菱形の塗り 3 状態)。
18. **単位が無くても数値は等幅で揃えるべき**という横断的な暗黙規約。

## 6. 適用上の注意

- **「comp viewer の右上に解像度・再生時間オーバーレイ」は AE 由来ではない**。AE 現行では確認できない。STRATA で採用する場合は AE の先例ではなく「STRATA 独自設計」として扱うこと。timecode は bottom bar 右端という AE の実子是別。
- **Cavalry の属性名・構造は AE/Figma/Blender と根本的に異なる**。AE 的前提で Cavalry を語らないこと。
- **Figma は keyframe を持たない**ため、STRATA の keyframe affordance を Figma 的に簡素化しないこと。
- すべての pixel 値は未計測。spacing token を実測値で正当化するなら、各 tool の実 screenshot を同一縮尺で撮り直すのが次のステップ。

## 7. 出典

**After Effects**
- https://helpx.adobe.com/after-effects/desktop/work-with-layers/manage-layers/layers.html
- https://helpx.adobe.com/after-effects/desktop/work-with-compositions/composition-settings/composition-basics.html
- https://helpx.adobe.com/after-effects/desktop/work-with-layers/layer-properties/layer-properties.html
- https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/animation-keyframes/setting-selecting-deleting-keyframes.html
- https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/speed-between-keyframes/speed.html
- https://helpx.adobe.com/after-effects/desktop/apply-effects-and-animation-presets/effects-and-animation-presets/effects-animation-presets-overview.html
- https://helpx.adobe.com/after-effects/desktop/animate-in-after-effects/add-timecode-and-time-display-units/timecode-time-display-units.html
- https://helpx.adobe.com/after-effects/desktop/view-and-preview/preview-video-and-audio/modifying-using-views.html
- https://helpx.adobe.com/after-effects/desktop/get-started/get-familiar-with-the-interface/general-user-interface-items.html
- https://helpx.adobe.com/after-effects/desktop/get-started/get-familiar-with-the-interface/workspaces-panels-viewers.html
- https://helpx.adobe.com/after-effects/desktop/get-started/keyboard-shortcuts/keyboard-shortcuts-reference.html
- https://helpx.adobe.com/after-effects/desktop/work-with-layers/select-and-arrange-layers/selecting-arranging-layers.html
- https://helpx.adobe.com/after-effects/desktop/add-text/formatting-characters-and-paragraphs/formatting-characters-character-panel.html
- https://comp.nus.edu.sg/~medialab/medialab/Adobe%20After%20Effects%20Help.pdf (AE 7.0 User Guide)
- 公式画像: `https://helpx-prod.scene7.com/is/image/HelpxProd/{timeline-panel-2, composition-basics-01-ae, effects-animation-presets-overview-51-ae, effects-animation-presets-overview-55-ae}`

**Figma**
- https://help.figma.com/hc/en-us/articles/360039831974-Explore-the-navigation-bar-and-left-sidebar
- https://help.figma.com/hc/en-us/articles/360039832014-Design-prototype-and-explore-layer-properties-in-the-right-sidebar
- https://help.figma.com/hc/en-us/articles/23570416033943-Use-the-actions-menu-in-Figma-Design
- https://help.figma.com/hc/en-us/articles/360041065034-Adjust-alignment-rotation-position-and-dimensions
- https://help.figma.com/hc/en-us/articles/360041064174-Access-design-tools-from-the-toolbar
- https://help.figma.com/hc/en-us/articles/360039956914-Adjust-alignment-rotation-position-and-dimensions
- https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout-in-Figma
- https://help.figma.com/hc/en-us/articles/360039956634-Explore-text-properties
- https://help.figma.com/hc/en-us/articles/360041003694-Guide-to-fills
- https://help.figma.com/hc/en-us/articles/360049283914-Apply-and-adjust-stroke-properties
- https://help.figma.com/hc/en-us/articles/360041488473-Apply-effects-to-layers
- https://help.figma.com/hc/en-us/articles/360043042113-About-color-models
- https://help.figma.com/hc/en-us/articles/13402894554519-Export-formats-and-settings-for-static-designs
- https://help.figma.com/hc/en-us/articles/26584819173271-Layers-101-Get-started-with-layers
- https://help.figma.com/hc/en-us/articles/360041112614-Toggle-visibility-to-hide-layers
- https://help.figma.com/hc/en-us/articles/360041596573-Lock-and-unlock-layers
- https://help.figma.com/hc/en-us/articles/360040449713-Add-guides-to-the-canvas-or-frames
- https://help.figma.com/hc/en-us/articles/15023124644247-Guide-to-Dev-Mode-in-Figma
- https://www.figma.com/blog/making-the-move-to-ui3-a-guide-to-figmas-next-chapter/

**Blender**
- https://docs.blender.org/manual/en/latest/editors/properties_editor.html
- https://docs.blender.org/manual/en/latest/editors/outliner/interface.html
- https://docs.blender.org/manual/en/latest/editors/timeline.html
- https://docs.blender.org/manual/en/latest/editors/dope_sheet/introduction.html
- https://docs.blender.org/manual/en/latest/editors/dope_sheet/navigating.html
- https://docs.blender.org/manual/en/latest/editors/3dview/introduction.html
- https://docs.blender.org/manual/en/latest/interface/window_system/areas.html
- https://docs.blender.org/manual/en/latest/interface/window_system/regions.html
- https://docs.blender.org/manual/en/latest/interface/window_system/tabs_panels.html
- https://docs.blender.org/manual/en/latest/interface/controls/buttons/fields.html
- https://docs.blender.org/manual/en/latest/interface/controls/templates/color_picker.html
- https://docs.blender.org/manual/en/latest/editors/properties_editor.html
- https://developer.blender.org/docs/features/interface/screen/
- https://developer.blender.org/docs/release_notes/2.80/python_api/ui_api/

**Cavalry**(現行公式 docs は cavalry.studio。`cavalry.io` は parked page のため旧 docs は参照不可)
- https://cavalry.studio/docs/
- https://cavalry.studio/docs/user-interface/menus/window-menu/
- https://cavalry.studio/docs/user-interface/menus/window-menu/scene-window/
- https://cavalry.studio/docs/user-interface/menus/window-menu/scene-window/scene-tree/
- https://cavalry.studio/docs/user-interface/menus/window-menu/scene-window/time-editor/
- https://cavalry.studio/docs/user-interface/menus/window-menu/scene-window/timeline/
- https://cavalry.studio/docs/user-interface/menus/window-menu/attribute-editor/
- https://cavalry.studio/docs/user-interface/menus/window-menu/attribute-editor/control-rows/control-rows-types/
- https://cavalry.studio/docs/user-interface/menus/window-menu/attribute-editor/control-rows/control-rows-interaction/
- https://cavalry.studio/docs/user-interface/menus/window-menu/toolbar/
- https://cavalry.studio/docs/user-interface/menus/window-menu/viewport/
- https://cavalry.studio/docs/nodes/shapes/common-attributes/
- https://cavalry.studio/docs/nodes/shapes/text-shape/
- 実画面: https://nstudio.uk/ll-cavalry-interface/ ・ https://www.youtube.com/watch?v=1sgqQZhmKCI
