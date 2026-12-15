# Japan Hazard Map

Serverless, cloud-native open hazard & disaster prevention map viewer for all 1,892 municipalities in Japan — with direct convenience-store ready PDF/image export.  
全国1,892市区町村のハザード・防災情報と小地域境界を重ね合わせ、コンビニ印刷用PDF・高精細画像としてそのまま出力できるサーバーレスWeb防災マップです。

🌐 **Live Site / 公開サイト**: https://japanhazardmap.github.io/

---

## Overview / 概要

Japan Hazard Map converts Japanese open geospatial datasets (such as MLIT National Land Numerical Information) into cloud-optimized vector tiles (PMTiles) and delivers them directly over static hosting (GitHub Pages) via HTTP Range requests — requiring zero backend servers, zero registration, and zero cost.  
Japan Hazard Map は、国土交通省「国土数値情報」をはじめとする公開オープンデータをクラウド最適化ベクタータイル（PMTiles）へ変換し、GitHub Pages 上から HTTP Range リクエストによって直接配信するオープンソースの防災地図プラットフォームです。専用サーバーや会員登録は一切不要で、スマートフォン・PCから誰でも無料で閲覧・印刷できます。

---

## Viewer Modes & Endpoints / 公開ビューア構成

| Path / URL      | Mode (EN)                                      | モード名 (JA)               | Description / 機能概要                                                                                                                                                                                                                                                                                                  |
| :-------------- | :--------------------------------------------- | :-------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/`**         | Main Hazard Viewer                             | メインビューア              | Select Prefecture & Municipality, or search around current GPS location (500m radius), with real-size print preview & export.<br>都道府県・市区町村の選択や「現在地周辺（半径500m）」からの検索に加え、実寸印刷プレビュー・PDF出力に対応。                                                                              |
| **`/dl/`**      | One-Tap Current Location PDF & Client API      | 現在地PDF即保存 & クエリAPI | Automatically exports an A3 Landscape (`R=500m`, `S=A3L`) convenience-store PDF from current GPS location, or accepts `?lat=...&lng=...&R=...&S=...` query parameters.<br>現在地の位置情報から周辺500m（A3横長）のコンビニ印刷用PDFを端末へ自動保存。`?lat=...&lng=...&R=...&S=...` 引数による自動生成APIとしても動作。 |
| **`/print/`**   | Print & Export Mode                            | コンビニ印刷用出力          | Preview real-size A3 / A4 / B5 (Portrait & Landscape) frames and export high-res PDF / PNG / JPEG with auto-generated legends & attribution.<br>**A3・A4・B5（縦・横 全6種類）**の実寸印刷枠でプレビューし、凡例・出典付きの印刷用 PDF / PNG / JPEG を出力。                                                            |
| **`/MSAB-PD/`** | Municipal and Small Area Boundary Polygon Data | 町丁・大字境界              | Dedicated viewer for nationwide town/cho-aza boundary polygons (MSAB-PD) with bulk multi-format downloads.<br>全国の小地域・町丁大字ポリゴン境界に特化した閲覧モード（全フォーマット一括DL対応）。                                                                                                                      |
| **`/layers/`**  | All Layers Explorer                            | 全レイヤー切替              | Search, inspect, and toggle all published PMTiles layers across repositories.<br>公開されているすべての PMTiles レイヤーを横断検索・切替できる一覧ビューア。                                                                                                                                                            |
| **`/none/`**    | Simple Base Map                                | シンプル地図                | Lightweight GSI base map viewer without hazard overlays.<br>ハザードレイヤーを重ねないシンプルな背景地図モード。                                                                                                                                                                                                        |

---

## Client-Side Map Generation API / クライアントサイド地図自動生成API

You can trigger automatic map generation and download directly via URL query parameters on `/dl/` (or `/` and `/print/`):  
`/dl/`（および `/`・`/print/`）へ URL クエリ引数を渡すことで、指定座標・範囲・用紙サイズの地図データを自動生成して端末へ保存できます。

```text
https://japanhazardmap.github.io/dl/?lat=34.6937&lng=135.5023&R=500&S=A3L

