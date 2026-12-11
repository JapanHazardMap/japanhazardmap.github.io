// public/viewer/print-layers-ui.js

import { resolveHazardStyle, resolveHazardJapaneseName } from './hazard-styles.js';
import { resolveCodeListStyleSpec } from './adapters/ksj-codelist-styles.js';

export function renderPrintLayerCheckboxes({
  containerEl,
  layers,
  headingText,
  activeLayers,
  onToggleLayer,
}) {
  containerEl.innerHTML = '';

  const heading = document.createElement('div');
  heading.style.fontSize = '11px';
  heading.style.fontWeight = 'bold';
  heading.style.color = '#334155';
  heading.style.marginBottom = '6px';
  heading.textContent = headingText;
  containerEl.appendChild(heading);

  if (!layers || layers.length === 0) {
    const emptyMsg = document.createElement('div');
    emptyMsg.style.fontSize = '11px';
    emptyMsg.style.color = '#64748b';
    emptyMsg.textContent = 'この範囲に表示可能なハザードレイヤーはありません。';
    containerEl.appendChild(emptyMsg);
    return;
  }

  const seen = new Set();
  for (const layer of layers) {
    if (!layer?.id || seen.has(layer.id)) continue;
    seen.add(layer.id);

    const row = document.createElement('label');
    row.className = 'layer-item';
    row.style.display = 'flex';
    row.style.alignItems = 'flex-start';
    row.style.gap = '6px';
    row.style.margin = '4px 0';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = activeLayers.has(layer.id);

    const preset = resolveHazardStyle(layer);
    const spec = resolveCodeListStyleSpec(layer);
    const swatch = document.createElement('span');
    swatch.style.display = 'inline-block';
    swatch.style.width = '11px';
    swatch.style.height = '11px';
    swatch.style.marginTop = '2px';
    swatch.style.borderRadius = '2px';
    swatch.style.flexShrink = '0';

    if (spec?.entries[0]?.palette.groupKey === 'zoneType') {
      swatch.style.background = 'linear-gradient(135deg, #facc15 50%, #ef4444 50%)';
      swatch.style.border = '1px solid #b91c1c';
    } else if (spec) {
      swatch.style.background = 'linear-gradient(135deg, #bae6fd 0%, #0284c7 55%, #9333ea 100%)';
      swatch.style.border = '1px solid #1d4ed8';
    } else {
      swatch.style.backgroundColor = preset.fillColor;
      swatch.style.border = `1px solid ${preset.lineColor}`;
    }

    const jaName = resolveHazardJapaneseName(layer);
    const fileLabel = layer.fileName || layer.id;
    const span = document.createElement('span');
    span.textContent = jaName !== fileLabel ? `${jaName} (${fileLabel})` : fileLabel;

    cb.addEventListener('change', async () => {
      cb.disabled = true;
      try {
        await onToggleLayer(layer, cb.checked, jaName, fileLabel);
      } catch {
        cb.checked = false;
      } finally {
        cb.disabled = false;
      }
    });

    row.append(cb, swatch, span);
    containerEl.appendChild(row);
  }
}
