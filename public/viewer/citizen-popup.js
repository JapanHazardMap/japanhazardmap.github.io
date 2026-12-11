// public/viewer/citizen-popup.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';

const MSAB_META_KEY_PATTERN =
  /^(?:MSAB_|N03_|KEY_CODE$|PREF(?:_NAME|ECTURE)?$|CITY(?:_NAME)?$|S_NAME$|MOJI$|AREA$|PERIMETER$|JCODE$|municipalityCode$|prefectureCode$)/i;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function splitHazardAndMsabEntries(props) {
  const hazardEntries = [];
  const msabEntries = [];

  for (const [k, v] of Object.entries(props || {})) {
    if (k.startsWith('__')) continue;
    if (MSAB_META_KEY_PATTERN.test(k)) {
      msabEntries.push([k, v]);
    } else {
      hazardEntries.push([k, v]);
    }
  }
  return { hazardEntries, msabEntries };
}

function resolveDatasetIdFromLayerId(layerId) {
  const stripped = String(layerId || '')
    .replace(/^pmtiles-/, '')
    .replace(/-(fill|line|point|label|poly-label|poly-outline)$/, '');
  const parts = stripped.split('/');
  const filePart = parts[parts.length - 1] || stripped;
  const m = filePart.match(/^([A-Za-z]+\d+(?:-[A-Za-z0-9]+)?)[-_]/);
  return m ? m[1] : 'unknown';
}

function enablePopupTouchScrollAndMapPan(popupEl, map) {
  const contentEl = popupEl.querySelector('.maplibregl-popup-content');
  if (!contentEl) return;

  let startX = 0;
  let startY = 0;

  contentEl.addEventListener(
    'touchstart',
    (ev) => {
      if (ev.touches.length === 1) {
        startX = ev.touches[0].clientX;
        startY = ev.touches[0].clientY;
      }
    },
    { passive: true },
  );

  contentEl.addEventListener(
    'touchmove',
    (ev) => {
      if (ev.touches.length !== 1) return;
      const curX = ev.touches[0].clientX;
      const curY = ev.touches[0].clientY;
      const canScrollY = contentEl.scrollHeight > contentEl.clientHeight;
      const canScrollX = contentEl.scrollWidth > contentEl.clientWidth;

      if (canScrollY || canScrollX) {
        // 内部スクロール可能な場合はイベント伝播を止めてネイティブスクロールを優先
        ev.stopPropagation();
      } else {
        // スクロール不要な短いポップアップの場合は地図のパン移動へ委譲
        const dx = curX - startX;
        const dy = curY - startY;
        startX = curX;
        startY = curY;
        map.panBy([-dx, -dy], { animate: false });
      }
    },
    { passive: true },
  );
}

export function setupMapPopup(map, dictionaryManager) {
  const excludedLayers = new Set([
    'background',
    'nearby-radius-circle-fill',
    'nearby-radius-circle-line',
  ]);
  let activePopup = null;

  map.on('click', (e) => {
    const style = map.getStyle();
    if (!style || !Array.isArray(style.layers)) return;

    const interactiveLayers = style.layers
      .filter((l) => !excludedLayers.has(l.id) && !l.id.startsWith('basemap-layer-'))
      .map((l) => l.id);

    if (interactiveLayers.length === 0) return;

    const features = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
    if (!features.length) return;

    const html = features
      .slice(0, 5)
      .map((f) => {
        const datasetId = resolveDatasetIdFromLayerId(f.layer.id);
        const { hazardEntries, msabEntries } = splitHazardAndMsabEntries(f.properties);

        const renderRows = (entries) =>
          entries
            .map(([k, v]) => {
              const label =
                typeof dictionaryManager?.formatFieldLabel === 'function'
                  ? dictionaryManager.formatFieldLabel(datasetId, k)
                  : k;
              const valText =
                typeof dictionaryManager?.formatFieldValue === 'function'
                  ? dictionaryManager.formatFieldValue(datasetId, k, v)
                  : v;
              return `<tr><th>${escapeHtml(label)}</th><td>${escapeHtml(valText)}</td></tr>`;
            })
            .join('');

        const hazardTable =
          hazardEntries.length > 0
            ? `<table class="popup-table">${renderRows(hazardEntries)}</table>`
            : '';

        const msabSection =
          msabEntries.length > 0
            ? `<div style="margin-top:4px;font-size:11px;color:#475569;font-weight:bold;">地域・町丁大字情報 (MSAB-PD)</div>
               <table class="popup-table">${renderRows(msabEntries)}</table>`
            : '';

        const title =
          typeof dictionaryManager?.getDatasetTitle === 'function' && datasetId !== 'unknown'
            ? dictionaryManager.getDatasetTitle(datasetId)
            : f.layer.id;

        return `<div class="popup-layer-title">${escapeHtml(title)}</div>${hazardTable}${msabSection}`;
      })
      .join('');

    if (activePopup) {
      activePopup.remove();
      activePopup = null;
    }

    activePopup = new maplibregl.Popup({
      closeButton: true,
      closeOnClick: true,
      maxWidth: 'none',
    })
      .setLngLat(e.lngLat)
      .setHTML(html)
      .addTo(map);

    const popupEl = activePopup.getElement();
    if (popupEl) {
      enablePopupTouchScrollAndMapPan(popupEl, map);
    }
  });
}
