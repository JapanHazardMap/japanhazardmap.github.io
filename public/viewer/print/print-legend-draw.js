// public/viewer/print/print-legend-draw.js
import { collectLegendEntries } from './print-legend-entries.js';
import { isJshisFaultLayer } from '../adapters/jshis-fault-styles.js';
import { wrapCanvasTextLines, renderLegendBoxOnCanvas } from './print-legend-box.js';

const LEGEND_DISCLAIMER_BASE =
  '※本図は自治体の公式ハザードマップや避難指示の根拠となるものではありません。公開時点の情報であり、地震の揺れやすさ・液状化等は対象外です。未整備地域があるため白抜き＝安全とは限りません。必ず各自治体の公式ハザードマップもご確認ください。';

const LEGEND_DISCLAIMER_WITH_FAULT =
  '※本図は自治体の公式ハザードマップや避難指示の根拠となるものではありません。公開時点の情報であり、震度分布・液状化等は対象外です。活断層の位置は概略であり、未整備地域もあるため白抜き＝安全とは限りません。必ず各自治体の公式ハザードマップもご確認ください。';

/**
 * 出力Canvasの左下に重ね合わせ済みレイヤーの凡例ボックスを描画する
 */
export function drawActiveLayersLegend(
  ctx,
  outW,
  outH,
  activeLayers,
  safeMargin,
  {
    visibleSpriteIds = null,
    visibleCodeListRanks = null,
    spriteBundle = null,
    drawCenterPin = true,
    isDemoLocation = false,
    tileLoadWarning = false,
  } = {},
) {
  if (!drawCenterPin && !tileLoadWarning && (!activeLayers || activeLayers.size === 0)) {
    return null;
  }

  const hasFaultLayer =
    activeLayers && Array.from(activeLayers.values()).some((l) => isJshisFaultLayer(l));
  const disclaimerText = hasFaultLayer ? LEGEND_DISCLAIMER_WITH_FAULT : LEGEND_DISCLAIMER_BASE;

  const refDim = Math.max(outW, outH);
  const fontSize = Math.max(10, Math.round(refDim * 0.0062));
  const lineHeight = Math.round(fontSize * 1.32);
  const pad = Math.round(fontSize * 0.55);
  const swatchSize = Math.round(fontSize * 1.0);
  const gap = Math.round(fontSize * 0.42);

  ctx.font = `bold ${fontSize}px sans-serif`;
  const headerText = tileLoadWarning
    ? '【⚠️ 警告：一部データの読込に失敗・タイムアウトしました（欠落の可能性あり）】'
    : isDemoLocation
      ? '【凡例・データ出典（※デモ地点表示中）】'
      : '【凡例・データ出典】';
  const headerW = ctx.measureText(headerText).width;

  ctx.font = `${fontSize}px sans-serif`;
  const { entries, maxTextW } = collectLegendEntries(
    ctx,
    activeLayers || new Map(),
    visibleSpriteIds,
    visibleCodeListRanks,
    swatchSize,
    gap,
    headerW,
    drawCenterPin,
    isDemoLocation,
  );

  if (entries.length === 0 && !tileLoadWarning) return null;

  const disclaimerFontSize = Math.max(9, Math.round(fontSize * 0.85));
  const disclaimerLineHeight = Math.round(disclaimerFontSize * 1.28);
  const disclaimerTopGap = Math.round(fontSize * 0.55);

  const scaleReserveH = Math.round(fontSize * 6.2);
  // 地図の視認性を確保しつつ、項目が重ならないよう最大高さを画面高さの42%以内に設定
  const maxAllowedH = Math.max(
    lineHeight * 7,
    Math.min(Math.round(outH * 0.42), outH - safeMargin * 2 - scaleReserveH),
  );
  const reservedDisclaimerH =
    disclaimerTopGap + disclaimerLineHeight * 3 + Math.round(fontSize * 0.4);
  const maxRowsPerCol = Math.max(
    5,
    Math.floor((maxAllowedH - pad * 2 - lineHeight - reservedDisclaimerH) / lineHeight),
  );

  const effectiveEntryCount = Math.max(1, entries.length);
  const numCols = Math.max(1, Math.min(3, Math.ceil(effectiveEntryCount / maxRowsPerCol)));
  const rowsInFirstCol =
    entries.length === 0 ? 0 : Math.min(entries.length, Math.ceil(entries.length / numCols));

  const maxAllowedTotalW = Math.round(outW * 0.64);
  const colGap = Math.round(fontSize * 0.9);
  const colW = Math.min(
    maxTextW,
    Math.max(130, Math.floor((maxAllowedTotalW - pad * 2 - colGap * (numCols - 1)) / numCols)),
  );

  const innerContentW = Math.max(
    colW * numCols + colGap * (numCols - 1),
    Math.min(headerW, maxAllowedTotalW - pad * 2),
  );
  ctx.font = `${disclaimerFontSize}px sans-serif`;
  const disclaimerLines = wrapCanvasTextLines(ctx, disclaimerText, Math.max(200, innerContentW));
  const actualDisclaimerH = disclaimerTopGap + disclaimerLines.length * disclaimerLineHeight;

  const boxW = pad * 2 + innerContentW;
  const boxH = pad * 2 + lineHeight * (rowsInFirstCol + 1) + actualDisclaimerH;
  const boxX = safeMargin;
  const boxY = Math.max(safeMargin + scaleReserveH, outH - boxH - safeMargin);

  renderLegendBoxOnCanvas(ctx, {
    refDim,
    boxX,
    boxY,
    boxW,
    boxH,
    pad,
    fontSize,
    lineHeight,
    swatchSize,
    gap,
    colW,
    colGap,
    maxRowsPerCol: rowsInFirstCol || maxRowsPerCol,
    rowsInFirstCol,
    innerContentW,
    headerText,
    entries,
    spriteBundle,
    isDemoLocation,
    tileLoadWarning,
    disclaimerLines,
    disclaimerFontSize,
    disclaimerLineHeight,
    disclaimerTopGap,
  });

  return { topY: boxY, width: boxW };
}
