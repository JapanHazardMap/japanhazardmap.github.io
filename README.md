# Japan Hazard Map

Serverless, cloud-native open hazard & disaster prevention map viewer for all 1,892 municipalities in Japan — developed by **Japan Hazard Map Initiative**, featuring convenience-store ready PDF/image export, dual QR code stamping, manual parameter regeneration, and automatic GPS demo fallback.  
全国1,892市区町村のハザード・防災情報と小地域境界（MSAB-PD）を重ね合わせ、コンビニで印刷できるデジタルハザードマップ（PDF・高精細画像）としてそのまま出力できるサーバーレスWeb防災マップです（運営：**Japan Hazard Map Initiative**）。

🌐 **Live Site / 公開サイト**: https://japanhazardmap.github.io  
🔄 **Mirror Site / ミラーサイト**: https://kentakure.github.io/japanhazardmap/ _(Automatic fallback when primary origin is unreachable / 本家アクセス不能時のみ自動フォールバック)_  
📖 **Visual User Guide / 操作手順ビジュアルガイド（PC・スマホ対応）**: https://japanhazardmap.github.io/docs/guide/  
📚 **Documentation & Research Archive / 調査研究資料アーカイブ**: https://japanhazardmap.github.io/docs
🖼️ **Output Samples / コンビニ印刷用出力サンプル（PDF / PNG / JPEG / 再DL用QR）**: https://japanhazardmap.github.io/docs/samples/

- 🙏 **Acknowledgments / 謝辞（恩師・支援者アーカイブ）**: https://japanhazardmap.github.io/docs/acknowledgments/

---

## Overview / 概要

Japan Hazard Map converts open Japanese geospatial data (including MLIT National Land Numerical Information, GSI tiles, e-Stat, and Geolonia) into cloud-optimized vector tiles (PMTiles) and delivers them directly over static hosting (GitHub Pages) via HTTP Range requests — requiring zero backend servers, zero registration, and zero cost.  
Japan Hazard Map は、国土交通省「国土数値情報」をはじめとする公開オープンデータをクラウド最適化ベクタータイル（PMTiles）へ変換し、GitHub Pages 上から HTTP Range リクエストによって直接配信するWeb防災マップです。専用サーバーや会員登録は一切不要で、スマートフォン・PCから誰でも無料で閲覧・印刷できます。

---

## Background & Purpose / 開発の背景と目的

- **Assisting Individual Evacuation Plans (R=500m) & Business Continuity Plans (BCP, R=1km–3km) / 「個別避難計画」と「事業継続計画（BCP）」の策定・掲示支援**  
  Inspired by hands-on experience caring for an elderly family member living alone who could not climb stairs, Japan Hazard Map lets users print enlarged, custom-centered maps at any convenience store. It assists families, **care managers, and home helpers** in preparing practical **Individual Evacuation Plans** (`R=500m`), while also helping **businesses, retail stores, and care facilities** formulate and display **Business Continuity Plans (BCP)** (`R=1km–3km`)—verifying expected flood depths for vertical evacuation, surrounding rivers, and emergency transport roads (`N10`) without sending GPS data to any server.  
  足が悪く階段の昇り降りが困難な独居の高齢家族を実際に支えた経験から、自宅や事業所周辺を拡大してコンビニで大判印刷できる機能を備えました。ご家族や**ケアマネジャー・訪問介護員（ヘルパー）が要配慮者の「個別避難計画」（半径500m）を策定・共有する際のアシストツール**としてはもちろん、**事業所・店舗・福祉施設の「事業継続計画（BCP）」（半径1km〜3km）**において、想定浸水深（2階への垂直避難の要否）や周辺河川・緊急輸送道路を1枚に収めて施設内に掲示・共有する用途にも活用できます。

