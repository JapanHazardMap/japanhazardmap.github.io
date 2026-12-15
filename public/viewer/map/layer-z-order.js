// public/viewer/map/layer-z-order.js

import { classifyLayerCategory, inferCategoryFromMapLayerId } from './layer-category.js';

export { classifyLayerCategory, inferCategoryFromMapLayerId };

/**
 * 全地図レイヤーの Z 優先度（描画順: 数値が大きいほど手前）を一元管理する定義
 */
export const LAYER_Z_PRIORITY = {
  BASEMAP: 0,
  MSAB_FILL: 10,
  BROAD_REGIONAL_ZONE: 12, // 豪雪地帯（A22）・特殊土壌地帯（A23）などの広域指定区域（局地的被害想定区域より下）
  FAULT_PLANE_POLYGON: 13, // 震源断層面ポリゴン（AF02：局地的被害想定区域より下）
  EVACUATION_AGG_POLYGON: 15, // 指定避難所・指定緊急避難場所・自然災害伝承碑の集計ポリゴン（被害想定区域より下）
  MSAB_OUTLINE_AND_LABEL: 20,
  HAZARD_POLYGON: 30, // 洪水・津波・高潮・内水・土砂・急傾斜など各種被害想定区域
  COLLAPSE_ZONE_POLYGON: 32, // 家屋倒壊等氾濫想定区域（氾濫流・河岸侵食：浸水深ポリゴンの上に斜線ハッチングを重ねる）
  EVENT_HIGHLIGHT_POLYGON: 35, // 竜巻等の突風（発生点・消滅点集計ポリゴン）
  LINE_FEATURE: 40, // 緊急輸送道路・河川などのライン
  FAULT_TRACE_LINE: 45, // 活断層トレース線（AF01：ハザード面・一般ラインより上、避難所より下）
  POINT_AND_LABEL: 50, // ピクトグラム・ポイントマーカー・施設名ラベル
  OVERLAY_CIRCLE: 60, // 現在地周辺500m検索円
};

/**
 * レイヤーIDと種別カテゴリから Z 優先度スコアを算出する
 */
export function resolveLayerZPriority(mapLayerId, category = 'hazard') {
  if (mapLayerId === 'nearby-radius-circle-fill' || mapLayerId === 'nearby-radius-circle-line') {
    return LAYER_Z_PRIORITY.OVERLAY_CIRCLE;
  }
  if (!mapLayerId.startsWith('pmtiles-')) {
    return LAYER_Z_PRIORITY.BASEMAP;
  }

  // ポイント・ピクトグラム・施設名ラベルは最前面
  if (
    mapLayerId.endsWith('-symbol') ||
    mapLayerId.endsWith('-point') ||
    mapLayerId.endsWith('-label')
  ) {
    return LAYER_Z_PRIORITY.POINT_AND_LABEL;
  }

  // ライン地物
  if (mapLayerId.endsWith('-line')) {
    if (category === 'fault_trace') {
      return LAYER_Z_PRIORITY.FAULT_TRACE_LINE;
    }
    return LAYER_Z_PRIORITY.LINE_FEATURE;
  }

  // ポリゴン（塗り・枠線）のカテゴリ別優先度
  if (category === 'msab') {
    if (mapLayerId.endsWith('-poly-outline') || mapLayerId.endsWith('-poly-label')) {
      return LAYER_Z_PRIORITY.MSAB_OUTLINE_AND_LABEL;
    }
    return LAYER_Z_PRIORITY.MSAB_FILL;
  }

  if (category === 'broad_regional') {
    return LAYER_Z_PRIORITY.BROAD_REGIONAL_ZONE;
  }

  if (category === 'fault_plane') {
    return LAYER_Z_PRIORITY.FAULT_PLANE_POLYGON;
  }

  if (category === 'evacuation_agg') {
    return LAYER_Z_PRIORITY.EVACUATION_AGG_POLYGON;
  }

  if (category === 'collapse_zone') {
    return LAYER_Z_PRIORITY.COLLAPSE_ZONE_POLYGON;
  }

  if (category === 'event_highlight') {
    return LAYER_Z_PRIORITY.EVENT_HIGHLIGHT_POLYGON;
  }

  return LAYER_Z_PRIORITY.HAZARD_POLYGON;
}
