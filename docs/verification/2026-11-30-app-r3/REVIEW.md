# Review — design-system maturity pass(2026-11-30, round 3)

Issue #58 / branch `58` の成果物検証。

## 対象

- `mockups/css/ui.css` — TimelineRow の高さ契約を `h-g`=36 / `h-a`=48 / `h-v`=64 に固定し、layer-bar を行中央揃え・種別固定高(graphic 32 / audio 40 / video 56)に統一
- `mockups/app.html` — viewer を実際に構成されたモーショングラフィックスのタイトルシーケンス(FIELD NOTES: kinetic type + accent rule + lower-third + timecode)に置換。Animate preset のグラフ重複を解消(右カラムを Effect Controls に、グラフはタイムライン全面に一本化し軸ラベルを追加)
- `mockups/system.html` — カタログのタイムライン行も同一の高さ契約に更新
- `docs/concept/design-system.md` — §5.5「内部構造規約」を追加(Panel/TabStrip/PropertyRow/TimelineRow/Toolbar/Menu の構造ルールを正本化)

## 再現手順

```bash
scripts/mockups/capture.sh docs/verification/2026-11-30-app-r3
```

## 検証内容

### 幾何検証(DOM bounding box, 1600×900, app-composite)

- head 列と track 列の行高が完全一致: `[36,36,36,64,48]` vs `[36,36,36,64,48]`
- layer-bar 高さが行内に収まる: `[32,32,32,56,40]`(graphic≤36, video≤64, audio≤48)
- `scrollHeight=900`、overflow なし

### 独立画像レビュー — unverified

- `agent review run`: agy quota 枯渇(RESOURCE_EXHAUSTED、~104h後 reset)で verdict 未取得。stale single-flight lock は除去済み
- `agent task run` 代替経路: `claude.*` adapter は task run 非対応、`omp.*` は ambient credential / Herdr pane busy で起動失敗。`omp.kilo`/`omp.groq` は応答なしで timeout
- 結論: 本環境で現時点利用可能な画像認識レビュー経路はなく、**視覚品質の合格判定は保留**。幾何検証とコードレビューのみを根拠とし、合格扱いしない

## 残課題

- 実画像レビュー(agy quota 回復 or 別の画像対応エージェント経路の確立)が必須
- コンポーネントカタログの体系的グリッド再構成は未着手
- Figma/Blender/Cavalry 実画面の体系的参照は未実施(今回は構造規約の正本化まで)
