// public/viewer/print/print-export-output.js

import { getJSTCptTs } from '../catalog/getJST.js';
import { triggerDownload, buildSinglePagePdfFromJpeg } from './print-pdf.js';

export async function encodeFrameOutputFile(outCanvas, outW, outH, paperKey, spec, format) {
  const ts = getJSTCptTs();
  const baseName = `JapanHazardMap_${paperKey}_${ts}`;

  if (format === 'png') {
    const outputBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/png'));
    return { outputBlob, outputFileName: `${baseName}.png` };
  }
  if (format === 'jpeg') {
    const outputBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
    return { outputBlob, outputFileName: `${baseName}.jpg` };
  }

  const outputFileName = `${baseName}.pdf`;
  const jpegBlob = await new Promise((res) => outCanvas.toBlob(res, 'image/jpeg', 0.92));
  const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
  const outputBlob = buildSinglePagePdfFromJpeg(
    jpegBytes,
    outW,
    outH,
    spec.wMm,
    spec.hMm,
    outputFileName,
  );
  return { outputBlob, outputFileName };
}

export async function finalizeFrameExport({
  outputBlob,
  outputFileName,
  outW,
  outH,
  format,
  reDownloadMeta,
  compactDatasets,
  shouldDrawCenterPin,
  onExportCompleted,
}) {
  if (reDownloadMeta && typeof onExportCompleted === 'function') {
    await onExportCompleted({
      blob: outputBlob,
      fileName: outputFileName,
      outW,
      outH,
      lat: reDownloadMeta.lat,
      lng: reDownloadMeta.lng,
      S: reDownloadMeta.S,
      R: reDownloadMeta.R,
      fmt: format === 'jpeg' ? 'jpg' : format,
      datasets: compactDatasets,
      pin: shouldDrawCenterPin,
    });
  }

  triggerDownload(outputBlob, outputFileName);
}
