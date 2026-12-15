// public/viewer/print-overlays.js

const QR_CANDIDATE_PATHS = ['/qrcodes/japanhazardmap_qrcode.svg', '/qrcodes/qrcode_512q.png'];

const ATTRIBUTION_LINES = [
  'Sources: Map tiles by GSI; Data by MLIT, GSI, e-Stat, and Geolonia',
  '(processed by Japan Hazard Map)',
];

let cachedQrImage = null;

/**
 * QRコード画像を非同期でプリロード（SVG優先、失敗時はPNGへフォールバック）
 */
export async function preloadPrintQrImage() {
  if (cachedQrImage) return cachedQrImage;

  for (const src of QR_CANDIDATE_PATHS) {
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = reject;
        el.src = src;
      });
      cachedQrImage = img;
      return img;
    } catch {
      // 次の候補へフォールバック
    }
  }
  return null;
}

/**
 * 縮尺バーのすぐ上に方角（北矢印・N）を描画する
 */
export function drawNorthArrow(ctx, outW, outH, safeMargin, anchorTopY) {
  const fontSize = Math.max(11, Math.round(outW * 0.012));
  const boxSize = Math.max(38, Math.round(fontSize * 3.1));
  const gapBetween = Math.max(8, Math.round(fontSize * 0.6));

  const boxX = safeMargin;
  const boxY = Math.max(safeMargin, anchorTopY - boxSize - gapBetween);

  ctx.save();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxSize, boxSize);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1, Math.round(outW * 0.0012));
  ctx.strokeRect(boxX, boxY, boxSize, boxSize);

  const cx = boxX + boxSize / 2;
  const labelY = boxY + Math.round(boxSize * 0.31);
  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${Math.max(10, Math.round(boxSize * 0.28))}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('N', cx, labelY);

  const arrowTopY = boxY + Math.round(boxSize * 0.45);
  const arrowBottomY = boxY + Math.round(boxSize * 0.86);
  const arrowNotchY = boxY + Math.round(boxSize * 0.75);
  const halfW = Math.round(boxSize * 0.17);

  // 北矢印の左半分（黒塗り）
  ctx.beginPath();
  ctx.moveTo(cx, arrowTopY);
  ctx.lineTo(cx - halfW, arrowBottomY);
  ctx.lineTo(cx, arrowNotchY);
  ctx.closePath();
  ctx.fillStyle = '#0f172a';
  ctx.fill();

  // 北矢印の右半分（白抜き＋枠線）
  ctx.beginPath();
  ctx.moveTo(cx, arrowTopY);
  ctx.lineTo(cx + halfW, arrowBottomY);
  ctx.lineTo(cx, arrowNotchY);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(1.2, Math.round(outW * 0.001));
  ctx.stroke();

  ctx.restore();
}

/**
 * 出力画像（outW）の1ピクセルあたりの地上距離（m/px）からキリの良い縮尺バーとその上の方角を描画する
 */
