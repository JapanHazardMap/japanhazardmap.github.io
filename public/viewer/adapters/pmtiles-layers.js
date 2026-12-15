// public/viewer/adapters/pmtiles-layers.js

import { resolveHazardStyle } from '../map/hazard-styles.js';
import {
  PMTILES_LAYER_SUFFIXES,
  isMsabLayer,
  getLayerCategory,
  addLayerWithPriority,
  buildGeometryFilter,
} from './pmtiles-layer-priority.js';
import { resolveDataDrivenFillPaint } from './ksj-codelist-styles.js';
import { resolvePictogramSpriteSpec } from './pictogram-sprite-expressions.js';
import { addPmtilesPointAndLabelLayers } from './pmtiles-point-label-layers.js';

export { PMTILES_LAYER_SUFFIXES, isMsabLayer, buildGeometryFilter };

export function addPmtilesMapLayers({ map, sourceId, sourceLayer, layer, muniFilterCode }) {
  const category = getLayerCategory(layer);
  const isMsab = category === 'msab';
  const stylePreset = resolveHazardStyle(layer);
  const filterFor = (geom) => buildGeometryFilter(geom, muniFilterCode, isMsab);
  const { fillColor, fillOpacity } = resolveDataDrivenFillPaint(layer, stylePreset);
  const spriteSpec = !isMsab ? resolvePictogramSpriteSpec(layer) : null;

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
    category,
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
      category,
    );
  } else if (category === 'event_highlight') {
    // 突風などイベント強調ポリゴンは白フチ＋太い実線枠で被害想定ポリゴンの上でも視認性を確保
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline-halo`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': '#ffffff',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 3.2, 13, 4.6, 16, 6.0],
          'line-opacity': 0.92,
        },
      },
      category,
    );
    addLayerWithPriority(
      map,
      {
        id: `${sourceId}-poly-outline`,
        source: sourceId,
        'source-layer': sourceLayer,
        type: 'line',
        filter: filterFor('Polygon'),
        paint: {
          'line-color': stylePreset.lineColor || '#a21caf',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1.8, 13, 2.6, 16, 3.4],
          'line-opacity': 0.95,
        },
      },
      category,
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
    category,
  );

  addPmtilesPointAndLabelLayers({
    map,
    sourceId,
    sourceLayer,
    stylePreset,
    filterFor,
    category,
    spriteSpec,
  });
}
