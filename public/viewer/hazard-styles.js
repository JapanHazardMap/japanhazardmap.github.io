// public/viewer/hazard-styles.js

const HAZARD_STYLE_PRESETS = [
  {
    match: /^(?:N03)/i,
    label: '行政区域（市区町村界）',
    fillColor: '#64748b',
    fillOpacity: 0.06,
    lineColor: '#334155',
    lineWidth: 2,
    circleColor: '#334155',
  },
  {
    match: /^(?:MSAB)/i,
    label: '小地域・町丁大字境界 (MSAB-PD)',
    fillColor: '#10b981',
    fillOpacity: 0.08,
    lineColor: '#047857',
    lineWidth: 2.2,
    circleColor: '#059669',
    textColor: '#064e3b',
  },
  {
    match: /^(?:A31)/i,
    label: '洪水浸水想定区域',
    fillColor: '#0284c7',
    fillOpacity: 0.44,
    lineColor: '#0369a1',
    lineWidth: 1.5,
    circleColor: '#0284c7',
  },
  {
    match: /^(?:A40)/i,
    label: '津波浸水想定',
    fillColor: '#1d4ed8',
    fillOpacity: 0.45,
    lineColor: '#1e40af',
    lineWidth: 1.5,
    circleColor: '#1d4ed8',
  },
  {
    match: /^(?:A49)/i,
    label: '高潮浸水想定区域',
    fillColor: '#0ea5e9',
    fillOpacity: 0.44,
    lineColor: '#0284c7',
    lineWidth: 1.5,
    circleColor: '#0ea5e9',
  },
  {
    match: /^(?:A51)/i,
    label: '雨水出水（内水）浸水想定区域',
    fillColor: '#38bdf8',
    fillOpacity: 0.44,
    lineColor: '#0284c7',
    lineWidth: 1.5,
    circleColor: '#38bdf8',
  },
  {
    match: /^(?:A33)/i,
    label: '土砂災害警戒区域',
    fillColor: '#facc15',
    fillOpacity: 0.46,
    lineColor: '#ca8a04',
    lineWidth: 1.5,
    circleColor: '#eab308',
  },
  {
    match: /^(?:A48|A54)/i,
    label: '災害危険区域・大規模盛土造成地',
    fillColor: '#f97316',
    fillOpacity: 0.42,
    lineColor: '#c2410c',
    lineWidth: 1.5,
    circleColor: '#ea580c',
  },
  {
    match: /^(?:A53)/i,
    label: '多段階浸水想定区域',
    fillColor: '#4f46e5',
    fillOpacity: 0.4,
    lineColor: '#3730a3',
    lineWidth: 1.6,
    circleColor: '#4f46e5',
  },
  {
    match: /^(?:N10)/i,
    label: '緊急輸送道路',
    fillColor: '#db2777',
    fillOpacity: 0.35,
    lineColor: '#be185d',
    lineWidth: 2.5,
    circleColor: '#db2777',
  },
  {
    match: /DesignatedEvacuationShelters/i,
    label: '指定避難所',
    fillColor: '#22c55e',
    fillOpacity: 0.55,
    lineColor: '#15803d',
    lineWidth: 2,
    circleColor: '#16a34a',
    textColor: '#14532d',
  },
  {
    match: /DesignatedEvacuationSites|^(?:P20)/i,
    label: '指定緊急避難場所・防災拠点',
    fillColor: '#14b8a6',
    fillOpacity: 0.55,
    lineColor: '#0f766e',
    lineWidth: 2,
    circleColor: '#0d9488',
    textColor: '#134e4a',
  },
  {
    match: /NaturalDisasterMonument/i,
    label: '自然災害伝承碑',
    fillColor: '#92400e',
    fillOpacity: 0.5,
    lineColor: '#78350f',
    lineWidth: 2,
    circleColor: '#b45309',
    textColor: '#78350f',
  },
  {
    match: /VolcanicEvacuationRelatedFacilities/i,
    label: '火山避難関連施設',
    fillColor: '#dc2626',
    fillOpacity: 0.5,
    lineColor: '#b91c1c',
    lineWidth: 2,
    circleColor: '#dc2626',
    textColor: '#7f1d1d',
  },
];

const DEFAULT_STYLE = {
  label: 'ハザード・地域データ',
  fillColor: '#6366f1',
  fillOpacity: 0.38,
  lineColor: '#4338ca',
  lineWidth: 1.8,
  circleColor: '#6366f1',
  textColor: '#312e81',
};

const HAS_JAPANESE_REGEX = /[\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF]/;

export function resolveHazardStyle(layer) {
  const candidates = [layer?.datasetId, layer?.fileName, layer?.id, layer?.name]
    .filter(Boolean)
    .map(String);

  for (const preset of HAZARD_STYLE_PRESETS) {
    if (candidates.some((key) => preset.match.test(key))) {
      return preset;
    }
  }
  return DEFAULT_STYLE;
}

function extractSubCategorySuffix(layer) {
  const raw = [layer?.titleJa, layer?.name, layer?.fileName, layer?.id].filter(Boolean).join(' ');

  if (/A53/i.test(raw)) {
    const probMatch = raw.match(/A53[_-](?:\d{2}|\d{4})[_-]0*(\d{2,4})(?:[_.-]|$)/i);
    if (probMatch) {
      return `（1/${Number(probMatch[1])}年確率）`;
    }
  }
  if (/想定最大|L2/i.test(raw)) return '（想定最大規模）';
  if (/計画規模|L1/i.test(raw)) return '（計画規模）';
  if (/高潮/i.test(raw)) return '（高潮）';
  if (/津波/i.test(raw)) return '（津波）';
  return '';
}

/**
 * 印刷凡例やUI向けにレイヤーの日本語表示名を解決する
 */
export function resolveHazardJapaneseName(layer) {
  let baseName = '';
  if (layer?.titleJa && HAS_JAPANESE_REGEX.test(layer.titleJa)) {
    baseName = layer.titleJa;
  } else if (layer?.name && HAS_JAPANESE_REGEX.test(layer.name)) {
    baseName = layer.name;
  } else {
    const preset = resolveHazardStyle(layer);
    if (preset && preset !== DEFAULT_STYLE) {
      baseName = preset.label;
    } else {
      const raw = String(layer?.name || layer?.fileName || layer?.id || 'ハザードデータ');
      baseName = raw.replace(/\.pmtiles$/i, '').replace(/^\[[^\]]+\]\s*/, '');
    }
  }

  const suffix = extractSubCategorySuffix(layer);
  if (suffix && !baseName.includes(suffix.replace(/[（）]/g, ''))) {
    return `${baseName}${suffix}`;
  }
  return baseName;
}
