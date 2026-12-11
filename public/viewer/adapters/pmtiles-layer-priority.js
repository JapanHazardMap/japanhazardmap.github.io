// public/viewer/adapters/pmtiles-layer-priority.js

export const PMTILES_LAYER_SUFFIXES = [
  'poly-label',
  'label',
  'point',
  'line',
  'poly-outline',
  'fill',
];

export function isMsabLayer(layer) {
  return (
    String(layer.pipelineId || '').toUpperCase() === 'MSAB_PD' ||
    String(layer.pipelineId || '').toUpperCase() === 'MSAB-PD' ||
    String(layer.datasetId || '')
      .toUpperCase()
      .startsWith('MSAB')
  );
}

export function getLayerZPriority(mapLayerId, isMsab) {
  if (mapLayerId === 'nearby-radius-circle-fill' || mapLayerId === 'nearby-radius-circle-line') {
    return 60;
  }
  if (!mapLayerId.startsWith('pmtiles-')) {
    return 0;
  }
  if (mapLayerId.endsWith('-point') || mapLayerId.endsWith('-label')) {
    return 50;
  }
  if (mapLayerId.endsWith('-line')) {
    return 40;
  }
  if (isMsab) {
    if (mapLayerId.endsWith('-poly-outline') || mapLayerId.endsWith('-poly-label')) {
      return 20;
    }
    return 10;
  }
  return 30;
}

function isExistingMsabMapLayer(map, mapLayerId) {
  const sourceId = mapLayerId.replace(/-(poly-label|label|point|line|poly-outline|fill)$/, '');
  return (
    Boolean(map.getLayer(`${sourceId}-poly-outline`)) ||
    Boolean(map.getLayer(`${sourceId}-poly-label`)) ||
    /msab/i.test(mapLayerId)
  );
}

export function addLayerWithPriority(map, layerDef, isMsab) {
  const targetPriority = getLayerZPriority(layerDef.id, isMsab);
  const existingLayers = map.getStyle()?.layers || [];

  let beforeId = undefined;
  for (const existing of existingLayers) {
    if (!existing.id.startsWith('pmtiles-') && !existing.id.startsWith('nearby-radius-circle')) {
      continue;
    }
    const existingPriority = getLayerZPriority(
      existing.id,
      isExistingMsabMapLayer(map, existing.id),
    );
    if (existingPriority > targetPriority) {
      beforeId = existing.id;
      break;
    }
  }

  map.addLayer(layerDef, beforeId);
}

export function buildGeometryFilter(geomType, muniFilterCode, isMsab) {
  const base = ['==', ['geometry-type'], geomType];
  if (!muniFilterCode || isMsab) {
    return base;
  }
  return [
    'all',
    base,
    [
      'any',
      ['==', ['get', 'municipalityCode'], muniFilterCode],
      ['==', ['get', 'JCODE'], muniFilterCode],
      ['==', ['get', 'N03_007'], muniFilterCode],
      ['==', ['get', 'CITY_CODE'], muniFilterCode],
      ['==', ['get', 'code'], muniFilterCode],
      [
        'all',
        ['!', ['has', 'municipalityCode']],
        ['!', ['has', 'JCODE']],
        ['!', ['has', 'N03_007']],
        ['!', ['has', 'CITY_CODE']],
      ],
    ],
  ];
}
