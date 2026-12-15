// public/viewer/print-legend-draw.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from '../adapters/pictogram-sprite-expressions.js';
import { SPRITE_LEGEND_LABELS } from './print-legend-icons.js';

function collectLegendEntries(ctx, activeLayers, visibleSpriteIds, swatchSize, gap, initialMaxW) {
  let maxTextW = initialMaxW;
  const uniqueEntriesMap = new Map();
  const activeCodeListPalettes = new Map();
  let hasAnyPictogramLayer = false;

  for (const layer of activeLayers.values()) {
    if (resolvePictogramSpriteSpec(layer)) {
      hasAnyPictogramLayer = true;
      continue;
    }

    const spec = resolveCodeListStyleSpec(layer);
    if (spec) {
      const primary = spec.entries[0];
      if (primary && !activeCodeListPalettes.has(primary.palette.groupKey)) {
        activeCodeListPalettes.set(primary.palette.groupKey, primary.palette.legendItems);
      }
      continue;
    }

    const preset = resolveHazardStyle(layer);
    const label = resolveHazardJapaneseName(layer);
    const dedupKey = `${label}__${preset.fillColor}__${preset.lineColor}`;
    if (!uniqueEntriesMap.has(dedupKey)) {
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      uniqueEntriesMap.set(dedupKey, {
        kind: 'swatch',
        label,
        fillColor: preset.fillColor,
        lineColor: preset.lineColor,
      });
    }
  }

  const entries = Array.from(uniqueEntriesMap.values());

  if (hasAnyPictogramLayer && visibleSpriteIds && visibleSpriteIds.size > 0) {
    for (const spriteId of visibleSpriteIds) {
      const label = SPRITE_LEGEND_LABELS[spriteId];
      if (!label) continue;
      const textW = swatchSize + gap + ctx.measureText(label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({ kind: 'sprite', spriteId, label });
    }
  }

  for (const legendItems of activeCodeListPalettes.values()) {
    for (const item of legendItems) {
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

  return { entries, maxTextW };
}

/**
 * 出力Canvasの左下に重ね合わせ済みレイヤーの凡例ボックスを描画する（ピクトグラム対応）
 */
export function drawActiveLayersLegend(
  ctx,
  outW,
  outH,
  activeLayers,
  safeMargin,
  { visibleSpriteIds = null, spriteBundle = null } = {},
) {
  if (!activeLayers || activeLayers.size === 0) return null;

  const fontSize = Math.max(11, Math.round(outW * 0.013));
  const lineHeight = Math.round(fontSize * 1.55);
  const pad = Math.round(fontSize * 0.65);
  const swatchSize = Math.round(fontSize * 1.15);
  const gap = Math.round(fontSize * 0.55);

  ctx.font = `bold ${fontSize}px sans-serif`;
  const headerText = '【表示レイヤー凡例】';
  const headerW = ctx.measureText(headerText).width;

  ctx.font = `${fontSize}px sans-serif`;
  const { entries, maxTextW } = collectLegendEntries(
    ctx,
    activeLayers,
    visibleSpriteIds,
    swatchSize,
    gap,
    headerW,
  );

  if (entries.length === 0) return null;

  // スケールバー＋方位記号分の高さを上部に必ず残す
  const scaleReserveH = Math.round(fontSize * 6.8);
  const maxAllowedH = Math.max(lineHeight * 3, outH - safeMargin * 2 - scaleReserveH);

  const maxRowsPerCol = Math.max(1, Math.floor((maxAllowedH - pad * 2) / lineHeight) - 1);

  const numCols = Math.max(1, Math.ceil(entries.length / maxRowsPerCol));
  const rowsInFirstCol = Math.min(entries.length, maxRowsPerCol);

  const maxAllowedTotalW = Math.round(outW * 0.68);
  const colGap = Math.round(fontSize * 1.1);
  const rawColW = maxTextW;
  const colW = Math.min(
    rawColW,
    Math.max(80, Math.floor((maxAllowedTotalW - pad * 2 - colGap * (numCols - 1)) / numCols)),
  );

  const boxW = pad * 2 + colW * numCols + colGap * (numCols - 1);
  const boxH = pad * 2 + lineHeight * (rowsInFirstCol + 1);
  const boxX = safeMargin;
  const boxY = Math.max(safeMargin + scaleReserveH, outH - boxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1, Math.round(outW * 0.0012));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillText(headerText, boxX + pad, boxY + pad + fontSize);

  ctx.font = `${fontSize}px sans-serif`;
  entries.forEach((entry, idx) => {
    const colIdx = Math.floor(idx / maxRowsPerCol);
    const rowIdx = idx % maxRowsPerCol;

    const itemX = boxX + pad + colIdx * (colW + colGap);
    const rowY = boxY + pad + lineHeight * (rowIdx + 1);
    const iconY = rowY + Math.round((fontSize - swatchSize) * 0.35);

    if (entry.kind === 'sprite' && spriteBundle?.manifest?.[entry.spriteId]) {
      const rect = spriteBundle.manifest[entry.spriteId];
      ctx.drawImage(
        spriteBundle.image,
        rect.x,
        rect.y,
        rect.width,
        rect.height,
        itemX,
        iconY,
        swatchSize,
        swatchSize,
      );
    } else {
      ctx.fillStyle = entry.fillColor || '#6366f1';
      ctx.fillRect(itemX, iconY, swatchSize, swatchSize);
      ctx.strokeStyle = entry.lineColor || '#4338ca';
      ctx.strokeRect(itemX, iconY, swatchSize, swatchSize);
    }

    ctx.fillStyle = '#1e293b';
    ctx.fillText(entry.label, itemX + swatchSize + gap, rowY + fontSize, colW - swatchSize - gap);
  });

  return { topY: boxY, width: boxW };
}
