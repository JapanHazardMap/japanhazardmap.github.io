// public/viewer/layer-tree.js

import { getWorkspaceViewerConfig } from './ws-paths-client.js';
import { buildLayerTreeHeader } from './layer-tree-header.js';

const SERVER_ONLY_TYPES = new Set(['gpkg', 'parquet']);

function resolveReleaseHref(layer, wsConfig) {
  if (layer.releaseUrl) return layer.releaseUrl;

  const repoName =
    layer.repoName ||
    (typeof layer.id === 'string' && layer.id.includes('/') ? layer.id.split('/')[0] : null);

  if (wsConfig?.githubReleasesRoot && repoName) {
    return `${wsConfig.githubReleasesRoot}/${encodeURIComponent(repoName)}/releases`;
  }
  return null;
}

export async function createLayerTree(
  layers,
  handler,
  { serverAvailable = true, dictionaryManager = null, onDisplayModeChange = null } = {},
) {
  const root = document.getElementById('layerTree');
  const stickyContainer = document.getElementById('sidebarStickyControls') || root;
  const status = document.getElementById('viewerStatus');
  const wsConfig = await getWorkspaceViewerConfig().catch(() => null);

  const headerBox = buildLayerTreeHeader({
    wsConfig,
    dictionaryManager,
    onDisplayModeChange,
  });

  if (headerBox.childNodes.length > 0) {
    stickyContainer.appendChild(headerBox);
  }

  const activeEntries = new Map();

  const btnUncheckAll = document.getElementById('btn-uncheck-all');
  if (btnUncheckAll) {
    btnUncheckAll.addEventListener('click', async () => {
      const targets = Array.from(activeEntries.values()).filter(({ checkbox }) => checkbox.checked);
      if (targets.length === 0) {
        status.textContent = '選択中のレイヤーはありません。';
        return;
      }

      btnUncheckAll.disabled = true;
      try {
        for (const { layer, checkbox } of targets) {
          checkbox.disabled = true;
          try {
            await handler(layer, false);
            checkbox.checked = false;
          } finally {
            checkbox.disabled = false;
          }
        }
        status.textContent = `${targets.length} 件のレイヤーをすべて解除しました。`;
      } finally {
        btnUncheckAll.disabled = false;
      }
    });
  }

  for (const layer of layers) {
    const isServerOnly = SERVER_ONLY_TYPES.has(layer.type);
    const disabledByEnv = isServerOnly && !serverAvailable;

    const row = document.createElement('div');
    row.className = 'layer-row';
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.gap = '6px';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `layer-${layer.id}`;
    checkbox.disabled = disabledByEnv;
    activeEntries.set(layer.id, { layer, checkbox });

    if (!disabledByEnv) {
      checkbox.addEventListener('change', async () => {
        checkbox.disabled = true;
        status.textContent = '';
        try {
          await handler(layer, checkbox.checked);
        } catch (error) {
          checkbox.checked = false;
          status.textContent = `${layer.name}: ${error.message}`;
          console.error(error);
        } finally {
          checkbox.disabled = false;
        }
      });
    }

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.style.flex = '1';
    label.textContent = disabledByEnv
      ? `${layer.name} (${layer.type} - ローカルサーバー専用)`
      : `${layer.name} (${layer.type})`;

    if (disabledByEnv) {
      label.style.opacity = '0.55';
      label.title = 'GitHub Pages等の静的環境では利用できません';
    }

    row.append(checkbox, label);

    const releaseHref = resolveReleaseHref(layer, wsConfig);
    if (releaseHref) {
      const link = document.createElement('a');
      link.href = releaseHref;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'Releases';
      link.title = 'GitHub Releases で PMTiles を確認・ダウンロード';
      link.style.fontSize = '11px';
      link.style.color = '#0284c7';
      link.style.textDecoration = 'none';
      link.style.flexShrink = '0';
      row.appendChild(link);
    }

    root.appendChild(row);
  }
}
