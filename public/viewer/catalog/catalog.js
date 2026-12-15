// public/viewer/catalog.js

import { setWorkspaceViewerConfig } from './ws-paths-client.js';

export function isLocalViewerHost() {
  const host = window.location.hostname;
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
}

function getCatalogBaseUrl() {
  return new URL('/catalog/', window.location.origin).href;
}

export async function loadCatalog() {
  const catalogUrl = new URL('catalog.json', getCatalogBaseUrl());
  const response = await fetch(catalogUrl, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error(`catalog.json load failed : ${response.status}`);
  }

  const data = await response.json();

  if (data?.workspace) {
    setWorkspaceViewerConfig(data.workspace);
  }

  const rawMunis = data?.municipalities || {};
  const municipalities = {};
  for (const [code, m] of Object.entries(rawMunis)) {
    municipalities[code] = {
      municipalityCode: m.c || code,
      prefectureCode: m.pc || code.slice(0, 2),
      prefectureName: m.pn || '',
      fullName: m.fn || '',
      bbox: m.bbox || null,
      datasetIds: Array.isArray(m.ds) ? m.ds : [],
    };
  }

  return {
    version: data?.version || 1,
    datasets: Array.isArray(data?.datasets) ? data.datasets : [],
    dictionary: data?.dictionary && typeof data.dictionary === 'object' ? data.dictionary : {},
    municipalities,
    workspace: data?.workspace || null,
    sources: data?.sources || null,
    repositories: Array.isArray(data?.repositories) ? data.repositories : [],
  };
}

/**
 * 指定した市区町村コードのデータセット一覧を取得
 * localhost 以外では excludeViewerData === true のアイテムを除外
 */
export async function loadMunicipalityDatasets(muniCode) {
  const code = String(muniCode).padStart(5, '0');
  const prefCode = code.slice(0, 2);
  const url = new URL(`muni/${prefCode}/${code}.json`, getCatalogBaseUrl());
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) return [];
  const items = await response.json();
  if (!Array.isArray(items)) return [];

  const isLocal = isLocalViewerHost();
  return isLocal ? items : items.filter((item) => !item?.excludeViewerData);
}

/**
 * /layers 全レイヤー一覧画面用：コンパクトタプルを展開して返す
 * 第8要素 (excludeViewerData: 0|1) を評価し、localhost 以外では 1 を除外
 */
export async function loadAllDatasets() {
  const url = new URL('all-datasets.json', getCatalogBaseUrl());
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) return [];
  const tuples = await response.json();
  if (!Array.isArray(tuples)) return [];

  const isLocal = isLocalViewerHost();

  return tuples
    .filter((tuple) => {
      const excludeViewerData = Boolean(tuple[7]);
      return isLocal || !excludeViewerData;
    })
    .map(
      ([
        id,
        name,
        layerUrl,
        datasetId,
        fileName,
        municipalityCode,
        releaseUrl,
        excludeFlag,
        publicUrl,
      ]) => ({
        id,
        name,
        url: layerUrl,
        ...(publicUrl ? { publicUrl } : {}),
        path: layerUrl,
        ...(releaseUrl ? { releaseUrl } : {}),
        type: 'pmtiles',
        datasetId,
        fileName,
        municipalityCode,
        excludeViewerData: Boolean(excludeFlag),
      }),
    );
}
