# Japan Hazard Map

Serverless, cloud-native open hazard & disaster prevention map viewer for all 1,892 municipalities in Japan — developed by **Japan Hazard Map Initiative**, featuring direct convenience-store ready PDF/image export, dual QR code stamping, and automatic GPS demo fallback.  
全国1,892市区町村のハザード・防災情報と小地域境界を重ね合わせ、コンビニ印刷用PDF・高精細画像としてそのまま出力できるサーバーレスWeb防災マップです（運営：**Japan Hazard Map Initiative**）。

🌐 **Live Site / 公開サイト**: https://japanhazardmap.github.io/  
🔄 **Mirror Site / ミラーサイト**: https://kentakure.github.io/japanhazardmap/ _(Automatic fallback when primary origin is unreachable / 本家アクセス不能時のみ自動フォールバック)_  
📚 **Documentation & Research Archive / 調査研究資料アーカイブ**: https://japanhazardmap.github.io/docs/

---

## Overview / 概要

Japan Hazard Map converts open Japanese geospatial data (including MLIT National Land Numerical Information) into cloud-optimized vector tiles (PMTiles) and delivers them directly over static hosting (GitHub Pages) via HTTP Range requests — requiring zero backend servers, zero registration, and zero cost.  
Japan Hazard Map は、国土交通省「国土数値情報」をはじめとする公開オープンデータをクラウド最適化ベクタータイル（PMTiles）へ変換し、GitHub Pages 上から HTTP Range リクエストによって直接配信するWeb防災マップです。専用サーバーや会員登録は一切不要で、スマートフォン・PCから誰でも無料で閲覧・印刷できます。

---

## Background & Purpose / 開発の背景と目的

- **Reducing the Burden on SDF Personnel & Strengthening Preparedness / 災害派遣における自衛官の負担軽減と平時の備え**  
  As natural disasters become more frequent and global security conditions grow more complex, household-level readiness is increasingly vital. Delayed evacuations among older adults or residents needing assistance place heavy operational strain on Self-Defense Forces (SDF) disaster-relief teams. Spreading proactive **Individual Evacuation Plans (個別避難計画)** during normal times helps prevent people from being left behind, eases the burden on deployed SDF personnel, and reduces societal vulnerabilities during major emergencies.  
  近年、自然災害の頻発化・激甚化が進むとともに、日本を取り巻く世界規模の社会・安全保障環境も厳しさを増しています。逃げ遅れや孤立を防ぐ平時からの備えを普及させることは、人命を守るだけでなく、**災害派遣で最前線に派遣される自衛官の負担を軽減**し、大規模災害時の社会的な隙や混乱を防ぐことにも直結します。

- **Assisting Caregivers & Mobility-Impaired Older Adults / 介護現場と要介護者の避難支援**  
  Inspired by hands-on experience caring for an elderly family member living alone who could not climb stairs, Japan Hazard Map lets users print enlarged, custom-centered maps (such as a 500m radius) at any convenience store. It is designed to help families, **care managers, and home helpers** create and share practical Individual Evacuation Plans—checking expected flood depths to decide whether to evacuate early or shelter in place.  
  足が悪く階段の昇り降りが困難な独居の高齢家族を実際に支えた経験から、自宅周辺（半径500mなど）を拡大してコンビニで大判印刷できる機能を備えました。ご本人やご家族はもちろん、**ケアマネジャーや訪問介護員（ヘルパー）などの介護・福祉関係者が、利用者の「個別避難計画」を策定・共有する際のアシストツール**として活用されることを目指しています。

- **Customizing Map Scale for Daily Living Radius / 行動範囲に合わせた見やすい縮尺の実現**  
  Standard municipal paper maps fit an entire city onto one sheet, making local streets and hazards hard to read—especially for seniors moving on foot or by electric wheelchair without a car, as well as workers and travelers in unfamiliar areas. Custom scaling ensures clear visibility for each person's actual movement range.  
  官公庁配布のハザードマップは市区町村全域を1枚に収めたものが一般的であり、自家用車を持たず徒歩や電動車椅子で移動する高齢者や、土地勘のない勤務先・出張先にいる現役世代にとっては縮尺が小さすぎる課題がありました。一人ひとりの行動範囲に合わせた見やすい倍率で出力できる環境を提供します。

