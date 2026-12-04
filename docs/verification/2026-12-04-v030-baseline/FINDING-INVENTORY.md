# v0.3.0 baseline finding inventory

対象は Issue #395 / T01。基準は tag `v0.2.0` の公開 mockup で、`release-0-3-0` head (`9a2ee51`) では `mockups/` に差分がないことを `git diff --name-only v0.2.0..HEAD -- mockups` で確認した。正本は `docs/concept/visual-control-redesign/spec.md` と `acceptance.md`。

## 固定条件と証跡

- 画像: Playwright Chromium (`channel=chrome`)、`deviceScaleFactor=1`、browser default font、zoom 100%、`load` + 350ms 待機、lossless WebP。
- 基準 viewport: 1600×900。代表状態として 1280×720 と 1920×1080 を含む。
- surface: `app.html` の composite / animate / finish / review、`index.html`、`system.html` catalog、および composite の expanded / project item / time unit 状態。
- manifest: [manifest.json](manifest.json)
- 全景・状態画像: [shots/](shots/)
- 原寸 crop: [crops/](crops/)
- DOM / computed style / geometry: [dom-audit.json](dom-audit.json), [dom-detail.json](dom-detail.json), [geometry-facts.json](geometry-facts.json), [geometry-check.txt](geometry-check.txt)

`after/` は存在しない。この inventory は before evidence であり、T02 以降の候補比較が同じ fixture を再利用するための固定点である。

## Coverage

| Surface | State / viewport | Evidence |
| --- | --- | --- |
| index | full page, 1600×900 | `shots/index.webp` |
| system catalog | viewport + full page, 1600×900 | `shots/system.webp`, `shots/system-full.webp`, `shots/states/catalog-1600.webp`, `crops/catalog-*.webp` |
| app composite | default, 1600×900 / 1280×720 / 1920×1080 | `shots/states/composite-{1600,1280,wide-1920}.webp`, `dom-*.json` |
| app composite | expanded timeline, project item, frames / count / feet units | `shots/states/composite-{expanded,project-interview,unit-frames,unit-count,unit-feet}-1600.webp` |
| app animate / finish / review | default, 1600×900 | `shots/states/{animate,finish,review}-1600.webp`, `shots/app-*.webp` |
| geometry | 16 stages (app 4 workspace, catalog, layer/state variants) | `geometry-facts.json`, `geometry-check.txt` |

## Findings

V030-B-001〜V030-B-010 は所有者指摘に対応する baseline 欠陥、V030-B-011 は検出・受入の抜けを示す。機械判定は rendered DOM / computed style / geometry に限定し、色彩の美観・情報階層・操作 affordance の質・topology の表現力・所有者受入は V/S/O に残す。