```

- **`lat`, `lng`**: Center latitude & longitude in decimal degrees / 中心座標（10進緯度・経度）
- **`R`**: Guaranteed radius in meters from the center in all 4 cardinal directions (`4 * R²` m² area guaranteed; rounded to 100m units, default `500`) / 中心から東西南北への保証距離（100m単位のメートル値、既定値 `500`）
- **`S`**: Paper size & orientation (`A3P`, `A3L`, `A4P`, `A4L`, `B5P`, `B5L`; default `A3L`). Any extra paper aspect margin is filled with continuous map coverage extended East–West for landscape or North–South for portrait / 用紙サイズ・向き（`A3P`, `A3L`, `A4P`, `A4L`, `B5P`, `B5L`、既定値 `A3L`）。余白は横長なら東西方向、縦長なら南北方向へ延長した実地図で埋めます。
- **Optional / オプション**: `format` (`pdf` | `png` | `jpeg`, default `pdf`), `scale` (`0.5`–`3.0`, default `1.5`), `legend` (`1` | `0`, default `1`), `basemap` (`pale` | `std` | `seamlessphoto` | `blank`), `datasets` (comma-separated dataset IDs, e.g., `A31a,A33,P20`)

---

## Privacy & Client-Side Processing / プライバシー保護・位置情報の非記録

- **EN**: **Zero Location Logging & 100% Client-Side Execution** — All GPS coordinate lookups (`navigator.geolocation`) and map/PDF rendering run strictly inside your local web browser. Your current location is **never transmitted to, logged, or stored on any external server**. For complete transparency, please inspect our open-source code in this repository (`public/viewer/dl-app.js`, `public/viewer/print/print-api-engine.js`, etc.).
- **JA**: **位置情報の非記録・完全ブラウザ内処理** — 現在地（GPS座標）の取得およびハザードマップPDF/画像の生成処理は、すべてご利用端末のブラウザ内（クライアントサイド）で完結します。取得した位置情報が**外部サーバーへ送信・記録・保存されることは一切ありません**。挙動の詳細は本リポジトリの公開ソースコード（`public/viewer/dl-app.js`、`public/viewer/print/print-api-engine.js` 等）をご覧ください。

---

## Key Features / 主な機能ハイライト

### 1. Nationwide 1,892 Municipalities & Area Batch Search / 全国1,892市区町村対応・周辺一括検索

- **EN**: Filter by Prefecture/Municipality, or automatically detect and load all overlapping municipalities within the map's print frame or GPS radius.
- **JA**: 都道府県・市区町村からの絞り込みに加え、現在地周辺や印刷枠内に含まれる隣接自治体のレイヤーを一括検索し、「全表示」「全解除」ボタンでワンクリック切替できます。

### 2. Automatic Z-Order Layer Priority / 視認性を守る描画優先順位（Zオーダー）自動制御

- **EN**: Regardless of the order in which layers are toggled on, MapLibre rendering order is automatically enforced so critical landmarks and labels are never hidden:
  1. **Top (Points & Labels)**: Designated Emergency Evacuation Sites, Shelters, Natural Disaster Monuments
  2. **2nd (Lines)**: Emergency Transportation Roads & network layers
  3. **3rd (Hazard Polygons)**: Multi-stage Flood Inundation Areas, Tsunami & Sediment Disaster Zones
  4. **Bottom (Administrative Boundaries)**: Small-Area / Town Boundaries (MSAB-PD) and town labels
- **JA**: どの順番でレイヤーをオンにしても重要な施設名や災害リスクが隠れないよう、描画順序を自動整列します（最上位: 避難所・伝承碑ポイント＆ラベル → 2位: ライン → 3位: ハザードポリゴン → 最下位: 町丁・大字境界）。

### 3. Convenience-Store Ready Print Export (`/print/` & `/dl/`) / コンビニ印刷対応・実寸PDF/画像出力

- **EN**: Supports 6 paper presets (A3, A4, B5 in Portrait/Landscape), configurable resolution scale (`0.5x`–`4.0x`), and automatic legend, scale bar, QR code, and data-source stamping for immediate printing at convenience store multi-function copiers.
- **JA**: A3・A4・B5（縦長・横長）の実寸枠と解像度倍率（0.5〜4.0倍）を指定して PDF / PNG / JPEG を生成。重ね合わせたレイヤーの凡例・縮尺バー・QRコード・出典が自動印字されるため、家庭や地域の防災マップとしてそのまま印刷・配布できます。

### 4. Unified Responsive Topbar & Attribute Localization / 統一トップバー・レスポンシブUI・属性表記切替

- **EN**: Consistent top navigation bar across all viewer modes with one-tap quick actions (`Save Current Location PDF` & `Print Output`), collapsible drawers with sticky headers, iOS Safari safe-area clearance, and attribute popup formatting modes (Japanese with codes, Japanese only, bilingual, or raw attribute codes).
- **JA**: 全モード共通の統一トップバーに「💾 現在地PDF即保存」「🏪 コンビニ印刷用出力」のクイックアクションボタンを配置。スマホ縦画面（iOS Safari セーフエリア対応）からPCまで快適に操作でき、地物クリック時の属性ポップアップは「コード＋日本語」「日本語のみ」「日英併記」「コードのみ」の切替に対応しています。

---

## Architecture & Data Sources / 技術構成とオープンデータ出典

### Architecture / 技術スタック

- **Map Rendering / 地図描画**: MapLibre GL JS
- **Tile Format / タイル形式**: PMTiles (Serverless HTTP Range delivery)
- **Hosting & Catalog / 配信・カタログ基盤**: Distributed GitHub Pages architecture separating the web viewer (`japanhazardmap.github.io`), cross-repo catalog index (`catalog`), and size-partitioned PMTiles repositories.

### Data Sources & Attribution / 使用データ・出典

- **MLIT National Land Numerical Information (国土交通省 国土数値情報)**: Designated Emergency Evacuation Sites, Designated Shelters, Natural Disaster Monuments, Multi-stage Flood Inundation Areas, etc.
- **Geospatial Information Authority of Japan (国土地理院 地理院タイル)**: Standard Map, Pale Map, Seamless Photo.
- **e-Stat (政府統計の総合窓口 国勢調査小地域境界データ) & Geolonia (Geolonia 住所データ)**: Small-Area Boundary Polygons & Town/Cho-Aza Attributes (`MSAB-PD`).

---

## License / ライセンス

- Viewer source code is released as open source. Geospatial datasets follow the terms of use of their respective providers (MLIT, GSI, etc.).
- ビューアのソースコードはオープンソースとして公開されています。各地理空間データの利用条件は、各データ提供元（国土交通省・国土地理院等）の規約に準拠します。