- **Reducing the Burden on SDF Personnel & National Defense Contribution / 災害派遣における自衛官の負担軽減と国防への貢献**  
  As natural disasters become more frequent and the international security environment grows more severe, household- and workplace-level readiness is increasingly vital. Promoting proactive Individual Evacuation Plans and BCPs during normal times prevents delayed evacuations and isolation, eases the heavy operational strain on Self-Defense Forces (SDF) disaster-relief units, deters malicious external agitation during post-disaster chaos, and indirectly contributes to national defense.  
  災害発生頻度の増加と厳しさを増す国際安全保障環境を見据え、平時からの「個別避難計画」や「事業継続計画（BCP）」の策定を推進することで、逃げ遅れや孤立を防ぎ、災害派遣で活動する自衛官の負担を軽減するとともに、発災時の混乱に乗じた悪意ある外部からの煽動を抑止し、間接的に国防にも貢献することを目指しています。

- **Customizing Map Scale for Daily Living & Operational Radius / 行動範囲・事業圏に合わせた見やすい縮尺の実現**  
  Standard municipal paper maps fit an entire city onto one sheet, making local streets and hazards hard to read—especially for seniors moving on foot or by electric wheelchair without a car, as well as workers, travelers, and local businesses in unfamiliar or cross-border areas. Custom scaling across 1,892 municipalities ensures clear visibility for each person's or facility's actual movement range.  
  官公庁配布のハザードマップは市区町村全域を1枚に収めたものが一般的であり、自家用車を持たず徒歩や電動車椅子で移動する高齢者や、土地勘のない勤務先・出張先にいる現役世代にとっては縮尺が小さすぎる課題がありました。全国1,892市区町村のデータを統合し、一人ひとりの行動範囲や事業所の周辺圏に合わせた見やすい倍率で市境・県境を越えて出力できる環境を提供します。

- **Addressing Shelter Disaster Risks (FY2016 Research) / 避難所自体の被災リスク確認と開発の原点**  
  FY2016 undergraduate research quantifying shelter locations across 15 municipalities in Shiga Prefecture revealed that many designated shelters and evacuation sites are located inside flood or landslide hazard zones—a risk later seen during the 2016 Kumamoto Earthquakes and the July 2020 Kyushu Floods. Overlaying shelter locations onto hazard layers—alongside explicit data vintage and source attribution—lets users verify both route safety and destination risks beforehand.  
  平成28年度（2016年度）の卒業研究（滋賀県内15市町の避難所立地調査）において、指定避難所や緊急避難場所そのものが浸水想定区域や土砂災害警戒区域内に立地しているケースが少なくないことが明らかになり、平成28年熊本地震や令和2年7月豪雨でも避難先施設の被災が深刻な課題となりました。本サイトではハザード情報と避難所・自然災害伝承碑等を重ね合わせ、印刷凡例に自動印字される原典機関名・基準年度とあわせて避難先自体の被災リスクまで事前に確認できます。
  - **Reference Research Archive / 開発の原点となった調査資料**: https://japanhazardmap.github.io/docs
  - **Step-by-Step Visual User Guide / 操作手順ビジュアルガイド（PC・スマホ対応）**: https://japanhazardmap.github.io/docs/guide/
  - **Output Samples / コンビニ印刷用出力サンプル（R=500m & R=3000m / 再DL用QR）**: https://japanhazardmap.github.io/docs/samples/

---

## Acknowledgments / 謝辞

This work is dedicated to the memory of two late mentors (**The Late Mr. Yasuhiro Sugihara** and **The Late Dr. Kotaro Nishizawa**) whose encouragement and support made this project and the FY2016 undergraduate research possible. Full tributes, archival photographs, and reference documents are published on the dedicated acknowledgments page:  
本プロジェクトおよび平成28年度卒業研究を支えてくださった恩師（**故 杉原康弘 先生**・**故 西澤弘太郎 先生**）への感謝と関連資料・記録アーカイブは、専用ページに掲載しています：

- **Dedicated Acknowledgments & Archival Records / 謝辞・記録アーカイブ（故 杉原康弘 先生 / 故 西澤弘太郎 先生）**: https://japanhazardmap.github.io/docs/acknowledgments/

---

## Viewer Modes & Endpoints / 公開ビューア構成

