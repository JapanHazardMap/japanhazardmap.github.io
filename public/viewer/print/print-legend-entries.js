// public/viewer/print/print-legend-entries.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from '../adapters/pictogram-sprite-expressions.js';
import { resolveJshisFaultPaint } from '../adapters/jshis-fault-styles.js';
import { resolveCollapseZoneSpec } from '../adapters/hazard-hatch-patterns.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';
import { formatSourceTagsSuffix } from './print-legend-source.js';
import {
  appendFaultLegendEntries,
  appendCodeListLegendEntries,
} from './print-legend-entry-builders.js';

const FACILITY_PICTOGRAM_PATTERN =
  /DesignatedEvacuation|NaturalDisasterMonument|VolcanicEvacuation|(?:^|[_/\-])P20(?:[_.-]|$)|(?:^|[_/\-])\d{5}_[12](?:[_.-]|$)|(?:^|[_/\-])000250767(?:[_.-]|$)|(?:^|[_/\-])vdpf_|(?:^|[_/\-])20\d{6}_\d{5}(?:[_.-]|$)/i;

function isFacilityPictogramCategoryLayer(layer) {
  if (resolvePictogramSpriteSpec(layer)) return true;
  const token = [layer?.datasetId, layer?.fileName, layer?.id, layer?.name]
    .filter(Boolean)
    .join(' ');
  return FACILITY_PICTOGRAM_PATTERN.test(token);
}

export function collectLegendEntries(
  ctx,
  activeLayers,
  visibleSpriteIds,
  visibleCodeListRanks,
  swatchSize,
  gap,
  initialMaxW,
  drawCenterPin = true,
  isDemoLocation = false,
) {
  let maxTextW = initialMaxW;
  const groupedSwatches = new Map();
  const groupedHatches = new Map();
  const activeCodeListPalettes = new Map();
  const pictogramLayers = [];
  const faultTraceLayers = [];
  const faultPlaneLayers = [];

  for (const layer of activeLayers.values()) {
    if (isFacilityPictogramCategoryLayer(layer)) {
      pictogramLayers.push(layer);
      continue;
    }

    const collapseSpec = resolveCollapseZoneSpec(layer);
    if (collapseSpec) {
      if (!groupedHatches.has(collapseSpec.subType)) {
        groupedHatches.set(collapseSpec.subType, {
          spec: collapseSpec,
          layers: [],
        });
      }
      groupedHatches.get(collapseSpec.subType).layers.push(layer);
      continue;
    }

    const faultPaint = resolveJshisFaultPaint(layer);
    if (faultPaint) {
      if (faultPaint.subType === 'AF01') {
        faultTraceLayers.push(layer);
      } else if (faultPaint.subType === 'AF02') {
        faultPlaneLayers.push(layer);
      }
      continue;
    }

    const spec = resolveCodeListStyleSpec(layer);
    if (spec) {
      const primary = spec.entries[0];
      if (primary) {
        const gKey = primary.palette.groupKey;
        if (!activeCodeListPalettes.has(gKey)) {
          activeCodeListPalettes.set(gKey, {
            legendItems: primary.palette.legendItems,
            layers: [],
          });
        }
        activeCodeListPalettes.get(gKey).layers.push(layer);
      }
      continue;
    }

    const preset = resolveHazardStyle(layer);
    const baseName = resolveHazardJapaneseName(layer);
    const dedupKey = `${baseName}__${preset.fillColor}__${preset.lineColor}`;
    if (!groupedSwatches.has(dedupKey)) {
      groupedSwatches.set(dedupKey, {
        baseName,
        fillColor: preset.fillColor,
        lineColor: preset.lineColor,
        layers: [],
      });
    }
    groupedSwatches.get(dedupKey).layers.push(layer);
  }

  const entries = [];

  if (drawCenterPin) {
    const pinLabel = isDemoLocation
      ? '中心地点（デモ地点・柏原市安堂駅周辺）'
      : '中心地点（指定座標）';
    const textW = swatchSize + gap + ctx.measureText(pinLabel).width;
    if (textW > maxTextW) maxTextW = textW;
    entries.push({ kind: 'centerPin', label: pinLabel });
  }

  if (pictogramLayers.length > 0 && visibleSpriteIds && visibleSpriteIds.size > 0) {
    const pictoSourceSuffix = formatSourceTagsSuffix(pictogramLayers);
    let addedPictoCount = 0;
    for (const spriteId of visibleSpriteIds) {
      const baseLabel = SPRITE_LEGEND_LABELS[spriteId];
      if (!baseLabel) continue;
      const label =
        addedPictoCount === 0 && pictoSourceSuffix ? `${baseLabel}${pictoSourceSuffix}` : baseLabel;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({ kind: 'sprite', spriteId, label });
      addedPictoCount++;
    }
  }

  maxTextW = appendFaultLegendEntries(
    ctx,
    entries,
    faultTraceLayers,
    faultPlaneLayers,
    swatchSize,
    gap,
    maxTextW,
  );

  for (const { spec, layers } of groupedHatches.values()) {
    const sourceSuffix = formatSourceTagsSuffix(layers);
    const label = `${spec.label}${sourceSuffix}`;
    const textW = swatchSize + gap + ctx.measureText(label).width;
    if (textW > maxTextW) maxTextW = textW;
    entries.push({
      kind: 'hatchSwatch',
      label,
      strokeColor: spec.strokeColor,
      lineColor: spec.lineColor,
      fillTint: spec.fillTint,
      direction: spec.direction,
    });
  }

  for (const item of groupedSwatches.values()) {
    const sourceSuffix = formatSourceTagsSuffix(item.layers);
    const label = `${item.baseName}${sourceSuffix}`;
    const textW = swatchSize + gap + ctx.measureText(label).width;
    if (textW > maxTextW) maxTextW = textW;
    entries.push({
      kind: 'swatch',
      label,
      fillColor: item.fillColor,
      lineColor: item.lineColor,
    });
  }

  maxTextW = appendCodeListLegendEntries(
    ctx,
    entries,
    activeCodeListPalettes,
    visibleCodeListRanks,
    swatchSize,
    gap,
    maxTextW,
  );

  return { entries, maxTextW };
}
