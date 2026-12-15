// public/viewer/print-legend-icons.js

/**
 * 全29種スプライトIDに対応する凡例用日本語名称
 */
export const SPRITE_LEGEND_LABELS = {
  // JIS Z 8210 避難場所・避難所
  'JIS_Z_8210-6.1.4': '避難場所',
  'JIS_Z_8210-6.1.5': '避難所',
  'JIS_Z_8210-6.1.6': '津波避難場所',
  'JIS_Z_8210-6.1.7': '津波避難ビル',
  'JIS_Z_8210-6.1.11': '屋内避難場所・退避壕',

  // 避難場所・避難所ピクトグラム（3種）
  Map_Symbol_Place_Of_Refuge: '指定緊急避難場所',
  Map_Symbol_SEF_and_POR: '指定避難所兼指定緊急避難場所',
  Map_Symbol_Safety_Evacuation_Facility: '指定避難所',

  // 自然災害伝承碑（6種）
  NDM_Earthquake: '自然災害伝承碑（地震）',
  NDM_Tsunami: '自然災害伝承碑（津波・高潮）',
  NDM_Flood: '自然災害伝承碑（洪水・土砂等）',
  NDM_Volcano: '自然災害伝承碑（火山災害）',
  NDM_Generic: '自然災害伝承碑（複合災害）',
  NDM_Others: '自然災害伝承碑（その他）',

  // 火山避難関連施設（3種）
  VERF_Evacuation_Port: '防災避難港',
  VERF_Heliport: 'ヘリ離着陸場',
  VERF_Volcanic_Lodge: '火山退避舎',

  // JIS Z 8210 注意図記号（黄三角）
  'JIS_Z_8210-6.3.9': '津波注意',
  'JIS_Z_8210-6.3.10': '土石流注意',
  'JIS_Z_8210-6.3.11': 'がけ崩れ・地滑り注意',
  'JIS_Z_8210-6.3.13': '洪水・内水氾濫注意',
  'JIS_Z_8210-6.3.14': '火山噴火注意',

  // JIS Z 8210 災害種別補助図記号
  'JIS_Z_8210-6.5.1': '災害種別（洪水・内水氾濫）',
  'JIS_Z_8210-6.5.2': '災害種別（土石流）',
  'JIS_Z_8210-6.5.3': '災害種別（津波・高潮）',
  'JIS_Z_8210-6.5.4': '災害種別（がけ崩れ・地滑り）',
  'JIS_Z_8210-6.5.5': '災害種別（大規模な火事）',
  'JIS_Z_8210-6.5.6': '災害種別（火山噴火）',
  'JIS_Z_8210-6.5.7': '災害種別（地震）',
};

const SPRITE_BASE_URL = '/disaster_pictograms/sprite/sprite';
let cachedSpriteBundle = null;

/**
 * スプライト画像（@2x優先）と座標マニフェストJSONをプリロードする
 */
export async function preloadPrintSpriteBundle() {
  if (cachedSpriteBundle) return cachedSpriteBundle;

  for (const suffix of ['@2x', '']) {
    try {
      const results = await Promise.all([
        fetch(`${SPRITE_BASE_URL}${suffix}.json`),
        new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve(img);
          img.onerror = reject;
          img.src = `${SPRITE_BASE_URL}${suffix}.png`;
        }),
      ]);
      const manifestRes = results[0];
      const image = results[1];
      if (!manifestRes.ok) continue;
      const manifest = await manifestRes.json();
      cachedSpriteBundle = { image, manifest };
      return cachedSpriteBundle;
    } catch {
      // 次の解像度へフォールバック
    }
  }
  return null;
}

/**
 * レイヤー定義からフォールバック用の代表スプライトID一覧を返す
 */
