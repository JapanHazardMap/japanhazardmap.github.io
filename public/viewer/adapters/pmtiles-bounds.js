// public/viewer/adapters/pmtiles-bounds.js

export function resolvePmtilesUrl(layer) {
  const isLocalHost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname === '[::1]';

  if (isLocalHost) {
    return layer.url || layer.publicUrl || layer.path || layer.releaseUrl;
  }
  return layer.publicUrl || layer.url || layer.path || layer.releaseUrl;
}

export function isValidCoordinateRange(minLon, minLat, maxLon, maxLat) {
  return (
    Number.isFinite(minLon) &&
    Number.isFinite(minLat) &&
    Number.isFinite(maxLon) &&
    Number.isFinite(maxLat) &&
    minLon >= -180 &&
    maxLon <= 180 &&
    minLat >= -90 &&
    maxLat <= 90 &&
    minLon <= maxLon &&
    minLat <= maxLat &&
    !(minLon === 0 && minLat === 0 && maxLon === 0 && maxLat === 0)
  );
}

export function extractPmtilesBounds(header, metadata, layer, municipalities) {
  if (isValidCoordinateRange(header?.minLon, header?.minLat, header?.maxLon, header?.maxLat)) {
    return [header.minLon, header.minLat, header.maxLon, header.maxLat];
  }
  if (
    Array.isArray(metadata?.bounds) &&
    metadata.bounds.length === 4 &&
    isValidCoordinateRange(
      metadata.bounds[0],
      metadata.bounds[1],
      metadata.bounds[2],
      metadata.bounds[3],
    )
  ) {
    return metadata.bounds;
  }
  if (layer?.municipalityCode && municipalities?.[layer.municipalityCode]?.bbox) {
    const mb = municipalities[layer.municipalityCode].bbox;
    if (Array.isArray(mb) && mb.length >= 4) {
      return mb.slice(0, 4);
    }
  }
  return null;
}