| Path / URL      | Mode (EN)                                      | モード名 (JA)               | Description / 機能概要                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| :-------------- | :--------------------------------------------- | :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **`/`**         | Main Hazard Viewer & Print Frame               | メインビューア              | Initial view centered at **Ando Station, Kashiwara City, Osaka** (`lat=34.581217, lng=135.626024`, spanning Kashiwara & Fujiidera). Features Prefecture/Municipality selection, 500m GPS search (auto-falling back to the Ando Station demo area if GPS is denied/unavailable), real-size A3/A4/B5 print frame preview, `【manual download parameters】` live preview sync, and post-export QR/URL share modal.<br>初期表示は**大阪府柏原市・安堂駅周辺**（柏原市域・藤井寺市域を横断）。都道府県・市区町村選択、「現在地周辺（半径500m）」検索（位置情報未許可・取得失敗時は安堂駅デモ地点へ自動フォールバック）、実寸印刷枠プレビュー、パラメータ手動入力からの赤枠プレビュー同期、出力完了後のQR/URL共有モーダルを搭載。                                                                                                                                                                                         |
| **`/dl/`**      | One-Tap Location PDF & Client API              | 現在地PDF即保存 & クエリAPI | Automatically exports an A3 Landscape (`R=500m` default; switchable across **500m / 1km / 2km / 3km** use-case presets, `S=A3L`) convenience-store PDF from current GPS location (auto-falling back to **Ando Station, Kashiwara City** if GPS is denied), or accepts `?lat=...&lng=...&R=...&S=...&datasets=...` query parameters. Includes scannable QR code generation & PNG download, one-click `【re-download parameters】` paste/form input, iOS Safari PDF viewer support, and LINE/in-app browser guidance.<br>現在地の位置情報から用途別プリセット（**500m：個別避難計画 / 1km：一般避難 / 2km：事業所BCP / 3km：広域BCP・帰宅困難対策**、A3横長）のコンビニ印刷用PDFを端末へ自動保存（位置情報未許可時は**柏原市・安堂駅デモ地点**を自動生成）。QRコード共有・PNG保存、`【re-download parameters】` の一括貼り付け・手入力再生成、iOS Safari向けPDF表示ボタン、LINE等のアプリ内ブラウザ検知ガイドを搭載。 |
| **`/print/`**   | Print & Export Mode                            | コンビニ印刷用出力          | Dedicated print & export workspace (`minZoom: 11`) with 6 paper presets (A3 / A4 / B5 Portrait & Landscape), resolution multiplier (`0.5x`–`4.0x`), PDF / PNG / JPEG export, active-only smart legends, metric scale bar, north arrow, dual QR codes, `【re-download parameters】` box, and manual parameter live frame sync.<br>**A3・A4・B5（縦・横 全6種類）**の実寸印刷枠（最小ズーム11制限）でプレビューし、枠内に実描画されている項目のみを抽出した凡例・縮尺・方角・デュアルQRコード・再DLパラメータ枠付きの PDF / PNG / JPEG を出力。パラメータ手動入力からの赤枠プレビュー同期にも対応。                                                                                                                                                                                                                                                                                                                   |
| **`/MSAB-PD/`** | Municipal and Small Area Boundary Polygon Data | 町丁・大字境界              | Dedicated viewer for nationwide town/cho-aza boundary polygons (MSAB-PD) with GPS demo fallback and a **Multi-Format Bulk Download Modal** (PMTiles, TopoJSON, GeoParquet, GeoPackage, Metadata) plus Node.js CLI command generator (`download-msab-pd.mjs`).<br>全国の小地域・町丁大字ポリゴン境界に特化した閲覧モード（現在地デモフォールバック対応）。PMTiles / TopoJSON / GeoParquet / GeoPackage / Metadata の**全フォーマット一括DLモーダル**と Node.js CLI コマンド生成機能を搭載。                                                                                                                                                                                                                                                                                                                                                                                                                          |
| **`/layers/`**  | All Layers Explorer                            | 全レイヤー切替              | Search, inspect, and toggle all published PMTiles layers across repositories with attribute display mode switching and one-click layer zoom.<br>公開されているすべての PMTiles レイヤーを横断検索・切替・個別ズームできる一覧ビューア（属性表記切替・一括解除対応）。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| **`/none/`**    | Simple Base Map                                | シンプル地図                | Lightweight GSI base map viewer (Pale, Standard, Seamless Photo, Blank) without hazard overlays.<br>ハザードレイヤーを重ねないシンプルな国土地理院背景地図モード。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |

