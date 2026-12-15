// public/viewer/print-app.js

import { ViewerMap } from './map/map.js';
import { getJSTCptTs } from './catalog/getJST.js';
import { CitizenPanelController } from './citizen/citizen-ui-panels.js';
import { triggerDownload, buildSinglePagePdfFromJpeg } from './print/print-pdf.js';
import { PrintLayerOverlayController } from './print/print-layers.js';
import { createPrintFrameController } from './print/print-frame-layout.js';
import { createExportProgressController } from './print/print-export-progress.js';
import {
  renderPrintFrameToCanvas,
  preloadPrintQrImage,
  preloadPrintSpriteBundle,
  collectVisiblePictogramIdsInFrame,
  collectVisibleLayerIdsInFrame,
} from './print/print-canvas.js';
import { parseHazardMapApiParams, generateHazardMapDocument } from './print/print-api-engine.js';

async function init() {
  new CitizenPanelController();

  const isPrintPage = window.location.pathname.startsWith('/print');

  const viewerMap = new ViewerMap('map', {
    center: [135.5023, 34.6937],
    zoom: isPrintPage ? 13 : 11,
    ...(isPrintPage ? { minZoom: 11 } : {}),
    preserveDrawingBuffer: true,
  });

  const map = await viewerMap.initialize();

  const mainEl = document.getElementById('main');
  const drawerEl = document.getElementById('layer-drawer');
  const frameEl = document.getElementById('print-frame');
  const scaleInput = document.getElementById('scale-input');
  const formatSelect = document.getElementById('format-select');
  const drawLegendChk = document.getElementById('chk-draw-legend');
  const exportBtn = document.getElementById('btn-export');
  const statusEl = document.getElementById('status-text');

  const layerController = new PrintLayerOverlayController({ map, frameEl, statusEl });
  await layerController.initialize();

  const floatingExportBtn = document.createElement('button');
  floatingExportBtn.id = 'btn-floating-export';
  floatingExportBtn.type = 'button';
  floatingExportBtn.className = 'hidden';
  mainEl.appendChild(floatingExportBtn);

  const frameCtrl = createPrintFrameController({
    mainEl,
    drawerEl,
    frameEl,
    exportBtn,
    floatingExportBtn,
  });

  const progressCtrl = createExportProgressController({
    mainEl,
    exportBtn,
    floatingExportBtn,
    statusEl,
  });

  try {
    const apiParams = parseHazardMapApiParams(new URLSearchParams(window.location.search));
    if (apiParams) {
      map.jumpTo({ center: [apiParams.lng, apiParams.lat], zoom: 14 });
      await progressCtrl.start('APIパラメータからハザードマップを自動生成しています...');
      const res = await generateHazardMapDocument({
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
        onProgress: (pct, msg) => progressCtrl.update(pct, msg),
      });
      progressCtrl.finish(
        `API出力完了: ${res.paperSpec.label} / R=${res.radiusMeters}m (${res.outW}×${res.outH}px / レイヤー${res.activeLayerCount}件)`,
      );
    }
  } catch (err) {
    progressCtrl.finish(`APIパラメータエラー: ${err.message}`);
  }

  let isExporting = false;

  async function handleExport() {
    if (isExporting) return;
    isExporting = true;

    let finalMessage = '';

    try {
      await progressCtrl.start('QRコード・ピクトグラム素材を読み込んでいます...');

      const paperKey = frameCtrl.getCurrentPaperKey();
      const spec = frameCtrl.getCurrentPaperSpec();
      const multiplier = Math.min(4, Math.max(0.5, Number(scaleInput.value) || 1));
      const format = formatSelect.value;
      const shouldDrawLegend = Boolean(drawLegendChk?.checked);

      const [qrImage, spriteBundle] = await Promise.all([
        preloadPrintQrImage(),
        shouldDrawLegend ? preloadPrintSpriteBundle() : Promise.resolve(null),
      ]);

      await progressCtrl.update(25, '地図タイルと全ハザードレイヤーの描画完了を待機しています...');

      if (!map.loaded() || map.isMoving()) {
        await new Promise((resolve) => map.once('idle', resolve));
      }

      await progressCtrl.update(45, '赤枠内の地物・凡例項目を解析しています...');

      const visibleSpriteIds = shouldDrawLegend
        ? collectVisiblePictogramIdsInFrame(map, frameEl, layerController.activeLayers)
        : null;
      const visibleLayerIds = shouldDrawLegend
        ? collectVisibleLayerIdsInFrame(map, frameEl, layerController.activeLayers)
        : null;

      await progressCtrl.update(60, '指定倍率で高精細キャンバスを生成・合成しています...');

      const { outCanvas, outW, outH } = await new Promise((resolve) => {
        map.once('render', () => {
          const mapCanvas = map.getCanvas();
          const mapRect = mapCanvas.getBoundingClientRect();
          const cssToCanvasRatio = mapCanvas.width / mapRect.width;
          const centerLatRad = (map.getCenter().lat * Math.PI) / 180;
          const metersPerCssPx =
            (156543.03392 * Math.cos(centerLatRad)) / Math.pow(2, map.getZoom());
          const metersPerOutputPixel = metersPerCssPx / (cssToCanvasRatio * multiplier);

          resolve(
            renderPrintFrameToCanvas({
              mapCanvas,
              frameEl,
              multiplier,
              drawLegend: shouldDrawLegend,
              activeLayers: layerController.activeLayers,
              qrImage,
              visibleSpriteIds,
              visibleLayerIds,
              spriteBundle,
              metersPerOutputPixel,
            }),
          );
        });
        map.triggerRepaint();
      });

      await progressCtrl.update(82, `${format.toUpperCase()} ファイルをエンコードしています...`);

      const ts = getJSTCptTs();
      const baseName = `JapanHazardMap_${paperKey}_${ts}`;
      let outputBlob;
      let outputFileName;

      if (format === 'png') {
        outputBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/png'));
        outputFileName = `${baseName}.png`;
      } else if (format === 'jpeg') {
        outputBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
        outputFileName = `${baseName}.jpg`;
      } else {
        const jpegBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        outputBlob = buildSinglePagePdfFromJpeg(jpegBytes, outW, outH, spec.wMm, spec.hMm);
        outputFileName = `${baseName}.pdf`;
      }

      await progressCtrl.update(100, '完成しました！ダウンロードを開始します...');
      triggerDownload(outputBlob, outputFileName);

      finalMessage = `出力完了: ${spec.label} (${outW}×${outH}px / ${format.toUpperCase()} / レイヤー${layerController.activeLayers.size}件)`;
    } catch (err) {
      console.error('[print-app] Export failed:', err);
      finalMessage = `出力エラー: ${err.message}`;
    } finally {
      progressCtrl.finish(finalMessage);
      isExporting = false;
    }
  }

  exportBtn.addEventListener('click', handleExport);
  floatingExportBtn.addEventListener('click', handleExport);
}

init();