- **Addressing Shelter Disaster Risks (FY2016 Research) / 避難所自体の被災リスク確認と開発の原点**  
  FY2016 undergraduate research revealed that many designated shelters and evacuation sites are located inside flood or landslide hazard zones—a risk later seen during the 2016 Kumamoto Earthquakes and the July 2020 Kyushu Floods. Overlaying shelter locations onto hazard layers lets users verify both route safety and destination risks beforehand.  
  平成28年度（2016年度）の卒業研究において、指定避難所や緊急避難場所そのものが浸水想定区域や土砂災害警戒区域内に立地しているケースが少なくないことが明らかになり、平成28年熊本地震や令和2年7月豪雨でも避難先施設の被災が深刻な課題となりました。本サイトではハザード情報と避難所等を重ね合わせて表示することで、避難先自体の被災リスクまで含めた事前の確認を可能にしています。
  - **Reference Research Archive / 開発の原点となった調査資料**: https://japanhazardmap.github.io/docs/

---

## Acknowledgments / 謝辞

This work is dedicated to the memory of two late mentors whose encouragement and support made it possible:  
本システムの開発にあたり、生前温かく見守り、励まし続けてくださった二人の恩師へ心より感謝と哀悼の意を表します。

- **The Late Mr. Yasuhiro Sugihara / 故 杉原康弘 先生** ([Reference / 広報ひの 2008年7月号](https://www.town.shiga-hino.lg.jp/cmsfiles/contents/0000000/785/no.576-13.pdf))  
  _(Former member of the JGSDF 1st Airborne Brigade; former President of the Keiji Branch, All Japan Airborne Comrades Association)_  
  _(元陸上自衛隊 第1空挺団隊員 / 元全日本空挺同志会 京滋支部長)_  
  Who warmly encouraged my undergraduate research on hazard maps and evacuation shelters until his passing during my senior year.  
  大学在学中の卒業研究（ハザードマップと避難所立地に関する調査）の最中にご逝去されるまで、研究と志を温かく応援してくださいました。

- **The Late Dr. Kotaro Nishizawa / 故 西澤弘太郎 先生**  
  _(Former Director, Nishiumeda Kokoro to Karada no Clinic)_  
  _(元 西梅田こころとからだのクリニック 院長)_  
  Who continuously supported and encouraged my ongoing disaster-prevention research and the development of this system after graduation.  
  大学卒業後も、防災研究の継続と本システムの構築に向けた取り組みを常に励まし、支えてくださいました。

---

## Viewer Modes & Endpoints / 公開ビューア構成

| Path / URL      | Mode (EN)                                      | モード名 (JA)               | Description / 機能概要                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| :-------------- | :--------------------------------------------- | :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`/`**         | Main Hazard Viewer                             | メインビューア              | Initial view centered at **Ando Station, Kashiwara City, Osaka** (`lat=34.581217, lng=135.626024`, spanning Kashiwara & Fujiidera). Select Prefecture/Municipality or search around current GPS location (500m radius, auto-falling back to the Ando Station demo area if GPS is denied/unavailable), with real-size print preview & export.<br>初期表示は**大阪府柏原市・安堂駅周辺**（柏原市域・藤井寺市域を横断）。都道府県・市区町村選択や「現在地周辺（半径500m）」検索（位置情報未許可・取得失敗時は安堂駅デモ地点へ自動フォールバック）に加え、実寸印刷プレビュー・PDF出力に対応。                                        |
| **`/dl/`**      | One-Tap Current Location PDF & Client API      | 現在地PDF即保存 & クエリAPI | Automatically exports an A3 Landscape (`R=500m`, `S=A3L`) convenience-store PDF from current GPS location (auto-falling back to **Ando Station, Kashiwara City** if GPS is denied), or accepts `?lat=...&lng=...&R=...&S=...` query parameters. Includes QR code sharing, one-click `【re-download parameters】` paste/form input, and LINE/in-app browser guidance.<br>現在地の位置情報から周辺500m（A3横長）のコンビニ印刷用PDFを端末へ自動保存（位置情報未許可時は**柏原市・安堂駅デモ地点**を自動生成）。QRコード共有、`【re-download parameters】` の一括貼り付け・手入力再生成、LINE等のアプリ内ブラウザ検知ガイドを搭載。 |
| **`/print/`**   | Print & Export Mode                            | コンビニ印刷用出力          | Preview real-size A3 / A4 / B5 (Portrait & Landscape) frames and export high-res PDF / PNG / JPEG with auto-generated legends, scale bar, north arrow, dual QR codes, and `【re-download parameters】` box.<br>**A3・A4・B5（縦・横 全6種類）**の実寸印刷枠でプレビューし、凡例・縮尺・方角・デュアルQRコード・再DLパラメータ枠付きの印刷用 PDF / PNG / JPEG を出力。                                                                                                                                                                                                                                                            |
| **`/MSAB-PD/`** | Municipal and Small Area Boundary Polygon Data | 町丁・大字境界              | Dedicated viewer for nationwide town/cho-aza boundary polygons (MSAB-PD) with bulk multi-format downloads and GPS demo fallback.<br>全国の小地域・町丁大字ポリゴン境界に特化した閲覧モード（全フォーマット一括DL・現在地デモフォールバック対応）。                                                                                                                                                                                                                                                                                                                                                                               |
| **`/layers/`**  | All Layers Explorer                            | 全レイヤー切替              | Search, inspect, and toggle all published PMTiles layers across repositories.<br>公開されているすべての PMTiles レイヤーを横断検索・切替できる一覧ビューア。                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **`/none/`**    | Simple Base Map                                | シンプル地図                | Lightweight GSI base map viewer without hazard overlays.<br>ハザードレイヤーを重ねないシンプルな背景地図モード。                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

---

## Client-Side Map Generation API / クライアントサイド地図自動生成API

You can trigger automatic map generation and download directly via URL query parameters on `/dl/` (or `/` and `/print/`):  
`/dl/`（および `/`・`/print/`）へ URL クエリ引数を渡すことで、指定座標・範囲・用紙サイズの地図データを自動生成して端末へ保存できます。

    https://japanhazardmap.github.io/dl/?lat=34.581217&lng=135.626024&R=500&S=A3L&fmt=pdf

- **`lat`, `lng`**: Center latitude & longitude in decimal degrees (up to 6 decimal places supported; extra decimals are rounded automatically) / 中心座標（10進緯度・経度、小数点第6位まで対応・第7位以上は自動丸め。例は柏原市・安堂駅）
- **`R`**: Guaranteed radius in meters from the center in all 4 cardinal directions (`4 * R²` m² area guaranteed; rounded to 100m units, default `500`) / 中心から東西南北への保証距離（100m単位のメートル値、既定値 `500`）
- **`S`**: Paper size & orientation (`A3P`, `A3L`, `A4P`, `A4L`, `B5P`, `B5L`; default `A3L`). Any extra paper aspect margin is filled with continuous map coverage extended East–West for landscape or North–South for portrait / 用紙サイズ・向き（`A3P`, `A3L`, `A4P`, `A4L`, `B5P`, `B5L`、既定値 `A3L`）。余白は横長なら東西方向、縦長なら南北方向へ延長した実地図で埋めます。
- **`fmt`** _(or `format`)_: Output format (`pdf` | `png` | `jpg` / `jpeg`, default `pdf`) / 保存形式（既定値 `pdf`）
- **Optional / オプション**:
  - `auto` (`1` | `0`, default `1`): Set `auto=0` on `/dl/` to open the share & manual parameter screen without starting an immediate download / `auto=0` を指定すると即時ダウンロードを行わず、共有QR・パラメータ手入力画面のみを開きます。
  - `scale` (`0.5`–`4.0`, default `1.5`): Output resolution multiplier / 出力解像度倍率
  - `legend` (`1` | `0`, default `1`): Stamp active layer legends in the bottom-left corner / 左下への凡例印字有無
  - `basemap` (`pale` | `std` | `seamlessphoto` | `blank`, default `pale`): Background GSI map style / 背景地理院地図の種類
  - `datasets`: Comma-separated dataset IDs or group aliases (e.g., `ALL`, `FLOOD`, `LANDSLIDE`, `A31a,A33,A54`) to filter layers / 表示するデータセットIDまたはカテゴリ別名のカンマ区切り指定

---

## Print Layout & Re-Download Controls / 印刷紙面レイアウトと再ダウンロード機能

Every exported PDF/image stamps practical metadata in the bottom-right corner without obstructing the southern map area:  
出力されるすべての PDF・画像には、真南方向の被害想定区域を遮らないコンパクトなレイアウトで右下に以下の情報が自動印字されます。

1.  **Dual QR Codes / デュアルQRコード**:
    - **Left QR (`同じ地図を再DL`)**: Standards-compliant ISO/IEC 18004 QR code generated via `qrcode-generator` pointing directly to the exact same map (`lat`, `lng`, `S`, `R`, `fmt=pdf`). Always prioritizes https://japanhazardmap.github.io/ and automatically falls back to https://kentakure.github.io/japanhazardmap/ only if the primary origin is unreachable.  
      `qrcode-generator` により生成される標準準拠 QR コード。読み取るだけでまったく同じ中心座標・範囲・用紙の PDF を再生成できます（通常は本家 `https://japanhazardmap.github.io/dl/` を生成し、本家アクセス不能時のみミラー `https://kentakure.github.io/japanhazardmap/dl/` へ自動フォールバック）。
    - **Right QR (`トップページ`)**: QR code linking to the Japan Hazard Map portal.  
      トップページへのアクセス用 QR コード。
2.  **Compact `【re-download parameters】` Box / コンパクト再DLパラメータ枠**:
    - Printed in a concise block with the JST generation timestamp between the two QR codes so users can copy the values via smartphone camera OCR (Live Text) or paste/type them manually on `/dl/`, `/`, or `/print/`:  
      2つの QR コードの間に日本時間（JST）の生成日時付き省スペース枠で印字され、スマホのカメラ文字認識（Live Text）や `/dl/`・`/`・`/print/` 画面の入力欄からいつでも同じ地図を再発行できます：

          Generated at 2026-12-26_20:40:00
          【re-download parameters】
          lat=34.581217
          lng=135.626024
          S=A3L
          R=500
          fmt=pdf

3.  **In-App Browser Guidance / アプリ内ブラウザ対策ガイド**:
    - `/dl/` detects in-app browsers (LINE, Instagram, X/Twitter, Facebook, TikTok, WeChat) and displays a banner guiding users to open in Safari/Chrome or long-press the QR code image to save.  
      LINE 等のアプリ内ブラウザで開いた場合は案内バナーを自動表示し、外部ブラウザ（Safari / Chrome）での起動や QR コード画像の長押し保存をサポートします。

---

## Privacy & Client-Side Processing / プライバシー保護・位置情報の非記録

- **EN**: **Zero Location Logging & 100% Client-Side Execution** — All GPS coordinate lookups (`navigator.geolocation`) and map/PDF rendering run strictly inside your local web browser. Your current location is **never transmitted to, logged, or stored on any external server**. If location permission is denied or unavailable, the viewer safely falls back to the public demo location (Ando Station, Kashiwara City, Osaka). For complete transparency, please inspect our open-source code in this repository (`public/viewer/dl-app.js`, `public/viewer/citizen/citizen-geo.js`, `public/viewer/print/print-api-engine.js`, etc.).
- **JA**: **位置情報の非記録・完全ブラウザ内処理** — 現在地（GPS座標）の取得およびハザードマップPDF/画像の生成処理は、すべてご利用端末のブラウザ内（クライアントサイド）で完結します。取得した位置情報が**外部サーバーへ送信・記録・保存されることは一切ありません**。位置情報が未許可または取得失敗した場合は、公開デモ地点（大阪府柏原市・安堂駅周辺）へ安全にフォールバックします。挙動の詳細は本リポジトリの公開ソースコード（`public/viewer/dl-app.js`、`public/viewer/citizen/citizen-geo.js`、`public/viewer/print/print-api-engine.js` 等）をご覧ください。

---

## Key Features / 主な機能ハイライト

### 1. Nationwide 1,892 Municipalities & Cross-Border Area Search / 全国1,892市区町村対応・自治体横断一括検索

- **EN**: Filter by Prefecture/Municipality, or automatically detect and load all overlapping municipalities within the map's print frame or GPS radius (demonstrated by default at Ando Station, where Kashiwara City and Fujiidera City overlap within a single 500m frame), with one-click "Select All" and "Clear All" controls.
- **JA**: 都道府県・市区町村からの絞り込みに加え、現在地周辺や印刷枠内に含まれる隣接自治体のレイヤーを一括検索し（初期地点の柏原市・安堂駅周辺では、柏原市域と藤井寺市域のデータを1枚の赤枠内に横断表示）、ワンクリックで「全表示」「全解除」できます。

### 2. Automatic Z-Order Layer Priority / 視認性を守る描画優先順位（Zオーダー）自動制御

- **EN**: Regardless of the order in which layers are toggled on, MapLibre rendering order is automatically enforced so critical landmarks and labels are never hidden:
  1. **Top (Points & Labels)**: Designated Emergency Evacuation Sites, Shelters, Natural Disaster Monuments (with JIS Z 8210 pictograms)
  2. **2nd (Lines)**: Emergency Transportation Roads & network layers
  3. **3rd (Hazard Polygons)**: Multi-stage Flood Inundation Areas, Tsunami, Sediment Disaster Zones, and Large-Scale Embankment Development Areas
  4. **Bottom (Administrative Boundaries)**: Small-Area / Town Boundaries (MSAB-PD) and town labels
- **JA**: どの順番でレイヤーをオンにしても重要な施設名や災害リスクが隠れないよう、描画順序を自動整列します（最上位: 避難所・伝承碑ポイント＆JISピクトグラム・ラベル → 2位: 緊急輸送道路等のライン → 3位: 洪水・土砂・大規模盛土等のハザードポリゴン → 最下位: 町丁・大字境界）。

### 3. Convenience-Store Ready Print Export (`/print/` & `/dl/`) / コンビニ印刷対応・実寸PDF/画像出力

- **EN**: Supports 6 paper presets (A3, A4, B5 in Portrait/Landscape), configurable resolution scale (`0.5x`–`4.0x`), embedded PDF document `/Title` metadata (preventing `Unknown` filenames on iOS Safari), and automatic stamping of active legends, metric scale bar, north arrow, dual QR codes, `【re-download parameters】`, and data-source attribution.
- **JA**: A3・A4・B5（縦長・横長）の実寸枠と解像度倍率（0.5〜4.0倍）を指定して PDF / PNG / JPEG を生成。PDF 内部の `/Title` メタデータ付与（iOS Safari 保存時の `Unknown` ファイル名防止）に加え、実際に枠内へ描画されている凡例・縮尺バー・方角・デュアルQRコード・再DLパラメータ・出典が自動印字されます。

### 4. Unified Responsive Topbar & Attribute Localization / 統一トップバー・レスポンシブUI・属性表記切替

- **EN**: Consistent top navigation bar across all viewer modes with one-tap quick actions (`Save Current Location PDF` & `Print Output`), collapsible drawers with sticky headers, iOS Safari safe-area clearance, automatic relative link rewriting on mirror hosts, and attribute popup formatting modes (Japanese with codes, Japanese only, bilingual, or raw attribute codes).
- **JA**: 全モード共通の統一トップバーに「💾 現在地PDF即保存」「🏪 コンビニ印刷用出力」のクイックアクションボタンを配置。スマホ縦画面（iOS Safari セーフエリア対応）からPCまで快適に操作でき、地物クリック時の属性ポップアップは「コード＋日本語」「日本語のみ」「日英併記」「コードのみ」の切替に対応しています。

---

## Architecture & Data Sources / 技術構成とオープンデータ出典

### Architecture / 技術スタック

- **Map Rendering / 地図描画**: MapLibre GL JS (loaded via local wrapper with `JapanHazardMap` / `Kentakure` vendor mirror fallback)
- **Tile Format / タイル形式**: PMTiles (Serverless HTTP Range delivery with automatic multi-mirror failover)
- **PDF & QR Generation / PDF・QR生成**: Zero-dependency client-side single-page JPEG-to-PDF encoder (`print-pdf.js`) & standard ISO/IEC 18004 QR matrix generator backed by `qrcode-generator` (MIT)
- **Hosting & Catalog / 配信・カタログ基盤**: Distributed GitHub Pages architecture separating the web viewer (`japanhazardmap.github.io`), documentation & research archive (`docs`), cross-repo catalog index (`catalog`), shared vendor libraries (`lib`), and size-partitioned PMTiles repositories.

### Data Sources & Attribution / 使用データ・出典

- **MLIT National Land Numerical Information (国土交通省 国土数値情報)**: Designated Emergency Evacuation Sites, Designated Shelters, Natural Disaster Monuments, Multi-stage Flood Inundation Areas, Sediment Disaster Hazard Areas, Large-Scale Embankment Development Areas, Emergency Transportation Roads, etc.
- **Geospatial Information Authority of Japan (国土地理院 地理院タイル)**: Standard Map, Pale Map, Seamless Photo.
- **e-Stat (政府統計の総合窓口 国勢調査小地域境界データ) & Geolonia (Geolonia 住所データ)**: Small-Area Boundary Polygons & Town/Cho-Aza Attributes (`MSAB-PD`).

---

## License / ライセンス

- Viewer source code is released as open source. Geospatial datasets follow the terms of use of their respective providers (MLIT, GSI, etc.).
- `QR Code` is a registered trademark of DENSO WAVE INCORPORATED.
- ビューアのソースコードはオープンソースとして公開されています。各地理空間データの利用条件は、各データ提供元（国土交通省・国土地理院等）の規約に準拠します。
- © Kenta Tanaka (Kentakure) / Japan Hazard Map Initiative
