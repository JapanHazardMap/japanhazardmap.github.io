// public/viewer/print/hazard-dataset-filter.js
import {
  DATASET_GROUP_ALIASES,
  isAggPolygonLayer,
  isDefaultSupportLayer,
  getA31aScenarioCode,
  getA53ReturnPeriod,
  expandDatasetTokens,
  matchesSingleToken,
  getLayerShareCode,
} from './hazard-dataset-tokens.js';

export { DATASET_GROUP_ALIASES, isAggPolygonLayer, isDefaultSupportLayer };

export function selectRepresentativeHazardLayers(candidates, allowedDatasets = null) {
  const list = Array.isArray(candidates) ? candidates : [];
  const rawSet =
    allowedDatasets instanceof Set
      ? new Set(Array.from(allowedDatasets).map((s) => String(s).trim().toUpperCase()))
      : null;
  const hasFilter = rawSet !== null && rawSet.size > 0;
  const isAllMode = !hasFilter || rawSet.has('ALL');
  const expanded = hasFilter && !isAllMode ? expandDatasetTokens(rawSet) : null;

  const hasA31a20 = list.some(
    (item) =>
      String(item?.datasetId || '').toUpperCase() === 'A31A' && getA31aScenarioCode(item) === '20',
  );

  let maxA53Period = 0;
  for (const item of list) {
    if (String(item?.datasetId || '').toUpperCase() === 'A53') {
      maxA53Period = Math.max(maxA53Period, getA53ReturnPeriod(item));
    }
  }

  return list.filter((item) => {
    const dsId = String(item?.datasetId || '')
      .trim()
      .toUpperCase();
    if (isAggPolygonLayer(item)) return false;

    if (!isAllMode) {
      if (isDefaultSupportLayer(item)) return true;
      let matched = false;
      for (const tk of expanded) {
        if (matchesSingleToken(item, tk)) {
          matched = true;
          break;
        }
      }
      if (!matched) return false;
      if (dsId === 'A53' && !rawSet.has('A53')) {
        if (hasA31a20) return false;
        if (maxA53Period > 0 && getA53ReturnPeriod(item) !== maxA53Period) return false;
      }
      return true;
    }

    if (dsId === 'A31A') {
      const sub = getA31aScenarioCode(item);
      return sub === '20' || sub === '41' || sub === '42' || sub === null;
    }
    if (dsId === 'A53') {
      if (hasA31a20) return false;
      return maxA53Period === 0 || getA53ReturnPeriod(item) === maxA53Period;
    }
    return true;
  });
}

export function extractShareDatasetsFromLayers(activeLayers, requestedDatasets = null) {
  const reqList = Array.isArray(requestedDatasets)
    ? requestedDatasets.map((s) => String(s).trim().toUpperCase()).filter(Boolean)
    : [];

  if (reqList.includes('ALL')) {
    return ['ALL'];
  }

  const result = [];
  const coveredTokens = new Set();

  for (const req of reqList) {
    if (!result.includes(req)) result.push(req);
    if (DATASET_GROUP_ALIASES[req]) {
      for (const member of DATASET_GROUP_ALIASES[req]) {
        coveredTokens.add(member);
        if (member === 'A31A_20') coveredTokens.add('A31A');
      }
    } else {
      coveredTokens.add(req);
      if (req === 'A31A') coveredTokens.add('A31A_20');
    }
  }

  if (activeLayers && activeLayers.size > 0) {
    for (const layer of activeLayers.values()) {
      const id = String(layer?.datasetId || '')
        .trim()
        .toUpperCase();
      if (!id || id === 'N03' || id.startsWith('MSAB') || isDefaultSupportLayer(layer)) continue;

      const shareCode = getLayerShareCode(layer);
      if (!shareCode || coveredTokens.has(shareCode) || result.includes(shareCode)) continue;
      result.push(shareCode);
    }
  }

  return result.length > 0 ? result : null;
}
