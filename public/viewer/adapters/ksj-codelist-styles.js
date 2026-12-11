// public/viewer/adapters/ksj-codelist-styles.js

import { ruleIndex } from '../ksj_codelist_rules/rule_index.js';
import {
  CODELIST_STYLE_PALETTES,
  STRING_DEPTH_FIELDS_BY_DATASET,
  isA53Layer,
  buildA53FillOpacityExpression,
} from './ksj-style-palettes.js';
import {
  buildNumericMatchExpression,
  buildStringDepthCaseExpression,
} from './ksj-style-expressions.js';

export { CODELIST_STYLE_PALETTES };

const PALETTE_RULE_PRIORITY = ['depthRank6', 'depthRank', 'depthRank3', 'zoneType'];

function normalizePaletteKey(ruleListName) {
  if (ruleListName === 'depthRank') return 'depthRank6';
  return CODELIST_STYLE_PALETTES[ruleListName] ? ruleListName : null;
}

export function extractDatasetId(layer) {
  if (layer?.datasetId && ruleIndex[layer.datasetId]) {
    return layer.datasetId;
  }
  const token = `${layer?.datasetId || ''} ${layer?.fileName || ''} ${layer?.id || ''}`;
  for (const id of Object.keys(ruleIndex)) {
    if (id === 'generic') continue;
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|[^A-Za-z0-9])${escaped}(?:[^A-Za-z0-9]|$)`, 'i').test(token)) {
      return id;
    }
  }
  return null;
}

/**
 * rule_index.js および文字列ランク区分定義から対象レイヤーのスタイル仕様を解決する
 */
export function resolveCodeListStyleSpec(layer) {
  const datasetId = extractDatasetId(layer);
  if (!datasetId) return null;

  const matchedEntries = [];
  const rules = ruleIndex[datasetId]?.rules || {};

  for (const targetRule of PALETTE_RULE_PRIORITY) {
    const fields = Object.entries(rules)
      .filter(([, listName]) => listName === targetRule)
      .map(([fieldCode]) => fieldCode);

    if (fields.length > 0) {
      const paletteKey = normalizePaletteKey(targetRule);
      const palette = CODELIST_STYLE_PALETTES[paletteKey];
      if (palette) {
        matchedEntries.push({ mode: 'code', paletteKey, palette, fields });
      }
    }
  }

  const stringDepthFields = STRING_DEPTH_FIELDS_BY_DATASET[datasetId];
  if (Array.isArray(stringDepthFields) && stringDepthFields.length > 0) {
    matchedEntries.push({
      mode: 'stringDepth',
      paletteKey: 'depthRank6',
      palette: CODELIST_STYLE_PALETTES.depthRank6,
      fields: stringDepthFields,
    });
  }

  return matchedEntries.length > 0 ? { datasetId, entries: matchedEntries } : null;
}

/**
 * MapLibre 用のデータ駆動 fill-color / fill-opacity を解決する
 */
export function resolveDataDrivenFillPaint(layer, stylePreset) {
  const spec = resolveCodeListStyleSpec(layer);
  if (!spec) {
    return {
      fillColor: stylePreset.fillColor,
      fillOpacity: stylePreset.fillOpacity,
    };
  }

  let fillColor = stylePreset.fillColor;
  for (let i = spec.entries.length - 1; i >= 0; i--) {
    const entry = spec.entries[i];
    fillColor =
      entry.mode === 'stringDepth'
        ? buildStringDepthCaseExpression(entry, fillColor)
        : buildNumericMatchExpression(entry, fillColor);
  }

  const fillOpacity = isA53Layer(layer)
    ? buildA53FillOpacityExpression(stylePreset.fillOpacity)
    : stylePreset.fillOpacity;

  return { fillColor, fillOpacity };
}
