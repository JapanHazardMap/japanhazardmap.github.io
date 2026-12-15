// public/viewer/print/print-legend-entry-builders.js
import { resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { JSHIS_FAULT_PALETTES } from '../adapters/jshis-fault-styles.js';
import { formatSourceTagsSuffix } from './print-legend-source.js';

export function appendFaultLegendEntries(
  ctx,
  entries,
  faultTraceLayers,
  faultPlaneLayers,
  swatchSize,
  gap,
  initialMaxW,
) {
  let maxTextW = initialMaxW;

  if (faultTraceLayers.length > 0) {
    const sourceSuffix = formatSourceTagsSuffix(faultTraceLayers);
    const groupHeaderLabel = `▼ 活断層トレース線${sourceSuffix}`;
    const headerTextW = ctx.measureText(groupHeaderLabel).width;
    if (headerTextW > maxTextW) maxTextW = headerTextW;
    entries.push({ kind: 'groupHeader', label: groupHeaderLabel });

    for (const item of JSHIS_FAULT_PALETTES.faultTrace.legendItems) {
      const textW = swatchSize + gap + ctx.measureText(item.label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        kind: 'line',
        label: item.label,
        lineColor: item.color,
      });
    }
  }

  if (faultPlaneLayers.length > 0) {
    const p = JSHIS_FAULT_PALETTES.faultPlane;
    const sourceSuffix = formatSourceTagsSuffix(faultPlaneLayers);
    for (const item of p.legendItems) {
      const label = `${item.label}${sourceSuffix}`;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        kind: 'dashedSwatch',
        label,
        fillColor: item.color,
        fillOpacity: p.fillOpacity,
        lineColor: item.lineColor || p.polyLineColor,
      });
    }
  }

  return maxTextW;
}

export function appendCodeListLegendEntries(
  ctx,
  entries,
  activeCodeListPalettes,
  visibleCodeListRanks,
  swatchSize,
  gap,
  initialMaxW,
) {
  let maxTextW = initialMaxW;

  for (const [groupKey, { legendItems, layers }] of activeCodeListPalettes.entries()) {
    const visibleRanks =
      visibleCodeListRanks instanceof Map ? visibleCodeListRanks.get(groupKey) : null;

    const visibleItems = legendItems.filter(
      (item) => !(visibleRanks instanceof Set && !visibleRanks.has(item.rank)),
    );
    if (visibleItems.length === 0) continue;

    // 洪水浸水想定区域のサブ区分（想定最大規模・家屋倒壊等など）は統合して1つの見出しにまとめる
    const uniqueNames = [
      ...new Set(
        layers.map((l) => resolveHazardJapaneseName(l).replace(/（[^）]+）$/g, '')).filter(Boolean),
      ),
    ];
    const sourceSuffix = formatSourceTagsSuffix(layers);
    const groupHeaderLabel = `▼ ${uniqueNames.join('・')}${sourceSuffix}`;
    const headerTextW = ctx.measureText(groupHeaderLabel).width;
    if (headerTextW > maxTextW) maxTextW = headerTextW;
    entries.push({
      kind: 'groupHeader',
      label: groupHeaderLabel,
    });

    for (const item of visibleItems) {
      const textW = swatchSize + gap + ctx.measureText(item.label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        kind: 'swatch',
        label: item.label,
        fillColor: item.color,
        lineColor: item.lineColor || '#64748b',
      });
    }
  }

  return maxTextW;
}
