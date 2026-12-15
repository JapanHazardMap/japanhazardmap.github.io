// public/viewer/print/print-api-renderer.js

import * as maplibregl from '../vendor/maplibre-gl.mjs';
import { BASEMAPS } from '../map/basemaps.js';
import { GSI_GLYPHS_URL } from '../map/map-urls.js';
import { loadMunicipalityDatasets } from '../catalog/catalog.js';
import { FieldDictionaryManager } from '../catalog/i18n-dictionary.js';
import { PMTilesAdapter } from '../adapters/PMTilesAdapter.js';
import { intersectsBBox } from '../citizen/citizen-geo.js';
import { filterScopedGlobalDatasets } from './print-frame-geo.js';

/**
 * 紙面サイズのオフスクリーン MapLibre インスタンスを生成する
 */
export function createOffscreenPaperMap({ hostEl, lat, lng, zoom, multiplier, basemapId }) {
  const basemap = BASEMAPS[basemapId] || BASEMAPS.pale;
  const map = new maplibregl.Map({
    container: hostEl,
    pixelRatio: multiplier,
    interactive: false,
    attributionControl: false,
    preserveDrawingBuffer: true,
    center: [lng, lat],
    zoom,
    style: {
      version: 8,
      sprite: `${window.location.origin}/disaster_pictograms/sprite/sprite`,
      glyphs: GSI_GLYPHS_URL,
      sources: {
        [`basemap-${basemap.id}`]: {
          type: 'raster',
          tiles: basemap.tiles,
          tileSize: 256,
          maxzoom: basemap.maxzoom || 18,
        },
      },
      layers: [
        {
          id: 'background',
          type: 'background',
          paint: { 'background-color': '#f5f5f5' },
        },
        {
          id: `basemap-layer-${basemap.id}`,
          type: 'raster',
          source: `basemap-${basemap.id}`,
        },
      ],
    },
  });

  map.on('styleimagemissing', (e) => {
    if (!map.hasImage(e.id) && map.hasImage('NDM_Generic')) {
      map.addImage(e.id, map.getImage('NDM_Generic').data);
    }
  });

  return map;
}

/**
 * 紙面BBoxに重なるハザードレイヤーを検索してオフスクリーン地図へ重ね合わせる
 */
export async function loadLayersIntoOffscreenMap({
  map,
  catalogData,
  allDatasets,
  extendedBBox,
  allowedDatasets,
  onProgress,
}) {
  const municipalities = catalogData.municipalities || {};
  const dictionaryManager = new FieldDictionaryManager(catalogData.dictionary || {});
  const pmtilesAdapter = new PMTilesAdapter(map, dictionaryManager, municipalities);

  const matchedMunis = Object.entries(municipalities)
    .filter(([, info]) => intersectsBBox(extendedBBox, info.bbox))
    .map(([code, info]) => ({ code, info }))
    .sort((a, b) => a.code.localeCompare(b.code));

  const matchedCodeSet = new Set(matchedMunis.map(({ code }) => code));
  const matchedPrefSet = new Set(matchedMunis.map(({ code }) => code.slice(0, 2)));

  const fetchedLists = await Promise.all(
    matchedMunis.slice(0, 12).map(({ code }) => loadMunicipalityDatasets(code)),
  );
  const scopedGlobals = filterScopedGlobalDatasets(
    Array.isArray(allDatasets) ? allDatasets : [],
    matchedCodeSet,
    matchedPrefSet,
  );

  const candidateMap = new Map();
  for (const item of [...fetchedLists.flat(), ...scopedGlobals]) {
    if (!item?.id || candidateMap.has(item.id)) continue;
    if (allowedDatasets && allowedDatasets.size > 0) {
      const dsId = String(item.datasetId || '').toUpperCase();
      if (!allowedDatasets.has(dsId)) continue;
    }
    candidateMap.set(item.id, item);
  }

  const candidates = Array.from(candidateMap.values());
  const singleMuniCode = matchedMunis.length === 1 ? matchedMunis[0].code : null;
  const activeLayers = new Map();

  onProgress(48, `ハザードデータ（候補${candidates.length}件）を重ね合わせています...`);

  await Promise.all(
    candidates.map(async (layer) => {
      try {
        await pmtilesAdapter.load(layer, {
          fitBounds: false,
          muniFilterCode: singleMuniCode,
        });
        activeLayers.set(layer.id, layer);
      } catch {
        // 未公開・空データはスキップ
      }
    }),
  );

  return activeLayers;
}

/**
 * 地図タイル・ベクタータイルの描画完了を待機する
 */
export async function waitForMapIdleWithTimeout(map, timeoutMs = 12000) {
  if (map.loaded() && !map.isMoving()) return;
  await new Promise((resolve) => {
    const timer = setTimeout(resolve, timeoutMs);
    map.once('idle', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}