export function drawPrintScaleBar(ctx, outW, outH, safeMargin, metersPerPixel, legendBounds) {
  if (!Number.isFinite(metersPerPixel) || metersPerPixel <= 0) {
    const fallbackTopY = legendBounds ? legendBounds.topY : outH - safeMargin;
    drawNorthArrow(ctx, outW, outH, safeMargin, fallbackTopY);
    return;
  }

  const targetBarPx = Math.max(90, Math.round(outW * 0.14));
  const rawMeters = metersPerPixel * targetBarPx;

  const niceSteps = [
    10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000, 50000,
  ];
  let bestMeters = niceSteps[0];
  for (const step of niceSteps) {
    if (step <= rawMeters * 1.25) {
      bestMeters = step;
    } else {
      break;
    }
  }

  const barWidthPx = Math.round(bestMeters / metersPerPixel);
  const label = bestMeters >= 1000 ? `${bestMeters / 1000} km` : `${bestMeters} m`;

  const fontSize = Math.max(11, Math.round(outW * 0.012));
  const padX = Math.round(fontSize * 0.75);
  const padY = Math.round(fontSize * 0.55);
  const tickH = Math.max(6, Math.round(fontSize * 0.55));
  const gapBetween = Math.max(8, Math.round(fontSize * 0.6));

  const boxW = barWidthPx + padX * 2;
  const boxH = padY * 2 + fontSize + Math.round(fontSize * 0.35) + tickH;
  const boxX = safeMargin;
  const boxY = legendBounds
    ? Math.max(safeMargin, legendBounds.topY - boxH - gapBetween)
    : Math.max(safeMargin, outH - boxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1, Math.round(outW * 0.0012));
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  ctx.fillStyle = '#0f172a';
  ctx.font = `bold ${fontSize}px sans-serif`;
  const textY = boxY + padY + fontSize;
  ctx.fillText('0', boxX + padX, textY);
  const labelW = ctx.measureText(label).width;
  ctx.fillText(label, boxX + padX + barWidthPx - labelW, textY);

  const barX = boxX + padX;
  const barBottomY = boxY + boxH - padY;
  const barTopY = barBottomY - tickH;
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = Math.max(2, Math.round(outW * 0.0016));
  ctx.beginPath();
  ctx.moveTo(barX, barTopY);
  ctx.lineTo(barX, barBottomY);
  ctx.lineTo(barX + barWidthPx, barBottomY);
  ctx.lineTo(barX + barWidthPx, barTopY);
  ctx.stroke();

  drawNorthArrow(ctx, outW, outH, safeMargin, boxY);
}

/**
 * 右下にQRコードと英語出典クレジットを印字領域内（safeMargin内側）に描画する
 */
export function drawQrAndAttribution(ctx, outW, outH, safeMargin, qrImage = cachedQrImage) {
  const fontSize = Math.max(10, Math.round(outW * 0.0115));
  const lineHeight = Math.round(fontSize * 1.35);
  const pad = Math.round(fontSize * 0.6);

  ctx.font = `${fontSize}px sans-serif`;
  const textWidths = ATTRIBUTION_LINES.map((line) => ctx.measureText(line).width);
  const maxTextW = Math.max(...textWidths);

  const creditBoxW = maxTextW + pad * 2;
  const creditBoxH = lineHeight * ATTRIBUTION_LINES.length + pad * 1.6;
  const creditBoxX = Math.max(safeMargin, outW - creditBoxW - safeMargin);
  const creditBoxY = Math.max(safeMargin, outH - creditBoxH - safeMargin);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillRect(creditBoxX, creditBoxY, creditBoxW, creditBoxH);
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = Math.max(1, Math.round(outW * 0.0012));
  ctx.strokeRect(creditBoxX, creditBoxY, creditBoxW, creditBoxH);

  ctx.fillStyle = '#0f172a';
  ATTRIBUTION_LINES.forEach((line, i) => {
    const textY = creditBoxY + pad * 0.7 + fontSize + i * lineHeight;
    ctx.fillText(line, creditBoxX + pad, textY);
  });

  if (qrImage) {
    const qrSize = Math.max(64, Math.round(Math.min(outW, outH) * 0.085));
    const qrPad = Math.max(4, Math.round(qrSize * 0.08));
    const qrBoxSize = qrSize + qrPad * 2;
    const gapBetween = Math.max(6, Math.round(fontSize * 0.6));

    const qrBoxX = outW - qrBoxSize - safeMargin;
    const qrBoxY = Math.max(safeMargin, creditBoxY - qrBoxSize - gapBetween);

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);
    ctx.strokeStyle = '#64748b';
    ctx.strokeRect(qrBoxX, qrBoxY, qrBoxSize, qrBoxSize);

    ctx.drawImage(qrImage, qrBoxX + qrPad, qrBoxY + qrPad, qrSize, qrSize);
  }
}
