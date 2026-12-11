# Modular foundation — 最小契約の設計正本

[audit](audit.md) の比較に基づく決定。MF-01〜12(spec.md)を満たす最小の schema・API・配置を定める。実装比較で判明した不足は M02 以降で本書を更新する。過剰な汎用化(loader/ABI/marketplace)は行わない。

## 1. ParamDef — 型付き parameter 定義(MF-01)

parameter の意味正本。表示名・行番号・query string を識別に使わない。

```ts
type ParamType =
  | 'number' | 'integer' | 'percent' | 'angle' | 'distance'
  | 'vector2' | 'vector3' | 'color' | 'boolean' | 'choice'
  | 'text' | 'reference' | 'readout';

interface ParamDef {
  id: string;                    // 安定 ID。'<owner>.<instance>.<prop>' 形式
  type: ParamType;
  label?: string;                // 表示名はここにのみ存在
  unit?: string;                 // '%','px','°','dB','EV' 等。unitless は明示的に unit:null
  default: unknown;              // 型と一致必須
  precision?: number;            // 表示・入力の丸め
  range?: { min: number; max: number };   // number 系のみ
  step?: number;
  axes?: { id: 'x'|'y'|'z'; label: string }[];  // vector 系
  choices?: { id: string; label: string }[];    // choice
  editable: boolean;
  animatable: boolean;
  linkable?: boolean;            // vector の成分同期能力
  editor?: string;               // 標準以外の editor extension id(MF-07)
}
```

- 値は structured(`number`/`[x,y]`/`{r,g,b}` 等)で保持し、表示文字列は formatter の産物。parse は input commit 時の一操作に限定する
- group は `ParamGroupDef { id, label, surface?: boolean, params: ParamDef[] }`。surface は MF-04 の意味的面指定であり、表示名ではなく id で参照
- 検証: `validateParamDef(def)` が型/default/制約/choice 整合・duplicate id を拒否。未知型は readout へ落とさず登録拒否

## 2. Instance / Channel — 値と評価(MF-02/MF-05)

```ts
interface ParamInstance {
  defId: string;                 // ParamDef.id
  ownerId: string;               // layer/effect instance の安定 ID
  value: unknown;                // structured
  curve?: KeyframeCurve;         // animatable のみ
  state: { keyed: boolean; linked?: LinkSpec; overridden?: boolean };
}

interface ChannelId {            // Inspector/Timeline/Graph が共有する参照
  ownerId: string; propId: string; channel?: 'x'|'y'|'z'|null;
}
```

- `evaluateChannel(id, t)` が唯一の評価経路。Inspector の現在値・Timeline の bar 値・Graph の curve は全てここから得る。`p.v` 文字列や GRAPH_PROPS への名前照合を置かない
- 同期は `LinkSpec`({mode:'ratio'|'match'|'reference'|'parent', target:ChannelId})として値と独立した capability。on/off/非対応を区別し、同期変更は一操作として全投影へ反映。同期は編集操作(commit)の連動であり評価依存ではない — 切替は値・時刻・既存曲線を変更せず、`evaluateChannel` は link state を参照しない(B03b)
- keyframe/reset/選択は channel 操作として定義し、panel をまたいで同一結果になる

## 3. Row / field group — 表示契約(MF-03/MF-04)

```ts
interface RowSlots {
  label: string; keyAction?: 'stopwatch'|'link'|'reset';
  value: EditorNode;             // 型に応じた標準 editor
  axis?: 'x'|'y'|'z'; unit?: string; aux?: EditorNode[];
  status?: 'keyed'|'animated'|'readonly'|'disabled'|'invalid';
}
```

- host は `layoutMode: 'full'|'narrow'|'dense'` を宣言し、row renderer が mode に応じて意味的に再配置する。狭幅は label 省略や値縮小ではなく slot の段組変更
- numeric anchor は数値 glyph 右端で ≤1px。unit/axis/key/aux の有無で anchor を動かさない。固定予約は「その slot が存在する時だけ」ではなく group 内で一貫して確保する
- scalar numeric は単一 `NumberField` プリミティブ(scrub/入力/commit/cancel/reset/precision/range/state を内包)。vector・range・slider・color channel はこれを合成して成立させる。choice/toggle/text/color/reference/readout は独立 editor component
- 既存の `pvVec`/`pgVec` 二経路は本契約の一実装へ統合する(M05 で撤去)