export function getFallbackSpriteIdsForLayer(layer) {
  const token = [layer?.datasetId, layer?.fileName, layer?.id, layer?.name, layer?.titleJa]
    .filter(Boolean)
    .join(' ');

  if (/DesignatedEvacuationShelters/i.test(token)) {
    return ['Map_Symbol_Safety_Evacuation_Facility'];
  }
  if (/DesignatedEvacuationSites|^(?:P20)(?:[^A-Za-z0-9]|$)/i.test(token)) {
    return ['Map_Symbol_Place_Of_Refuge'];
  }
  if (/NaturalDisasterMonument/i.test(token)) {
    return ['NDM_Generic'];
  }
  if (/VolcanicEvacuationRelatedFacilities/i.test(token)) {
    return ['JIS_Z_8210-6.1.11', 'VERF_Volcanic_Lodge', 'VERF_Heliport', 'VERF_Evacuation_Port'];
  }
  if (/^(?:A30b|A48)(?:[^A-Za-z0-9]|$)/i.test(token)) {
    return /注意|warning|caution/i.test(token) ? ['JIS_Z_8210-6.3.13'] : ['JIS_Z_8210-6.5.7'];
  }
  return [];
}

/**
 * 印刷赤枠内に実際に描画されている symbol レイヤーのピクトグラムIDを収集する
 */
export function collectVisiblePictogramIdsInFrame(map, frameEl, activeLayers) {
  const collected = new Set();
  if (!map || !frameEl || !activeLayers || activeLayers.size === 0) {
    return collected;
  }

  const symbolLayerIds = [];
  for (const layerId of activeLayers.keys()) {
    const symId = `pmtiles-${layerId}-symbol`;
    if (map.getLayer(symId)) {
      symbolLayerIds.push(symId);
    }
  }

  if (symbolLayerIds.length === 0) {
    return collected;
  }

  const mapRect = map.getCanvas().getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();
  const sw = [Math.max(0, frameRect.left - mapRect.left), Math.max(0, frameRect.top - mapRect.top)];
  const ne = [
    Math.min(mapRect.width, frameRect.right - mapRect.left),
    Math.min(mapRect.height, frameRect.bottom - mapRect.top),
  ];

  const rendered = map.queryRenderedFeatures([sw, ne], { layers: symbolLayerIds });
  for (const feat of rendered) {
    const iconId = feat.layer?.layout?.['icon-image'];
    if (typeof iconId === 'string' && SPRITE_LEGEND_LABELS[iconId]) {
      collected.add(iconId);
    }
  }

  // 枠内に地物がまだ0件の場合は各レイヤーの代表ピクトグラムをフォールバック表示
  if (collected.size === 0) {
    for (const layer of activeLayers.values()) {
      for (const fallbackId of getFallbackSpriteIdsForLayer(layer)) {
        collected.add(fallbackId);
      }
    }
  }

  // スプライト定義順でソートして返す
  const orderedKeys = Object.keys(SPRITE_LEGEND_LABELS);
  return new Set(orderedKeys.filter((k) => collected.has(k)));
}

/**
 * 印刷赤枠内に実際に地物が描画されているレイヤーIDの集合を返す
 */
export function collectVisibleLayerIdsInFrame(map, frameEl, activeLayers) {
  const visibleIds = new Set();
  if (!map || !frameEl || !activeLayers || activeLayers.size === 0) {
    return visibleIds;
  }

  const candidateMapLayerIds = [];
  const mapLayerToDatasetLayerId = new Map();

  for (const layerId of activeLayers.keys()) {
    const prefix = `pmtiles-${layerId}`;
    for (const suffix of [
      '-fill',
      '-poly-outline',
      '-line',
      '-symbol',
      '-point',
      '-label',
      '-poly-label',
    ]) {
      const fullId = `${prefix}${suffix}`;
      if (map.getLayer(fullId)) {
        candidateMapLayerIds.push(fullId);
        mapLayerToDatasetLayerId.set(fullId, layerId);
      }
    }
  }

  if (candidateMapLayerIds.length === 0) {
    return new Set(activeLayers.keys());
  }

  const mapRect = map.getCanvas().getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();
  const sw = [Math.max(0, frameRect.left - mapRect.left), Math.max(0, frameRect.top - mapRect.top)];
  const ne = [
    Math.min(mapRect.width, frameRect.right - mapRect.left),
    Math.min(mapRect.height, frameRect.bottom - mapRect.top),
  ];

  const rendered = map.queryRenderedFeatures([sw, ne], { layers: candidateMapLayerIds });
  for (const feat of rendered) {
    const dsLayerId = mapLayerToDatasetLayerId.get(feat.layer?.id);
    if (dsLayerId) {
      visibleIds.add(dsLayerId);
    }
  }

  return visibleIds.size > 0 ? visibleIds : new Set(activeLayers.keys());
}
