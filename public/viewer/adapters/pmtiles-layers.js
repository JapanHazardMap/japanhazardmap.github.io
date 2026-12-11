// public/viewer/adapters/pmtiles-layers.js

import { resolveHazardStyle } from '../hazard-styles.js';
import {
  PMTILES_LAYER_SUFFIXES,
  isMsabLayer,
  addLayerWithPriority,
  buildGeometryFilter,
} from './pmtiles-layer-priority.js';
import { resolveDataDrivenFillPaint } from './ksj-codelist-styles.js';
import { FACILITY_NAME_EXPRESSION, MSAB_NAME_EXPRESSION } from './pmtiles-fields-codes.js';
export { PMTILES_LAYER_SUFFIXES, isMsabLayer, buildGeometryFilter };

export function addPmtilesMapLayers({ map, sourceId, sourceLayer, layer, muniFilterCode }) {
  const isMsab = isMsabLayer(layer);
  const stylePreset = resolveHazardStyle(layer);
  const filterFor = (geom) => buildGeometryFilter(geom, muniFilterCode, isMsab);
  const { fillColor, fillOpacity } = resolveDataDrivenFillPaint(layer, stylePreset);

  addLayerWithPriority(
    map,
    {
      id: `${sourceId}-fill`,
      source: sourceId,
      'source-layer': sourceLayer,
      type: 'fill',
      filter: filterFor('Polygon'),
      paint: { 'fill-color': fillColor, 'fill-opacity': fillOpacity },
    },
    isMsab,
  );

  if (isMsab) {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': stylePreset.lineColor || '#0369a1',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.2, 13, 2.0, 16, 2.8],
          'line-opacity': 0.9,
        },
      },
      isMsab,
    );
  }

  addLayerWithPriority(
    map,
    {
      id: `${sourceId}-line`,
      source: sourceId,
      'source-layer': sourceLayer,
      type: 'line',
      filter: filterFor('LineString'),
      paint: { 'line-color': stylePreset.lineColor, 'line-width': stylePreset.lineWidth },
    },
    isMsab,
  );

  addLayerWithPriority(
    map,
    {
      id: `${sourceId}-point`,
      source: sourceId,
      'source-layer': sourceLayer,
      type: 'circle',
      filter: filterFor('Point'),
      paint: {
        'circle-color': stylePreset.circleColor,
        'circle-radius': ['interpolate', ['linear'], ['zoom'], 10, 4, 15, 6.5],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.4,
      },
    },
    isMsab,
  );

  if (isMsab) {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-label`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'symbol',
        minzoom: 13,
        filter: ['all', filterFor('Polygon'), ['!=', MSAB_NAME_EXPRESSION, '']],
        layout: {
          'symbol-placement': 'point',
          'text-field': ['to-string', MSAB_NAME_EXPRESSION],
          'text-font': ['NotoSansCJKjp-Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 13, 10.5, 16, 13.5],
          'text-max-width': 10,
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: {
          'text-color': stylePreset.textColor || '#0c4a6e',
          'text-halo-color': 'rgba(255, 255, 255, 0.92)',
          'text-halo-width': 1.8,
          'text-halo-blur': 0.3,
        },
      },
      isMsab,
    );
  } else {
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-label`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'symbol',
        minzoom: 12,
        filter: ['all', filterFor('Point'), ['!=', FACILITY_NAME_EXPRESSION, '']],
        layout: {
          'text-field': ['to-string', FACILITY_NAME_EXPRESSION],
          'text-font': ['NotoSansCJKjp-Regular'],
          'text-size': ['interpolate', ['linear'], ['zoom'], 12, 10.5, 16, 13],
          'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
          'text-radial-offset': 0.7,
          'text-justify': 'auto',
          'text-max-width': 12,
          'text-allow-overlap': false,
          'text-ignore-placement': false,
        },
        paint: {
          'text-color': stylePreset.textColor || '#1e293b',
          'text-halo-color': 'rgba(255, 255, 255, 0.94)',
          'text-halo-width': 1.8,
          'text-halo-blur': 0.4,
        },
      },
      isMsab,
    );
  }
}