- **Output Samples / コンビニ印刷用出力サンプル（PDF / PNG / JPEG / 再DL用QR）**: https://japanhazardmap.github.io/docs/samples/

---

## Client-Side Map Generation API / クライアントサイド地図自動生成API

You can trigger automatic map generation and download directly via URL query parameters on `/dl/` (or `/` and `/print/`):  
`/dl/`（および `/`・`/print/`）へ URL クエリ引数を渡すことで、指定座標・範囲・用紙サイズの地図データを自動生成して端末へ保存できます。

```text
https://japanhazardmap.github.io/dl/?lat=34.618756&lng=135.561704&S=A3L&R=500&fmt=pdf&datasets=ALL
```

- **`lat`, `lng`**: Center latitude & longitude in decimal degrees (up to 6 decimal places supported; extra decimals are rounded automatically) / 中心座標（10進緯度・経度、小数点第6位まで対応・第7位以上は自動丸め。例は柏原市・安堂駅）
- **`R`**: Guaranteed radius in meters from the center in all 4 cardinal directions (`4 * R²` m² area guaranteed; rounded to 100m units, default `500`) / 中心から東西南北への保証距離（100m単位のメートル値、既定値 `500`）
- **`S`**: Paper size & orientation (`A3P`, `A3L`, `A4P`, `A4L`, `B5P`, `B5L`; default `A3L`). Any extra paper aspect margin is filled with continuous map coverage extended East–West for landscape or North–South for portrait / 用紙サイズ・向き（`A3P`, `A3L`, `A4P`, `A4L`, `B5P`, `B5L`、既定値 `A3L`）。余白は横長なら東西方向、縦長なら南北方向へ延長した実地図で埋めます。
- **`fmt`** _(or `format`)_: Output format (`pdf` | `png` | `jpg` / `jpeg`, default `pdf`) / 保存形式（既定値 `pdf`）
- **Optional / オプション**:
  - `auto` (`1` | `0`, default `1`): Set `auto=0` on `/dl/` to open the share QR & manual parameter screen without starting an immediate download / `auto=0` を指定すると即時ダウンロードを行わず、共有QR・パラメータ手入力画面のみを開きます。
  - `scale` (`0.5`–`4.0`, default `1.5`): Output resolution multiplier / 出力解像度倍率
  - `legend` (`1` | `0`, default `1`): Stamp active layer legends in the bottom-left corner / 左下への凡例印字有無
  - `basemap` (`pale` | `std` | `seamlessphoto` | `blank`, default `pale`): Background GSI map style / 背景地理院地図の種類
  - `datasets`: Comma-separated dataset IDs or group aliases (`ALL`, `FLOOD`, `LANDSLIDE`, `RIVER`, `TORNADO`, `VOLCANO`, or `A31a,A33,A54`, etc.) to filter hazard layers (evacuation sites, shelters, natural disaster monuments, and emergency transport roads are overlaid automatically) / 表示するデータセットIDまたはカテゴリ別名のカンマ区切り指定（避難施設・伝承碑・緊急輸送道路は自動重ね合わせ）

---

## Print Output & Re-Download Features / 印刷紙面レイアウトと再発行機能

Exported files place compact metadata at the bottom-right corner so southern hazard zones remain unobstructed:  
出力ファイルでは、南側の被害想定区域を遮らないよう右下に再発行用データを集約しています。

