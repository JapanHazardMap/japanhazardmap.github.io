// public/viewer/adapters/PMTilesAdapter.js

import * as maplibregl from '../../vendor/maplibre-gl.mjs';
import { addPmtilesMapLayers, PMTILES_LAYER_SUFFIXES } from './pmtiles-layers.js';

const { Protocol, PMTiles } = window.pmtiles;

let protocolInstalled = false;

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

function isValidCoordinateRange(minLon, minLat, maxLon, maxLat) {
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

export class PMTilesAdapter {
  constructor(map, dictionaryManager = null, municipalities = null) {
    this.map = map;
    this.dictionaryManager = dictionaryManager;
    this.municipalities = municipalities;
    this.sources = new Map();

    if (!protocolInstalled) {
      const protocol = new Protocol();
      maplibregl.addProtocol('pmtiles', protocol.tile);
      protocolInstalled = true;
    }
  }

  async load(layer, { fitBounds = true, muniFilterCode = null } = {}) {
    const sourceId = `pmtiles-${layer.id}`;
    if (this.sources.has(layer.id)) return;

    const pmtilesUrl = resolvePmtilesUrl(layer);
    if (!pmtilesUrl) {
      throw new Error(`PMTiles URL could not be resolved for ${layer.fileName || layer.id}`);
    }

    const archive = new PMTiles(pmtilesUrl);
    const origWarn = console.warn;
    console.warn = (...args) => {
      if (typeof args[0] === 'string' && args[0].startsWith('Bounds of PMTiles archive')) return;
      origWarn.apply(console, args);
    };
    let header;
    let metadata;
    try {
      [header, metadata] = await Promise.all([
        archive.getHeader(),
        archive.getMetadata().catch(() => ({})),
      ]);
    } finally {
      console.warn = origWarn;
    }

    if (this.dictionaryManager && metadata?.description) {
      try {
        const descObj =
          typeof metadata.description === 'string'
            ? JSON.parse(metadata.description)
            : metadata.description;
        if (descObj?.fieldLabels) {
          this.dictionaryManager.registerEmbeddedFieldLabels(layer.id, descObj.fieldLabels);
        }
      } catch {}
    }

    const sourceLayer =
      layer.sourceLayer ?? metadata?.vector_layers?.[0]?.id ?? header?.json?.vector_layers?.[0]?.id;

    if (!sourceLayer) {
      throw new Error(`PMTiles has no vector layer metadata: ${pmtilesUrl}`);
    }

    this.map.addSource(sourceId, {
      type: 'vector',
      url: `pmtiles://${pmtilesUrl}`,
    });

    addPmtilesMapLayers({
      map: this.map,
      sourceId,
      sourceLayer,
      layer,
      muniFilterCode,
    });

    this.sources.set(layer.id, sourceId);

    if (!fitBounds) return;

    let rawBounds = null;
    if (isValidCoordinateRange(header?.minLon, header?.minLat, header?.maxLon, header?.maxLat)) {
      rawBounds = [header.minLon, header.minLat, header.maxLon, header.maxLat];
    } else if (
      Array.isArray(metadata?.bounds) &&
      metadata.bounds.length === 4 &&
      isValidCoordinateRange(
        metadata.bounds[0],
        metadata.bounds[1],
        metadata.bounds[2],
        metadata.bounds[3],
      )
    ) {
      rawBounds = metadata.bounds;
    } else if (layer?.municipalityCode && this.municipalities?.[layer.municipalityCode]?.bbox) {
      const mb = this.municipalities[layer.municipalityCode].bbox;
      if (Array.isArray(mb) && mb.length >= 4) {
        rawBounds = mb.slice(0, 4);
      }
    }

    if (rawBounds) {
      const [minLon, minLat, maxLon, maxLat] = rawBounds;
      if (minLon === maxLon && minLat === maxLat) {
        this.map.flyTo({ center: [minLon, minLat], zoom: 14 });
      } else {
        this.map.fitBounds(
          [
            [minLon, minLat],
            [maxLon, maxLat],
          ],
          { padding: 40, maxZoom: 13 },
        );
      }
    } else if (this.map.getZoom() < 9) {
      this.map.zoomTo(10);
    }
  }

  hide(layerId) {
    const sourceId = this.sources.get(layerId);
    if (!sourceId) return;

    for (const suffix of PMTILES_LAYER_SUFFIXES) {
      const layerName = `${sourceId}-${suffix}`;
      if (this.map.getLayer(layerName)) {
        this.map.removeLayer(layerName);
      }
    }

    if (this.map.getSource(sourceId)) {
      this.map.removeSource(sourceId);
    }

    this.sources.delete(layerId);
  }
}
