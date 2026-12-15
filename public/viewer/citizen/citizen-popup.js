// public/viewer/citizen/citizen-popup.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { renderFeaturesHtml, getFeatureCenterLngLat } from './citizen-popup-render.js';

function getFrameBoundaryRect(map) {
  const frameEl = document.getElementById('print-frame');
  if (frameEl) {
    const r = frameEl.getBoundingClientRect();
    if (r.width > 40 && r.height > 40) {
      return {
        left: r.left,
        right: r.right,
        top: r.top,
        bottom: r.bottom,
        width: r.width,
        height: r.height,
      };
    }
  }
  const c = map.getContainer().getBoundingClientRect();
  return {
    left: c.left,
    right: c.right,
    top: c.top,
    bottom: c.bottom,
    width: c.width,
    height: c.height,
  };
}

function resolveBestPopupAnchor(map, lngLat) {
  const pt = map.project(lngLat);
  const cRect = map.getContainer().getBoundingClientRect();
  const px = cRect.left + pt.x;
  const py = cRect.top + pt.y;
  const bounds = getFrameBoundaryRect(map);

  const spaceLeft = px - bounds.left;
  const spaceRight = bounds.right - px;
  const spaceTop = py - bounds.top;
  const spaceBottom = bounds.bottom - py;

  const vSide = spaceTop >= spaceBottom ? 'bottom' : 'top';
  const horizDiff = spaceRight - spaceLeft;
  if (Math.abs(horizDiff) < bounds.width * 0.18) {
    return vSide;
  }
  return horizDiff > 0 ? `${vSide}-left` : `${vSide}-right`;
}

function syncResponsivePopupBounds(popupEl, map) {
  const contentEl = popupEl?.querySelector('.maplibregl-popup-content');
  if (!contentEl) return;

  const bounds = getFrameBoundaryRect(map);
  const maxAllowedW = Math.max(170, Math.floor(bounds.width - 14));
  const maxAllowedH = Math.max(140, Math.floor(bounds.height * 0.56));

  contentEl.style.maxWidth = `${maxAllowedW}px`;
  contentEl.style.maxHeight = `${maxAllowedH}px`;
  contentEl.style.boxSizing = 'border-box';

  popupEl.style.marginLeft = '0px';
  popupEl.style.marginTop = '0px';

  const popRect = popupEl.getBoundingClientRect();
  const pad = 6;
  let shiftX = 0;
  let shiftY = 0;

  if (popRect.left < bounds.left + pad) {
    shiftX = bounds.left + pad - popRect.left;
  } else if (popRect.right > bounds.right - pad) {
    shiftX = bounds.right - pad - popRect.right;
  }

  if (popRect.top < bounds.top + pad) {
    shiftY = bounds.top + pad - popRect.top;
  } else if (popRect.bottom > bounds.bottom - pad) {
    shiftY = bounds.bottom - pad - popRect.bottom;
  }

  if (shiftX !== 0) popupEl.style.marginLeft = `${Math.round(shiftX)}px`;
  if (shiftY !== 0) popupEl.style.marginTop = `${Math.round(shiftY)}px`;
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
        ev.stopPropagation();
      } else {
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

const mapPopupState = new WeakMap();

export function showPopupForFeatures(map, dictionaryManager, features, lngLat) {
  if (!map || !Array.isArray(features) || features.length === 0) return;

  const prevPopup = mapPopupState.get(map);
  if (prevPopup) prevPopup.remove();

  const html = renderFeaturesHtml(features, dictionaryManager);
  const anchor = resolveBestPopupAnchor(map, lngLat);
  const popup = new maplibregl.Popup({
    closeButton: true,
    closeOnClick: true,
    maxWidth: 'none',
    anchor,
  })
    .setLngLat(lngLat)
    .setHTML(html)
    .addTo(map);

  mapPopupState.set(map, popup);
  const popupEl = popup.getElement();
  if (popupEl) {
    const reposition = () => syncResponsivePopupBounds(popupEl, map);
    reposition();
    requestAnimationFrame(reposition);
    enablePopupTouchScrollAndMapPan(popupEl, map);

    window.addEventListener('resize', reposition);
    map.on('move', reposition);
    popup.on('close', () => {
      window.removeEventListener('resize', reposition);
      map.off('move', reposition);
    });
  }
}

const PMTILES_SUBLAYERS = [
  'symbol',
  'point',
  'line',
  'fill',
  'poly-outline',
  'label',
  'poly-label',
];

export function showPopupForLayer(map, dictionaryManager, layerId) {
  const prefix = `pmtiles-${layerId}`;
  const targetMapLayers = PMTILES_SUBLAYERS.map((s) => `${prefix}-${s}`).filter((id) =>
    Boolean(map.getLayer(id)),
  );
  if (targetMapLayers.length === 0) return false;

  const features = map.queryRenderedFeatures(undefined, { layers: targetMapLayers });
  if (!features || features.length === 0) return false;

  const first = features[0];
  const center = map.getCenter();
  const lngLat = getFeatureCenterLngLat(first, [center.lng, center.lat]);
  showPopupForFeatures(map, dictionaryManager, [first], lngLat);
  return true;
}

export function setupMapPopup(map, dictionaryManager) {
  const excludedLayers = new Set([
    'background',
    'nearby-radius-circle-fill',
    'nearby-radius-circle-line',
  ]);

  map.on('click', (e) => {
    const style = map.getStyle();
    if (!style || !Array.isArray(style.layers)) return;

    const interactiveLayers = style.layers
      .filter((l) => !excludedLayers.has(l.id) && !l.id.startsWith('basemap-layer-'))
      .map((l) => l.id);

    if (interactiveLayers.length === 0) return;

    const features = map.queryRenderedFeatures(e.point, { layers: interactiveLayers });
    if (!features.length) return;

    showPopupForFeatures(map, dictionaryManager, features, e.lngLat);
  });
}
