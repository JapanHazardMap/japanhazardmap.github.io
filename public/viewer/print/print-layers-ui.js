// public/viewer/print/print-layers-ui.js

import { resolveHazardStyle, resolveHazardJapaneseName } from '../map/hazard-styles.js';
import { resolveCodeListStyleSpec } from '../adapters/ksj-codelist-styles.js';

export function switchPrintDrawerTab(tabName) {
  const drawer = document.getElementById('layer-drawer');
  if (!drawer) return;

  drawer.querySelectorAll('.drawer-tab-btn').forEach((btn) => {
    const isTarget = btn.dataset.tab === tabName;
    btn.classList.toggle('active', isTarget);
    btn.setAttribute('aria-selected', isTarget ? 'true' : 'false');
  });

  drawer.querySelectorAll('.drawer-tab-panel').forEach((panel) => {
    panel.classList.toggle('active', panel.id === `tab-panel-${tabName}`);
  });
}

export function initPrintDrawerTabs() {
  const drawer = document.getElementById('layer-drawer');
  if (!drawer) return;

  drawer.querySelectorAll('.drawer-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      switchPrintDrawerTab(btn.dataset.tab);
    });
  });
}

export function updateActiveLayersBadge(count) {
  const badge = document.getElementById('tab-layers-badge');
  if (badge) {
    badge.textContent = String(count);
  }
}

export function renderPrintLayerCheckboxes({
  containerEl,
  layers,
  headingText,
  activeLayers,
  onToggleLayer,
  onZoomLayer = null,
}) {
  containerEl.innerHTML = '';

  const heading = document.createElement('div');
  heading.style.fontSize = '12px';
  heading.style.fontWeight = 'bold';
  heading.style.color = '#334155';
  heading.style.marginBottom = '8px';
  heading.textContent = headingText;
  containerEl.appendChild(heading);

  if (!layers || layers.length === 0) {
    const emptyMsg = document.createElement('div');
    emptyMsg.style.fontSize = '12px';
    emptyMsg.style.color = '#64748b';
    emptyMsg.textContent = 'この範囲に表示可能なハザードレイヤーはありません。';
    containerEl.appendChild(emptyMsg);
    return;
  }

  const seen = new Set();
  for (const layer of layers) {
    if (!layer?.id || seen.has(layer.id)) continue;
    seen.add(layer.id);

    const row = document.createElement('div');
    row.className = 'print-layer-choice';
    row.style.justifyContent = 'space-between';

    const label = document.createElement('label');
    label.style.display = 'flex';
    label.style.alignItems = 'flex-start';
    label.style.gap = '8px';
    label.style.flex = '1';
    label.style.cursor = 'pointer';
    label.style.minWidth = '0';

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.checked = activeLayers.has(layer.id);

    const preset = resolveHazardStyle(layer);
    const spec = resolveCodeListStyleSpec(layer);
    const swatch = document.createElement('span');
    swatch.style.display = 'inline-block';
    swatch.style.width = '12px';
    swatch.style.height = '12px';
    swatch.style.marginTop = '3px';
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
    span.style.wordBreak = 'break-all';
    span.textContent = jaName !== fileLabel ? `${jaName} (${fileLabel})` : fileLabel;

    label.append(cb, swatch, span);
    row.appendChild(label);

    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.textContent = '🔍 ズーム';
    zoomBtn.title = 'このレイヤーの該当地点へ移動';
    zoomBtn.style.cssText =
      'flex-shrink:0;font-size:11px;padding:2px 6px;background:#f1f5f9;color:#0369a1;border:1px solid #bae6fd;border-radius:4px;cursor:pointer;white-space:nowrap;';
    zoomBtn.style.display = cb.checked ? 'inline-block' : 'none';

    if (onZoomLayer) {
      zoomBtn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        onZoomLayer(layer, jaName);
      });
    }

    cb.addEventListener('change', async () => {
      cb.disabled = true;
      try {
        await onToggleLayer(layer, cb.checked, jaName, fileLabel);
        zoomBtn.style.display = cb.checked ? 'inline-block' : 'none';
      } catch {
        cb.checked = false;
        zoomBtn.style.display = 'none';
      } finally {
        cb.disabled = false;
      }
    });

    if (onZoomLayer) {
      row.appendChild(zoomBtn);
    }
    containerEl.appendChild(row);
  }
}
