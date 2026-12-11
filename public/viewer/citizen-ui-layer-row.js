// public/viewer/citizen-ui-layer-row.js

import { resolveHazardStyle } from './hazard-styles.js';

export function isMsabLayer(layer) {
  const pid = String(layer?.pipelineId || '').toUpperCase();
  const did = String(layer?.datasetId || '').toUpperCase();
  const fn = String(layer?.fileName || '').toUpperCase();
  return pid === 'MSAB_PD' || pid === 'MSAB-PD' || did.startsWith('MSAB') || fn.startsWith('MSAB');
}

export function createCitizenLayerRow(
  layer,
  onToggleLayer,
  wsConfig,
  statusTextEl,
  autoCheckAll = false,
) {
  const row = document.createElement('div');
  row.className = 'layer-item';
  row.style.justifyContent = 'space-between';

  const label = document.createElement('label');
  label.style.display = 'flex';
  label.style.alignItems = 'flex-start';
  label.style.gap = '6px';
  label.style.cursor = 'pointer';
  label.style.flex = '1';

  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';

  const isAdminPolygon =
    layer.datasetId === 'N03' || String(layer.fileName || '').startsWith('N03');
  checkbox.checked = autoCheckAll || isAdminPolygon;

  const stylePreset = resolveHazardStyle(layer);
  const swatch = document.createElement('span');
  swatch.style.display = 'inline-block';
  swatch.style.width = '11px';
  swatch.style.height = '11px';
  swatch.style.marginTop = '3px';
  swatch.style.borderRadius = '2px';
  swatch.style.flexShrink = '0';
  swatch.style.backgroundColor = stylePreset.fillColor;
  swatch.style.border = `1px solid ${stylePreset.lineColor}`;

  const text = document.createElement('span');
  text.textContent = `${layer.titleJa || layer.datasetId} (${layer.fileName})`;

  checkbox.addEventListener('change', async () => {
    checkbox.disabled = true;
    try {
      await onToggleLayer(layer, checkbox.checked);
    } catch (err) {
      console.warn(`レイヤー表示スキップ (${layer.fileName}):`, err);
      checkbox.checked = false;
      if (statusTextEl) {
        statusTextEl.textContent = `未公開または読込不可: ${layer.fileName}`;
      }
    } finally {
      checkbox.disabled = false;
    }
  });

  label.append(checkbox, swatch, text);
  row.appendChild(label);

  const releaseHref = layer.releaseUrl || null;

  if (releaseHref) {
    const dlLink = document.createElement('a');
    dlLink.href = releaseHref;
    dlLink.target = '_blank';
    dlLink.rel = 'noopener noreferrer';
    dlLink.textContent = 'Releases';
    dlLink.title = `GitHub Releases から取得 (${layer.repoName || 'PMTiles'})`;
    dlLink.style.fontSize = '11px';
    dlLink.style.color = '#0284c7';
    dlLink.style.marginLeft = '6px';
    dlLink.style.flexShrink = '0';
    dlLink.style.textDecoration = 'none';
    row.appendChild(dlLink);
  }

  if (checkbox.checked) {
    onToggleLayer(layer, true, { fitBounds: false }).catch((err) => {
      console.warn(`初期レイヤー読込スキップ (${layer.fileName}):`, err);
      checkbox.checked = false;
    });
  }

  return row;
}