| Finding | FR | Surface / state / viewport | Observation | Expected | Evidence | Type |
| --- | --- | --- | --- | --- | --- | --- |
| V030-B-001 | FR-01 | app 4 workspace / catalog / 1600×900 | rendered UI は dark neutral surface と `rgb(122,162,255)` 系 accent を共有する。selected project row は `rgba(122,162,255,0.45) 0 0 0 1px inset`、active tab は inset highlight、selected layer bar は `1px solid rgb(122,162,255)`、Scale の `pv-link` は linked 状態を同色で示す。Project の分類色は `.label-bar` の 7 色で、catalog は token hierarchy を持つが、作品・操作・選択・focus の色役割は実画面で分離されていない。 | 背景・面・文字・機能色を役割から再構成し、作品と UI の色を分ける。色相は比較根拠で決め、既存青系 token の微調整で完了しない。 | `dom-detail.json` (`composite-1600`, `catalog-1600`), `crops/catalog-tokens.webp`, `crops/catalog-label-colors.webp`, `shots/states/composite-1600.webp`, `shots/system-full.webp` | V + partial M |
| V030-B-002 | FR-02 | app composite / review / catalog / 1600×900, 1280×720, 1920×1080 | selected project row、selected timeline head、selected layer bar、catalog の selected specimen に色付きの inset shadow / border / pseudo / accent bar が残る。例: project row は inset shadow に加えて `::before` が `rgb(122,162,255)`・幅 2px、layer bar は四辺 `1px solid rgb(122,162,255)`。 | Project / Timeline / bar / catalog / queue の selected・unselected・hover・focus を比較し、装飾選択枠と選択 rail をゼロにする。focus-visible、canvas bounding box、操作 handle は機能として区別する。 | `dom-detail.json` (`projectRows`, `headRows`, `trackRows`), `dom-audit.json`, `crops/composite-1600-selected-project-row.webp`, `crops/composite-1600-selected-timeline-row.webp`, `crops/catalog-timeline.webp` | M + V |
| V030-B-003 | FR-06 | app composite / review / 1600×900, 1280×720, 1920×1080 | 全 project row が左端に `.label-bar` を持つ。実測は `x=26, w=3, h=36` の細い縦線で、7 row がそれぞれ別色 (`rgb(143,176,232)`, `rgb(232,138,160)`, `rgb(192,154,232)`, `rgb(143,208,160)`, `rgb(232,176,106)`, `rgb(127,208,216)`, `rgb(224,208,106)`) を使う。selected row では分類色と選択 accent が同じ左側領域で競合する。 | 分類 rail を既定手段から廃止し、色面・小記号・ラベル/フィルタ等を比較する。色なしでも分類・選択・種別を区別でき、分類の編集/検索経路を残す。 | `dom-detail.json` (`composite-1600.projectRows[].labelBar`), `crops/composite-1600-project-panel.webp`, `crops/catalog-project-panel.webp`, `crops/catalog-label-colors.webp` | M + V |
| V030-B-004 | FR-05 | app composite / project item / 1600×900, 1280×720, 1920×1080 | project panel の 7 row はすべて thumb + `fname` + `fmeta` (`QuickTime · 1.8 GB · 00:02:14` 等) を常設する。同じ素材情報は statusbar の `Selection: Text — Title`、右 panel の Project Item / Info、timeline footer の timing readout にも分散して現れる。 | 素材名・種類・階層・プレビューを主構造にし、詳細は選択・Info・開示へ移す。list/grid は実物比較で決め、二重常設と切れたメタデータ行を既定にしない。 | `dom-detail.json` (`composite-1600.projectRows`, `statusItems`, `footerItems`), `crops/composite-1600-project-panel.webp`, `crops/composite-project-interview-1600-right-panel.webp`, `shots/states/composite-project-interview-1600.webp` | V + S |
| V030-B-005 | FR-07 | app composite / animate / review / 1600×900 | timeline footer は `Switches` / `Transfer` / `Timing` の active button と、`Title 0.6–3.4 · 2.8 · 100%`、`Frame Render Time: 13ms`、`Work Area 0:00:00:12–0:00:03:06`、`Duration 0:00:04:00` を常設する。statusbar も timecode・fps・解像度・Preview・Quality・EC closed・Cache ready・Selection を並べる。 | 旧常設項目を用途別に棚卸しし、Info・hover/focus・選択時詳細・文脈操作へ再配置する。既定画面の占有幅と常設項目数を減らし、重要な error/progress は隠さない。 | `dom-detail.json` (`footerItems`, `statusItems`), `dom-audit.json` (`statusbarTexts`, `timelineFooterTexts`), `crops/composite-1600-timeline.webp`, `crops/composite-1600-statusbar.webp`, `crops/animate-1600-statusbar.webp` | M + S |
| V030-B-006 | FR-08 | app composite / units / catalog / 1600×900, 1280×720, 1920×1080 | ruler major label は `0:00:00:00` から `0:00:04:00` まで同じ長い timecode を 1 秒ごとに繰り返す。viewer/statusbar は `0:00:01:20` を重複表示し、unit 変更でも frames (`50f`)、count (`00050`)、feet (`0003+02`) の長い表記が statusbar と footer に残る。footer は `0.6–3.4`、work area は timecode、duration は timecode と単位が混在する。 | 目盛・現在時間入力・範囲・素材尺・frame 精度を別役割にし、目盛は zoom/unit に適応した短縮表記、精密入力は必要な場所へ集約する。frame/fps/時刻の正確さは保持する。 | `dom-detail.json` (`rulerGroups`, `timecodes`, `statusItems`, `footerItems`), `dom-audit.json` (`rulerMajorLabels`, `viewerTimecodes`), `crops/composite-unit-{frames,count,feet}-1600-timeline.webp`, `crops/composite-unit-{frames,count,feet}-1600-statusbar.webp` | M + V |
| V030-B-007 | FR-03 | app composite / animate / catalog / 1600×900 | property row の value union end は多くが `x=1588` だが、実際の数値・単位・補助 icon の ink edge は揃っていない。Rotation/Opacity の unit は `x=1584` まで、vector の X/Y 数値は `1509` / `1568` まで、linked Scale は `.pv-link` が `x=1565–1585` を占め Y unit end `1568` と重なる。Fill の eyedrop は `x=1573–1584`。Font/Size の pair cell は `1446` / `1588`。stopwatch・link・unit・eyedrop・keyed/read-only の有無が trailing zone を共有し、固定 semantic slot になっていない。 | 同じ alignment group では任意要素の有無で値の基準点・行高を変えず、対応座標差を ≤1 CSS px にする。単位・同期・keyframe・補助操作は独立 slot とし、意味の異なる control を無理に同幅化しない。 | `dom-detail.json` (`propRows[].slots`, `valueEnd`), `geometry-facts.json` (`props`, `axisCols`, `propBlocks`), `crops/composite-1600-right-inspector.webp`, `crops/catalog-property-rows.webp` | M + V |
| V030-B-008 | FR-04 | app 4 workspace / catalog / 1600×900 | control は button・icon-button・segmented・tab・select・input・property value (`pv-num` / `pv-vec` / `pv-choice` / `pv-text` / `pv-color` / `pv-read`)・stopwatch・link・eyedrop・graph channel・menu item に分散する。composite は 69 buttons / 24 icon-btn / 6 seg buttons / 3 tabs / 1 input / 10 prop values / 10 stopwatches / 1 vec link / 1 eyedrop / 35 menu items、catalog は 109 buttons / 35 icon-btn / 14 seg buttons / 7 tabs / 4 selects / 22 inputs / 46 prop values / 46 stopwatches / 2 vec links / 2 eyedrops / 49 menu items。静止時の affordance、hover/pressed/selected/disabled/focus/keyed/read-only/error の区別は catalog specimen に分かれているが、実画面の操作族としては統一されていない。 | 操作の意味から control family を再設計し、静止時 affordance と全 state を catalog specimen と実画面で一致させる。枠・pill・小面の反復や二重 chrome を既定にしない。 | `dom-detail.json` (`controlCounts`), `crops/catalog-buttons.webp`, `crops/catalog-inputs.webp`, `crops/catalog-select-segmented.webp`, `crops/catalog-property-rows.webp`, `shots/system-full.webp` | M + V |
| V030-B-009 | FR-10 | app composite / review / catalog / 1600×900, 1280×720, 1920×1080 | timeline head width は 320px で固定。layer head は twirl/icon/name の後に `.ops` (6 opcol + separator) と `.xops` (4 opcol) を常設し、selected Title では name `x=275–372`、ops `x=374–479`、xops `x=485–552`。group/prop row は `pwatch`/`pname`/`pval` を持ち、低頻度の parent/matte/transform state も同じ列幅を消費する。 | 頻度・対象・階層・時間対応で layer identity/操作列の配置を比較し、頻用操作は素早く、低頻度操作は開示可能にする。head/track の行対応と時刻一致は保持する。 | `dom-detail.json` (`headRows`, `trackRows`), `dom-audit.json` (`headWidth`), `geometry-facts.json` (`head`, `track`, `tlHead`, `tlCorner`), `crops/composite-1600-timeline.webp`, `crops/catalog-timeline.webp` | M + V |
| V030-B-010 | FR-09 | app composite / animate / finish / review / 1600×900, 1280×720, 1920×1080 | 現行は左 project rail・中央 viewer/timeline・右 inspector・下 timeline/statusbar の固定 shell。composite/animate/review は timeline 高さ 364/340/320、finish は timeline を scopes + render panel に置き換える。作品面と chrome の面積配分、panel 間の関係、将来の複数 view への拡張性は一つの構成に固定されている。 | 平面/canvas型と dock/window型を同一 fixture/viewport の実寸案で比較し、配置・面の関係・余白・密度・操作到達性から ADR で選択する。角丸や配色だけの変更、Figma 外観の模倣では不可。 | `dom-detail.json` (`panels`), `shots/app-{composite,animate,finish,review}.webp`, `shots/states/composite-{1600,1280,wide-1920}.webp`, `crops/composite-1600-{project-panel,timeline,right-panel,viewer,statusbar}.webp` | V + S (T02 unresolved) |
| V030-B-011 | FR-11 | 全 surface / state / viewport | coverage は app 4 workspace、index、system catalog、composite expanded/project item/unit states、1600×900 基準 + 1280×720 + 1920×1080 を含む。一方で `geometry-check` は v0.2.0 contract で PASS したが、所有者が差戻した色・選択枠・情報配置・操作構造・timecode・topology の問題は旧 contract の対象外または美観/意味判断である。過去の独立 review が v0.1.0/v0.2.0 を PASS/approve とした事実は免除根拠にしない。 | 全 current route/state の coverage 表、独立画像 review、再現可能な finding と解決証跡を揃え、機械検出と画像/意味判断を分ける。未知の欠陥も登録可能にし、既存検査の allowlist を旧欠陥へ合わせて拡大しない。 | 本書, `manifest.json`, `geometry-check.txt`, `dom-*.json`, `shots/`, `crops/` | coverage |

