// public/viewer/print-canvas.js

import { resolveHazardStyle, resolveHazardJapaneseName } from './hazard-styles.js';
import { resolveCodeListStyleSpec } from './adapters/ksj-codelist-styles.js';

/**
 * 出力Canvasの左下に重ね合わせ済みレイヤーの凡例ボックスを描画する
 */
export function drawActiveLayersLegend(ctx, outW, outH, activeLayers) {
  if (!activeLayers || activeLayers.size === 0) return;

  const items = Array.from(activeLayers.values());
  const fontSize = Math.max(11, Math.round(outW * 0.013));
  const lineHeight = Math.round(fontSize * 1.45);
  const pad = Math.round(fontSize * 0.65);
  const swatchSize = Math.round(fontSize * 0.95);
  const gap = Math.round(fontSize * 0.5);

  ctx.font = `bold ${fontSize}px sans-serif`;
  const headerText = '【表示レイヤー凡例】';
  let maxTextW = ctx.measureText(headerText).width;

  ctx.font = `${fontSize}px sans-serif`;
  const uniqueEntriesMap = new Map();
  const activeCodeListPalettes = new Map();

  for (const layer of items) {
    const spec = resolveCodeListStyleSpec(layer);
    if (spec) {
      // 最優先パレット（例: A53/A31a なら depthRank6、A33 なら zoneType）を凡例登録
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
        label,
        fillColor: preset.fillColor,
        lineColor: preset.lineColor,
      });
    }
  }

  const entries = Array.from(uniqueEntriesMap.values());
  for (const legendItems of activeCodeListPalettes.values()) {
    for (const item of legendItems) {
      const textW = swatchSize + gap + ctx.measureText(item.label).width;
      if (textW > maxTextW) maxTextW = textW;
      entries.push({
        label: item.label,
        fillColor: item.color,
        lineColor: item.lineColor || '#64748b',
      });
    }
  }

  const maxAllowedW = Math.round(outW * 0.6);
  const boxW = Math.min(maxAllowedW, maxTextW + pad * 2);
  const boxH = pad * 2 + lineHeight * (entries.length + 1);
  const margin = Math.round(fontSize * 0.7);
  const boxX = margin;
  const boxY = Math.max(margin, outH - boxH - margin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1, Math.round(outW * 0.0012));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  ctx.fillText(headerText, boxX + pad, boxY + pad + fontSize);

  ctx.font = `${fontSize}px sans-serif`;
  entries.forEach(({ label, fillColor, lineColor }, idx) => {
    const rowY = boxY + pad + lineHeight * (idx + 1);
    const swatchY = rowY + Math.round((fontSize - swatchSize) * 0.25);

    ctx.fillStyle = fillColor;
    ctx.fillRect(boxX + pad, swatchY, swatchSize, swatchSize);
    ctx.strokeStyle = lineColor;
    ctx.strokeRect(boxX + pad, swatchY, swatchSize, swatchSize);

    ctx.fillStyle = '#1e293b';
    ctx.fillText(
      label,
      boxX + pad + swatchSize + gap,
      rowY + fontSize,
      boxW - pad * 2 - swatchSize - gap,
    );
  });
}

/**
 * 地図Canvasから赤枠内の領域を指定倍率で切り出し、凡例と出典クレジットを描画する
 */
export function renderPrintFrameToCanvas({
  mapCanvas,
  frameEl,
  multiplier,
  drawLegend,
  activeLayers,
}) {
  const mapRect = mapCanvas.getBoundingClientRect();
  const frameRect = frameEl.getBoundingClientRect();

  const scaleX = mapCanvas.width / mapRect.width;
  const scaleY = mapCanvas.height / mapRect.height;

  const sx = Math.max(0, (frameRect.left - mapRect.left) * scaleX);
  const sy = Math.max(0, (frameRect.top - mapRect.top) * scaleY);
  const sw = Math.min(mapCanvas.width - sx, frameRect.width * scaleX);
  const sh = Math.min(mapCanvas.height - sy, frameRect.height * scaleY);

  const outW = Math.max(1, Math.round(sw * multiplier));
  const outH = Math.max(1, Math.round(sh * multiplier));

  const outCanvas = document.createElement('canvas');
  outCanvas.width = outW;
  outCanvas.height = outH;
  const ctx = outCanvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.drawImage(mapCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

  if (drawLegend && activeLayers.size > 0) {
    drawActiveLayersLegend(ctx, outW, outH, activeLayers);
  }

  const fontSize = Math.max(11, Math.round(outW * 0.014));
  ctx.font = `${fontSize}px sans-serif`;
  const credit = '出典: 国土地理院 / Japan Hazard Map';
  const textMetrics = ctx.measureText(credit);
  const pad = Math.round(fontSize * 0.45);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.fillRect(
    outW - textMetrics.width - pad * 2,
    outH - fontSize - pad * 2,
    textMetrics.width + pad * 2,
    fontSize + pad * 2,
  );
  ctx.fillStyle = '#0f172a';
  ctx.fillText(credit, outW - textMetrics.width - pad, outH - pad * 1.2);

  return { outCanvas, outW, outH };
}
