// public/viewer/adapters/ksj-style-palettes.js

/**
 * コードリスト種別ごとの共通カラーパレットと凡例定義
 */
export const CODELIST_STYLE_PALETTES = {
  // 6段階浸水深ランク（水色〜青色〜薄紫系統のグラデーション）
  depthRank6: {
    groupKey: 'depthRank6',
    colors: {
      1: '#bae6fd', // 0〜0.5m未満（淡い水色）
      2: '#38bdf8', // 0.5〜3.0m未満（スカイブルー）
      3: '#0284c7', // 3.0〜5.0m未満（鮮やかな青）
      4: '#1d4ed8', // 5.0〜10.0m未満（濃い青）
      5: '#6366f1', // 10.0〜20.0m未満（青紫・インディゴ）
      6: '#9333ea', // 20.0m以上（薄紫〜紫）
    },
    legendItems: [
      { label: '浸水深 0〜0.5m未満', color: '#bae6fd', lineColor: '#0284c7' },
      { label: '浸水深 0.5〜3.0m未満', color: '#38bdf8', lineColor: '#0284c7' },
      { label: '浸水深 3.0〜5.0m未満', color: '#0284c7', lineColor: '#0369a1' },
      { label: '浸水深 5.0〜10.0m未満', color: '#1d4ed8', lineColor: '#1e40af' },
      { label: '浸水深 10.0〜20.0m未満', color: '#6366f1', lineColor: '#4338ca' },
      { label: '浸水深 20.0m以上', color: '#9333ea', lineColor: '#6b21a8' },
    ],
  },

  // 3段階浸水深ランク（A53_003 等）
  depthRank3: {
    groupKey: 'depthRank3',
    colors: {
      1: '#bae6fd', // 0〜0.5m未満
      2: '#0284c7', // 0.5〜3.0m未満
      3: '#6366f1', // 3.0m以上
    },
    legendItems: [
      { label: '浸水深 0〜0.5m未満', color: '#bae6fd', lineColor: '#0284c7' },
      { label: '浸水深 0.5〜3.0m未満', color: '#0284c7', lineColor: '#0369a1' },
      { label: '浸水深 3.0m以上', color: '#6366f1', lineColor: '#4338ca' },
    ],
  },

  // 土砂災害警戒区域・特別警戒区域区分（A33_002）
  zoneType: {
    groupKey: 'zoneType',
    colors: {
      1: '#facc15', // 土砂災害警戒区域（イエローゾーン）
      2: '#ef4444', // 土砂災害特別警戒区域（レッドゾーン）
      3: '#fde047', // 土砂災害警戒区域（指定前）
      4: '#f87171', // 土砂災害特別警戒区域（指定前）
    },
    legendItems: [
      { label: '土砂災害警戒区域（イエロー）', color: '#facc15', lineColor: '#ca8a04' },
      { label: '土砂災害特別警戒区域（レッド）', color: '#ef4444', lineColor: '#b91c1c' },
    ],
  },
};

// 都道府県ごとに文字列で格納される浸水深区分フィールド定義（passthroughFields 対象）
export const STRING_DEPTH_FIELDS_BY_DATASET = {
  A40: ['A40_003'], // 津波浸水想定
  A49: ['A49_003'], // 高潮浸水想定区域
  A51: ['A51_005'], // 雨水出水（内水）浸水想定区域
};

export function isA53Layer(layer) {
  const token = `${layer?.datasetId || ''} ${layer?.fileName || ''} ${layer?.id || ''}`;
  return /(?:^|[^A-Za-z0-9])A53(?:[^A-Za-z0-9]|$)/i.test(token);
}

export function buildA53FillOpacityExpression(baseOpacity) {
  return [
    'case',
    ['has', 'A53_005'],
    [
      'interpolate',
      ['linear'],
      ['to-number', ['coalesce', ['get', 'A53_005'], 50]],
      10,
      Math.min(0.68, baseOpacity + 0.2),
      30,
      Math.min(0.58, baseOpacity + 0.12),
      50,
      baseOpacity,
      100,
      Math.max(0.28, baseOpacity - 0.1),
      150,
      Math.max(0.24, baseOpacity - 0.14),
    ],
    baseOpacity,
  ];
}
