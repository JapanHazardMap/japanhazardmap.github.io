// public/viewer/map/layer-category.js

const BROAD_REGIONAL_ZONE_PATTERN = /(?:^|[^A-Za-z0-9])(?:A22|A23)(?:[^A-Za-z0-9]|$)/i;

const COLLAPSE_ZONE_PATTERN =
  /(?:^|[^A-Za-z0-9])A31a[_-](?:41|42|40|50)(?:[_.-]|$)|家屋倒壊|氾濫流|河岸侵食|河岸浸食/i;

const LOW_PRIORITY_AGG_PATTERN =
  /DesignatedEvacuation|NaturalDisasterMonument|(?:^|[^A-Za-z0-9])P20(?:[^A-Za-z0-9]|$)|(?:^|[_-])27000_[12](?:[_.-]|$)|(?:^|[_-])\d{8}_agg(?:[_.-]|$)|指定避難所|指定緊急避難場所|自然災害伝承碑/i;

function detectFaultCategory(token) {
  if (/(?:^|[^A-Za-z0-9])AF02(?:[^A-Za-z0-9]|$)/i.test(token)) {
    return 'fault_plane';
  }
  if (/(?:^|[^A-Za-z0-9])(AF01|active_fault)(?:[^A-Za-z0-9]|$)/i.test(token)) {
    return 'fault_trace';
  }
  return null;
}

/**
 * レイヤー定義から種別カテゴリを判定する
 */
export function classifyLayerCategory(layer) {
  const token = [
    layer?.pipelineId,
    layer?.datasetId,
    layer?.fileName,
    layer?.id,
    layer?.name,
    layer?.titleJa,
  ]
    .filter(Boolean)
    .join(' ');

  if (/(?:^|[^A-Za-z0-9])MSAB(?:[_-]|$)/i.test(token)) {
    return 'msab';
  }

  const faultCat = detectFaultCategory(token);
  if (faultCat) {
    return faultCat;
  }

  if (BROAD_REGIONAL_ZONE_PATTERN.test(token)) {
    return 'broad_regional';
  }

  if (LOW_PRIORITY_AGG_PATTERN.test(token)) {
    return 'evacuation_agg';
  }

  if (COLLAPSE_ZONE_PATTERN.test(token)) {
    return 'collapse_zone';
  }

  if (
    /AppearancePoint_Gust|DisappearancePoint_Gust|(?:^|[^A-Za-z0-9])A30b(?:[^A-Za-z0-9]|$)/i.test(
      token,
    )
  ) {
    return 'event_highlight';
  }

  return 'hazard';
}

/**
 * 既存マップレイヤーIDから種別カテゴリを推定する（addLayerWithPriority の挿入位置判定用）
 */
export function inferCategoryFromMapLayerId(map, mapLayerId) {
  const faultCat = detectFaultCategory(mapLayerId);
  if (faultCat) {
    return faultCat;
  }

  const sourceId = mapLayerId.replace(
    /-(poly-label|label|symbol|point|line|poly-outline-halo|poly-outline|fill)$/,
    '',
  );

  if (
    Boolean(map.getLayer(`${sourceId}-poly-outline`)) ||
    Boolean(map.getLayer(`${sourceId}-poly-label`)) ||
    /msab/i.test(mapLayerId)
  ) {
    return 'msab';
  }

  if (BROAD_REGIONAL_ZONE_PATTERN.test(mapLayerId)) {
    return 'broad_regional';
  }

  if (LOW_PRIORITY_AGG_PATTERN.test(mapLayerId)) {
    return 'evacuation_agg';
  }

  if (COLLAPSE_ZONE_PATTERN.test(mapLayerId)) {
    return 'collapse_zone';
  }

  if (/AppearancePoint_Gust|DisappearancePoint_Gust|(?:^|[_-])A30b(?:[_.-]|$)/i.test(mapLayerId)) {
    return 'event_highlight';
  }

  return 'hazard';
}
