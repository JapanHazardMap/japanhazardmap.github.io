// public/viewer/print/print-api-output.js

import { buildSinglePagePdfFromJpeg } from './print-pdf.js';
import { normalizeOutputFormat } from './print-api-params.js';

export async function encodeCanvasToOutputBlob(outCanvas, outW, outH, paperSpec, format, title) {
  const fmt = normalizeOutputFormat(format);
  if (fmt === 'png') {
    return new Promise((res) => outCanvas.toBlob(res, 'image/png'));
  }
  if (fmt === 'jpg') {
    return new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
  }
  const jpegBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
  const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
  return buildSinglePagePdfFromJpeg(jpegBytes, outW, outH, paperSpec.wMm, paperSpec.hMm, title);
}

export function waitForOffscreenRender(map, timeoutMs = 400) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(finish, timeoutMs);
    map.once('render', () => {
      clearTimeout(timer);
      finish();
    });
    map.triggerRepaint();
  });
}
