// public/viewer/print-app.js

import { ViewerMap } from './map.js';
import { CitizenPanelController } from './citizen-ui-panels.js';
import { getJSTCptTs } from './getJST.js';
import { triggerDownload, buildSinglePagePdfFromJpeg } from './print-pdf.js';
import { renderPrintFrameToCanvas } from './print-canvas.js';
import { PrintLayerOverlayController } from './print-layers.js';

const PAPER_SPECS = {
  A3_P: { label: 'A3 縦長 (297mm × 420mm)', wMm: 297, hMm: 420 },
  A3_L: { label: 'A3 横長 (420mm × 297mm)', wMm: 420, hMm: 297 },
  A4_P: { label: 'A4 縦長 (210mm × 297mm)', wMm: 210, hMm: 297 },
  A4_L: { label: 'A4 横長 (297mm × 210mm)', wMm: 297, hMm: 210 },
  B5_P: { label: 'B5 縦長 (182mm × 257mm)', wMm: 182, hMm: 257 },
  B5_L: { label: 'B5 横長 (257mm × 182mm)', wMm: 257, hMm: 182 },
};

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
  const frameLabelEl = document.getElementById('print-frame-label');
  const scaleInput = document.getElementById('scale-input');
  const formatSelect = document.getElementById('format-select');
  const drawLegendChk = document.getElementById('chk-draw-legend');
  const exportBtn = document.getElementById('btn-export');
  const statusEl = document.getElementById('status-text');

  const layerController = new PrintLayerOverlayController({ map, frameEl, statusEl });
  await layerController.initialize();

  // ドロワー折り畳み時に左下に表示するフローティングダウンロードボタンを生成
  const floatingExportBtn = document.createElement('button');
  floatingExportBtn.id = 'btn-floating-export';
  floatingExportBtn.type = 'button';
  floatingExportBtn.className = 'hidden';
  floatingExportBtn.textContent = '📥 枠内の地図をダウンロード';
  mainEl.appendChild(floatingExportBtn);

  const syncFloatingExportVisibility = () => {
    const isCollapsed = drawerEl?.classList.contains('collapsed');
    floatingExportBtn.classList.toggle('hidden', !isCollapsed);
  };

  if (drawerEl) {
    const drawerObserver = new MutationObserver(syncFloatingExportVisibility);
    drawerObserver.observe(drawerEl, { attributes: true, attributeFilter: ['class'] });
    syncFloatingExportVisibility();
  }

  let currentPaperKey = 'A3_P';

  function updateFrameGeometry() {
    const spec = PAPER_SPECS[currentPaperKey] || PAPER_SPECS.A3_P;
    const isPortrait = spec.hMm >= spec.wMm;

    // 上部ラベル（約24px）と上下左右の最小余白のみを確保し、ブラウザの縦・横を最大限活用する
    const maxW = Math.max(160, mainEl.clientWidth - (isPortrait ? 32 : 28));
    const maxH = Math.max(160, mainEl.clientHeight - 44);

    const aspect = spec.wMm / spec.hMm;
    let frameW;
    let frameH;

    if (isPortrait) {
      // 縦長印刷：高さをブラウザの高さに優先して合わせる
      frameH = maxH;
      frameW = frameH * aspect;
      if (frameW > maxW) {
        frameW = maxW;
        frameH = frameW / aspect;
      }
    } else {
      // 横長印刷：幅をブラウザの幅に優先して合わせる
      frameW = maxW;
      frameH = frameW / aspect;
      if (frameH > maxH) {
        frameH = maxH;
        frameW = frameH * aspect;
      }
    }

    frameEl.style.width = `${Math.round(frameW)}px`;
    frameEl.style.height = `${Math.round(frameH)}px`;
    frameLabelEl.textContent = spec.label;
  }

  document.querySelectorAll('input[name="paper"]').forEach((radio) => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        currentPaperKey = e.target.value;
        updateFrameGeometry();
      }
    });
  });

  window.addEventListener('resize', updateFrameGeometry);
  updateFrameGeometry();

  async function handleExport() {
    exportBtn.disabled = true;
    floatingExportBtn.disabled = true;
    floatingExportBtn.textContent = '⏳ 生成中...';
    statusEl.textContent = 'レイヤー描画完了を待機し、枠内の地図画像を生成しています...';

    try {
      await new Promise((resolve) => {
        if (map.loaded() && !map.isMoving()) {
          map.once('render', resolve);
          map.triggerRepaint();
        } else {
          map.once('idle', resolve);
        }
      });

      const spec = PAPER_SPECS[currentPaperKey] || PAPER_SPECS.A3_P;
      const multiplier = Math.min(4, Math.max(0.5, Number(scaleInput.value) || 1));
      const format = formatSelect.value;

      const { outCanvas, outW, outH } = renderPrintFrameToCanvas({
        mapCanvas: map.getCanvas(),
        frameEl,
        multiplier,
        drawLegend: Boolean(drawLegendChk?.checked),
        activeLayers: layerController.activeLayers,
      });

      const ts = getJSTCptTs();
      const baseName = `JapanHazardMap_${currentPaperKey}_${ts}`;

      if (format === 'png') {
        const blob = await new Promise((res) => outCanvas.toBlob(res, 'image/png'));
        triggerDownload(blob, `${baseName}.png`);
      } else if (format === 'jpeg') {
        const blob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
        triggerDownload(blob, `${baseName}.jpg`);
      } else {
        const jpegBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        const pdfBlob = buildSinglePagePdfFromJpeg(jpegBytes, outW, outH, spec.wMm, spec.hMm);
        triggerDownload(pdfBlob, `${baseName}.pdf`);
      }

      statusEl.textContent = `出力完了: ${spec.label} (${outW}×${outH}px / ${format.toUpperCase()} / レイヤー${layerController.activeLayers.size}件)`;
    } catch (err) {
      console.error('[print-app] Export failed:', err);
      statusEl.textContent = `出力エラー: ${err.message}`;
    } finally {
      exportBtn.disabled = false;
      floatingExportBtn.disabled = false;
      floatingExportBtn.textContent = '📥 枠内の地図をダウンロード';
    }
  }

  exportBtn.addEventListener('click', handleExport);
  floatingExportBtn.addEventListener('click', handleExport);
}

init();