- **Two QR Codes / 2種類のQRコード**
  - **Left QR**: Regenerates the identical map (`lat`, `lng`, `S`, `R`, `fmt=pdf`) via [Japan Hazard Map](https://japanhazardmap.github.io/dl/ 'Japan Hazard Map dl endpoint'), switching to the [Kentakure mirror](https://kentakure.github.io/japanhazardmap/dl/ 'Kentakure mirror dl endpoint') only if the main host cannot be reached.  
    左側の QR コードを読み取るだけで、同じ中心座標・半径・用紙サイズの PDF を再発行できます（通常は本家サイトを参照し、応答がない場合のみミラー側へ切り替わります）。
  - **Right QR**: Opens the main portal.  
    右側の QR コードはトップページへの案内用です。

- **Re-Download Parameter Block / 再発行パラメータ枠**
  - A compact block between both QR codes prints the JST timestamp and parameter values (`lat`, `lng`, `S`, `R`, `fmt`), letting anyone copy them via smartphone camera OCR or enter them on `/dl/`, `/`, or `/print/`:  
    左右の QR コードの間に日本時間（JST）の生成日時と設定値を印字しており、スマホのカメラ文字認識や各画面の入力欄から同じ地図を再現できます。

```text
Generated at 2026-12-27_18:00:00
【re-download parameters】
lat=34.581217
lng=135.626024
S=A3L
R=500
fmt=pdf
```

- **In-App Browser Notice / アプリ内ブラウザ案内**
  - When opened inside LINE, Instagram, X, Facebook, TikTok, or WeChat, `/dl/` displays a prompt to switch to Safari or Chrome, or long-press the QR code to save it.  
    SNS 等のアプリ内ブラウザで開いた場合は案内バナーを表示し、外部ブラウザでの起動や QR 画像の長押し保存を促します。

---

## Privacy & Local Execution / プライバシー保護とブラウザ内完結処理

- **EN**: **No Location Tracking** — Geolocation queries and map/PDF rendering execute entirely inside your browser. Coordinates are never sent to or stored on any server; if permission is declined, the viewer defaults to the public Ando Station demo spot in Kashiwara, Osaka (see `public/viewer/dl-app.js` and `public/viewer/citizen/citizen-geo.js`).
- **JA**: **位置情報の非送信・端末内完結** — 現在地の取得から地図・PDF の描画まで、すべての処理がご利用端末のブラウザ内だけで完結します。位置情報が外部サーバーへ送信・保存されることは一切なく、未許可時は柏原市・安堂駅周辺のデモ地点を表示します（実装は `public/viewer/dl-app.js` 等で公開しています）。

---

## Core Capabilities / 主な機能ハイライト

1. **Cross-Border Search Across 1,892 Municipalities / 全国1,892市区町村・自治体横断検索**
   - Search by prefecture and city, or load every municipality overlapping your GPS radius or red print frame at once (such as Kashiwara and Fujiidera around Ando Station), with bulk toggle and per-layer zoom buttons.  
     都道府県・市区町村ごとの選択に加え、現在地や赤い印刷枠に重なる複数自治体のデータを一括で読み込み、全表示・全解除や個別ズームを行えます。

2. **Fixed Z-Order Stacking & Frame-Filtered Legends / 自動描画順制御と実描画連動凡例**
   - Layers always stack in a fixed priority regardless of toggle order: evacuation sites and disaster monuments with 29 pictograms on top, emergency roads second, hazard polygons third, broad zones fourth, and town boundaries (`MSAB-PD`) at the bottom. Printed legends automatically list only symbols, layers, and depth/zone ranks visible inside the frame.  
     オンにした順番に関わらず、避難所や伝承碑のピクトグラム・ラベルを最前面、緊急輸送道路を2番目、各種ハザード面を3番目、町丁大字境界を最下層へ自動整列します。凡例も赤枠内に実際に描画されている項目だけを自動抽出して印字します。

3. **Convenience-Store Ready Export & Live Preview / コンビニ印刷対応出力と赤枠同期**
   - Supports 6 paper layouts (A3, A4, B5 portrait/landscape), `0.5x`–`4.0x` scale multipliers, PDF `/Title` metadata for iOS Safari, live preview sync from manual parameter inputs, and automatic stamping of legends, scale bar, north arrow, QR codes, and source credits.  
     A3・A4・B5（縦横6種）の実寸枠、0.5〜4.0倍の解像度設定、iOS Safari でのファイル名文字化け防止用 `/Title` メタデータ付与、パラメータ手入力からの赤枠プレビュー同期に対応しています。

4. **Unified Navigation, Use-Case Presets, Guides & Localized Popups / 統一メニュー・用途別プリセット・ガイド導線・属性表示切替**
   - Shares a responsive top bar across all endpoints featuring a unified **One-Tap Location PDF selector (`500m` / `1km` / `2km` / `3km`)**, quick Print Mode link, direct links to the **Visual User Guide (`/docs/guide/`)** and **Output Samples (`/docs/samples/`)**, an About modal covering background, data vintage/source lists (`catalog/sources.html`), and mentor acknowledgments, automatic mirror-host link rewriting, and 4 attribute label modes separating hazard fields from `MSAB-PD` town metadata.  
     全ページ共通の上部メニューに用途別の**「💾 現在地PDF即保存（500m / 1km / 2km / 3km 選択）」**・「🏪 コンビニ印刷用出力」・「📖 操作ガイド」・「🖼️ 出力サンプル」および「このサイトについて」解説モーダル（収録データ出典・基準年度一覧・恩師への謝辞を含む）を統合。地物クリック時の属性表示はハザード情報と町丁大字情報を整理した上で4種類の表記モードから選べます。

## System Design & Open Data / 技術構成とオープンデータ出典

### Architecture / 技術構成

- **Map Engine / 地図描画**: MapLibre GL JS (loaded via local wrapper with automatic vendor mirror failover)
- **Vector Tiles / タイル配信**: PMTiles served directly over HTTP Range requests with multi-mirror fallback
- **Client Export & QR / PDF・QR生成**: Dependency-free single-page JPEG-to-PDF encoder (`print-pdf.js`) and ISO/IEC 18004 QR matrix renderer via `qrcode-generator` (MIT)
- **Static Hosting / 配信基盤**: Distributed GitHub Pages repositories separating the viewer (`japanhazardmap.github.io`), visual guides & research archive (`docs`), cross-repo catalog index (`catalog`), shared vendor scripts (`lib`), and partitioned dataset repositories

### Data Attribution / 使用データ出典

- **Ministry of Land, Infrastructure, Transport and Tourism (国土交通省 国土数値情報)**: Designated Emergency Evacuation Sites (`P20`), Designated Shelters, Natural Disaster Monuments, Volcanic Evacuation Facilities, Multi-Stage Flood Inundation (`A53`), Flood Inundation (`A31a`), Tsunami (`A40`), Storm Surge (`A49`), Inland Water (`A51`), Sediment Disaster Hazard Areas (`A33`), Steep Slope Failure (`A47`), Landslide Prevention (`A46`), Sabo Areas (`A52`), Large-Scale Embankments (`A54`), Residential Development Regulation (`A56`), Disaster Risk Areas (`A48`), Tornadoes & Gusts (`A30b`), Emergency Transport Roads (`N10`), and Administrative Boundaries (`N03`)
- **Geospatial Information Authority of Japan (国土地理院 地理院タイル)**: Standard (`std`), Pale (`pale`), Seamless Photo (`seamlessphoto`), and Blank (`blank`) map tiles
- **e-Stat (政府統計の総合窓口 国勢調査小地域境界データ) & Geolonia (Geolonia 住所データ)**: Small-Area Boundary Polygons & Town/Cho-Aza Attributes (`MSAB-PD`)

---

## License & Trademarks / ライセンス・商標表記

- Viewer source code is released as open source; geospatial datasets remain subject to the terms of use of their respective providers (MLIT, GSI, e-Stat, Geolonia, etc.).  
  ビューアのソースコードはオープンソースとして公開されています。各地理空間データの利用条件は、各データ提供元（国土交通省・国土地理院・e-Stat・Geolonia 等）の規約に準拠します。
- `QR Code` is a registered trademark of DENSO WAVE INCORPORATED.
- © [Kenta Tanaka (Kentakure)](https://orcid.org/0009-0002-9565-6127) / [Japan Hazard Map Initiative](https://x.com/JapanHazardMap)