## 4. Module — 独立機能(MF-06/MF-07)

```ts
interface FeatureModule {
  id: string;                    // 'effect.tint' / 'layer.text' 等
  kind: 'effect'|'layer'|'tool'|'command'|'panel-content';
  params?: ParamGroupDef[];
  capabilities: string[];        // 'inspector'|'timeline'|'graph'|'catalog' 等
  editors?: Record<string, EditorFactory>;   // 特殊 editor extension
  render?: { fallback?: 'readout' };         // 未登録時の局所 fallback
}
```

- built-in も `registerModule()` の同一経路を通る。registry は duplicate/invalid id を拒否
- effect/layer の追加は module 定義 + fixture + 登録のみ。host・generic renderer・他 module の変更を要求しない
- 特殊 editor(curve/gradient/path 等)は `editors` extension で追加し、標準の ID/value/command/state/layout/theme 契約に従う。未知 renderer は局所 fallback + 診断を返し、他機能を破壊しない

## 5. Panel / workspace — 構成契約(MF-08)

```ts
interface PanelDescriptor {
  id: string;                    // 'viewer'|'assets'|'inspector'|'timeline'|'graph'|'scopes'|'render-queue'|'review'
  content: FeatureModule | PanelContentModule;
  instances?: PanelInstance[];   // 同一 panel の複数配置
}
interface PanelInstance { id: string; placement: PlacementRef; viewState?: object; }
```

- shell(canvas/dockwin/workbench/deck)は `PanelDescriptor` と配置木を受け取り、panel content は配置・兄弟・topology を知らない
- 共有状態(channel 値・選択・時刻)と view-local 状態(zoom・scroll・展開)を分離。同一 panel を複数 instance で再利用可能
- panel 交換/除去は配置木の変更のみで成立し、他 panel の修正を要求しない

## 6. Command — 操作契約(MF-09)

```ts
interface CommandDef {
  id: string;                    // 'layer.hide' / 'prop.keyframe' 等
  target: ChannelRef | SelectionRef | PanelRef;
  enabled: (ctx) => boolean;     // 有効条件は一箇所
  run: (ctx) => void;
  projections: ('menu'|'toolbar'|'keyboard'|'context')[];
}
```

- menu/toolbar/keyboard/context menu は `CommandDef` の投影。label・状態・処理を各所で再定義しない
- 機能の登録/発見と配置を分離し、host への機能別 switch を作らない

## 7. Theme — role/token 契約(MF-10)

- role/token/primitive を `tokens.css` のみが定義し、機能 module は token のみを消費する。機能別の raw color/寸法/補正 selector を通常経路に置かない
- 意味のある局所可視化(scope・curve・作品 art)は theme と分離した領域として明示する
- 独立 theme は同一 definition/fixture で差し替え可能で、構造と操作を変えない

## 8. Catalog — 同一経路(MF-11)

- catalog は app と同一の registry・definition・renderer・操作部品から specimen を生成する。catalog 専用の同等実装や variant 条件分岐を持たない
- 比較履歴(旧 variant の再現)は隔離領域に限定し、current の renderer に二重経路を残さない

## 9. 移行順序と旧経路撤去

| 段階 | 内容 | 撤去対象 |
| --- | --- | --- |
| M02 | ParamDef/Instance/Channel + NumberField/Row renderer を確定し、Transform と Grade/Vignette で実証 | `p.v` 文字列値の structured 化(代表例) |
| M03 | FeatureModule registry + command registry + 特殊 editor 一例 + 追加/交換 challenge | `MENUS`/`cmi` の label command、手書き effect group |
| M04 | PanelDescriptor/host + 複数 instance + 独立 theme 差替 | stage 関数内の panel 直組み(該当 shell) |
| M05 | Inspector/Timeline/Graph/catalog/全 workspace の移行完了 | `pgVec`/`propValue`/`EC_UNITS`/`EC_PAIRS`/`inspPropParts`/`TL_PROP_KEYS`/`GRAPH_PROPS` 名前照合/catalog 手組み fixture/不要 variant override・関連 CSS・誤参照 |
| M06 | FR/SC/FC ledger・全画面 freeze・README/release notes | — |

各段階は依存順の ticket(#421〜#425)として統合し、M05 の移行・撤去を後続へ先送りしない。
