# Design Brief — BENCH

## Product context
- Category: 映像制作ソフトウェアのコンセプトデザイン(実装ではなく設計提案)
- Primary user: 長尺自然科学ドキュメンタリーの編集者。1〜2 名の小規模チーム
- Usage context: 深夜の編集室。周囲は闇、作業面だけが発光する。長時間の集中作業
- Defining screen / interaction: 編集画面。左の素材表・中央の作業面・右の検査 rail・下の timeline が 1 枚のグリッドに収まり、工程(SELECT/EDIT/DEVELOP/MIX/REVIEW)によって中央の面だけが差し替わる。timecode 軸は常に下端の timeline が保持する

## Design intent
- Emotional register: 静謐、精密、職人の手仕事。派手さではなく「仕事が始まる」緊張感と集中
- Density: 高密度。1600×900 に program monitor・複数 track の帯・波形・scope・数値が同時に収まる。情報は削らず、階層とグリッドで整理する
- Visual character: 計測器としての正確さ。デジタルの UI だが、timecode・コマ・波形という「計測対象の物質性」を帯の描画に残す。装飾ではなく情報の形として

## References
- **DaVinci Resolve / Premiere Pro の既定レイアウト**: 左=素材、上=viewer 2 面、下=timeline、右=inspector という分割と、パネルの開閉による密度調整の考え方を学ぶ。skin・配色・個別パネル名はコピーしない
- **Kodak フィルムエッジプリント**: タイムコード・素材番号が縁に印刷される tradition。等幅フォントの縁テキストの位置づけを学ぶ。フィルムの物質的描写(スプロケット・パーフォレーション)は表現層に限定し、構造の前提にしない
- **暗室のセーフライト(アンバー)**: 単一の暖色光源が作業面だけを照らす環境。アクセントカラー #f0a83c の根拠
- **Linear の issue view**: コンパクトなタイポグラフィと pane 階層。UI テキストの密度と抑制を参考にする。ダーク palette や brand expression 自体はコピーしない

## Avoid
- **汎用 Web ダッシュボード**: カードグリッド・サイドパネル・フォーム・グラデーション背景。「AI Slop」的外観を排除する
- **既存 NLE の skin**: Resolve/Premiere/FCP/Avid のパネル配置・カラースキーム・ワークスペース構成を模倣しない。ベースラインは機能の下限として満たし、見た目は独自にする
- **スキューモーフィックの過剰**: フィルム・缶・カッターを「リアルに描きすぎる」と玩具化する。物質性はコマ・波形・timecode という情報の形に限定し、木目・金属・埃のような装飾的質感は使わない

## Color direction
- Default mode: dark(常時)
- Temperature / saturation: 低彩度。闇(#08080a〜#15151a)に、アンバー(#f0a83c)のアクセントのみ
- Accent strategy: アクセントは「光」と「現在位置」と「採用の印」だけに使う——playhead、選択状態、snap 候補、縁の書き込み。面の塗りには使わない
- Semantic constraints: 帯は常に暗い(黒に寄せた面)。明るいのはコマ(=映像)と発光する表示面だけ。`--reject` は不採用にのみ使い、「削除」と混同させない

## Typography direction
- Role split: timecode・素材番号・フレーム数は IBM Plex Mono(等幅・tabular)。UI の見出しと本文は Inter
- Density / scale: 小さく、密に。edge 印字 9px、ラベル 10px、本文 11px、timecode readout 13px、current timecode 20px(1 画面に 1 箇所だけ)
- Numeric / metadata requirements: timecode は tabular-nums 必須。`HH:MM:SS:FF` 11 文字幅で桁を揃える

## Component character
- Radius: ほぼ直角。panel 4px、monitor 枠 8px、帯 2px。それ以外は直角
- Elevation: 影は「物の重なり」だけに使う——帯が面に落とす柔らかい影、monitor 枠の沈み込み。装飾的な浮遊カード影は使わない
- Border strategy: ほぼ border なし。区切りは「闇」と「光」のコントラスト、または hairline(白 7%)で行う。選択は面の色変化ではなく境界と左端の縦線で示す
- Control density: 高い。JKL・I/O・rating・trim ハンドルが常に見える。操作対象の最小寸法は 24×24px

## Motion
- Level: 控えめ。機能的な動きだけ
- Where motion is useful: playhead の scrub 追従、帯の選択遷移、monitor の状態変化
- Where motion should be absent: UI クローム(ボタン・ラベル・panel)は静的。派手な transition は使わない

## Decisions made
- **工程をページにせず作業面だけを差し替える**: timecode 軸と選択状態を保ったまま、SELECT/EDIT/DEVELOP/MIX/REVIEW の中央面を切替える。理由: Resolve のページ制・Premiere の workspace 制が前提とする「状態の引き継ぎ」をなくすため
- **timeline を常設の最下段にした**: 工程が変わっても timecode 軸が消えない。理由: 編集の判断は常に「時間の上のどこか」に対して行われるため
- **グリッドを骨格にした**: B 素材表 248px / C 作業面 / D rail 300px / E timeline 全幅、上下 58:42。理由: プロ編集ソフトの共通分割(左=素材・上=viewer・下=timeline・右=inspector)を機能として満たしつつ、寸法を token で固定して再現性を持たせるため
- **アクセントを琥珀一点にした**: 複数の強調色を排し、光と現在位置と採用の印に限定した。理由: 闇の中で映像と操作対象だけが主役になる世界観を保つため
- **コマと波形を帯の中身にした**: 帯は箱ではなく、コマの列または波形として内容を直接見せる。理由: 「clip 名を見る」行為を「画を見る」行為に置き換えるため

## Explicitly unresolved
- S1 SELECT で同時に表示する deployment の本数(2 が基本か、4 まで扱うか)
- 縦 version の編集モデル(companion sequence か program 内の別 track か)
- 1280×800 未満の画面での対応範囲