FR-12 は baseline finding ではない。`docs/concept/visual-control-redesign/future-concepts.md` の全 ID は未決の将来構想として保持し、今回の release close や現行画面への実装済み扱いに巻き込まない。引継ぎは T07 で確認する。

## Detector coverage and limits

- `geometry-check.txt` は v0.2.0 contract に対して PASS (`all structural contracts hold`)。16 stage の head/track/ruler/prop/tab/body 等の座標・個数を `geometry-facts.json` に保存した。これは旧契約の構造整合だけを示し、FR-01〜FR-11 の所有者受入を示さない。
- `dom-audit.json` / `dom-detail.json` は visible DOM・computed style・rect・pseudo・control count・status/footer/ruler/timecode text を保存する。selector と集計は baseline 固定用であり、v0.3.0 の新契約を先取りしない。
- `ui-slop-review` / `visual-review` は候補評価の手段として残すが、今回の baseline では「旧版を PASS とした」ことを証拠価値にしない。美観・階層・affordance・topology・所有者受入は T02/T08 の実画像 review と owner acceptance に残す。
- 機械判定不能として分離したもの: 色の調和と AI Slop 感、情報階層の読みやすさ、control の affordance 品質、PROJECT list/grid の優劣、時間表示の認知負荷、topology の表現力と将来拡張性、所有者の視覚方向受入。

## T02 へ渡す未解決論点

- topology: 平面/canvas型と dock/window型のどちらを軸にするか。少なくとも二つの実寸統合案を同じ fixture/viewport で比較し、配置・面積・動線・拡張性を評価する必要がある。
- theme: 既存青系の微調整ではなく、surface/ink/semantic/selection/focus/作品色の役割系をどう再構成するか。採用根拠は同条件の全景比較で示す。
- PROJECT: list と grid のどちらを主構造にするか、分類を色 rail 以外でどう表すか、詳細をどの開示経路へ移すか。
- time: ruler・現在時刻入力・範囲・素材尺・frame 精度をどう分離し、短縮表記と精密入力の境界をどこに置くか。
- layer controls: head 320px 内で頻用操作と低頻度操作をどう開示し、title/track/key との対応を保つか。
