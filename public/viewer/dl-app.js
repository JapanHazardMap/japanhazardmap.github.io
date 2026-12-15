// public/viewer/dl-app.js

import { CitizenPanelController } from './citizen/citizen-ui-panels.js';
import { triggerDownload } from './print/print-pdf.js';
import { parseHazardMapApiParams, generateHazardMapDocument } from './print/print-api-engine.js';

async function init() {
  new CitizenPanelController();

  const titleEl = document.getElementById('dl-title');
  const descEl = document.getElementById('dl-desc');
  const specBoxEl = document.getElementById('dl-spec-box');
  const btnEl = document.getElementById('btn-dl-now');
  const progressWrap = document.getElementById('progress-wrap');
  const progressBar = document.getElementById('progress-bar');
  const statusEl = document.getElementById('dl-status');

  const updateProgress = (pct, msg) => {
    progressWrap.classList.add('active');
    progressBar.style.width = `${Math.max(0, Math.min(100, pct))}%`;
    statusEl.textContent = `[${Math.round(pct)}%] ${msg}`;
  };

  let lastBlob = null;
  let lastFileName = null;

  const reDownload = () => {
    if (lastBlob && lastFileName) {
      triggerDownload(lastBlob, lastFileName);
    }
  };

  // 1. クエリパラメータ (?lat=...&lng=...&R=...&S=...) 指定時は API モードとして即座に自動実行
  let apiParams = null;
  try {
    apiParams = parseHazardMapApiParams(new URLSearchParams(window.location.search));
  } catch (err) {
    progressWrap.classList.add('active');
    statusEl.textContent = `パラメータエラー: ${err.message}`;
    return;
  }

  if (apiParams) {
    titleEl.textContent = 'ハザードマップを自動生成中';
    descEl.textContent =
      '指定された座標・範囲・用紙サイズで印刷用データを生成し、端末へ保存します。';
    specBoxEl.innerHTML =
      `• 中心座標: lat=${apiParams.lat.toFixed(6)}, lng=${apiParams.lng.toFixed(6)}<br />` +
      `• 保証範囲: 東西南北 ${apiParams.radiusMeters}m（4R² = ${(4 * apiParams.radiusMeters ** 2).toLocaleString()}㎡）<br />` +
      `• 用紙・形式: ${apiParams.paperSpec.label} / ${apiParams.format.toUpperCase()}`;

    btnEl.disabled = true;
    btnEl.textContent = '⏳ ハザードマップを生成中...';

    try {
      const result = await generateHazardMapDocument({
        lat: apiParams.lat,
        lng: apiParams.lng,
        R: apiParams.radiusMeters,
        S: apiParams.paperSpec,
        format: apiParams.format,
        multiplier: apiParams.multiplier,
        drawLegend: apiParams.drawLegend,
        basemapId: apiParams.basemapId,
        allowedDatasets: apiParams.allowedDatasets,
        autoDownload: true,
        onProgress: updateProgress,
      });

      lastBlob = result.blob;
      lastFileName = result.fileName;
      statusEl.textContent = `✅ 保存完了: ${result.fileName} (${result.outW}×${result.outH}px / レイヤー${result.activeLayerCount}件)`;
      btnEl.disabled = false;
      btnEl.textContent = '📥 もう一度ダウンロードする';
      btnEl.onclick = reDownload;
    } catch (err) {
      console.error('[dl-app] API generation failed:', err);
      statusEl.textContent = `❌ 生成エラー: ${err.message}`;
      btnEl.disabled = false;
      btnEl.textContent = '🔄 再試行する';
    }
    return;
  }

  // 2. パラメータなし (/dl/) の場合は R=500m, S=A3L 固定で現在地を取得して端末へ自動保存
  const runCurrentLocationExport = () => {
    if (!navigator.geolocation) {
      progressWrap.classList.add('active');
      statusEl.textContent = 'お使いのブラウザは位置情報取得に対応していません。';
      return;
    }

    btnEl.disabled = true;
    btnEl.textContent = '📡 現在地の位置情報を取得中...';
    updateProgress(3, 'ブラウザから現在地を取得しています（位置情報の許可が必要です）...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        specBoxEl.innerHTML =
          `• 取得座標: lat=${lat.toFixed(6)}, lng=${lng.toFixed(6)}<br />` +
          `• 出力範囲: 中心から東西南北 500m（4R² = 1,000,000㎡ 保証）<br />` +
          `• 用紙設定: A3 横長（420mm × 297mm / コンビニ印刷実寸PDF）`;

        btnEl.textContent = '⏳ ハザードマップを生成中...';
        try {
          const result = await generateHazardMapDocument({
            lat,
            lng,
            R: 500,
            S: 'A3L',
            format: 'pdf',
            multiplier: 1.5,
            drawLegend: true,
            autoDownload: true,
            onProgress: updateProgress,
          });

          lastBlob = result.blob;
          lastFileName = result.fileName;
          statusEl.textContent = `✅ 端末に保存しました: ${result.fileName} (${result.outW}×${result.outH}px / レイヤー${result.activeLayerCount}件)`;
          btnEl.disabled = false;
          btnEl.textContent = '📥 同じPDFをもう一度保存';
          btnEl.onclick = reDownload;
        } catch (err) {
          console.error('[dl-app] Geolocation export failed:', err);
          statusEl.textContent = `❌ 生成エラー: ${err.message}`;
          btnEl.disabled = false;
          btnEl.textContent = '📍 現在地を取得して再試行';
        }
      },
      (err) => {
        progressWrap.classList.add('active');
        statusEl.textContent = `❌ 位置情報の取得に失敗しました: ${err.message}`;
        btnEl.disabled = false;
        btnEl.textContent = '📍 位置情報を許可して再試行';
      },
      { enableHighAccuracy: true, timeout: 12000 },
    );
  };

  btnEl.addEventListener('click', runCurrentLocationExport);
  runCurrentLocationExport();
}

init();
