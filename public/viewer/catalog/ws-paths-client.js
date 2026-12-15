// public/viewer/ws-paths-client.js

let cachedWorkspaceConfig = null;
let pendingPromise = null;

export function setWorkspaceViewerConfig(wsConfig) {
  if (wsConfig && typeof wsConfig === 'object') {
    cachedWorkspaceConfig = {
      accountName: wsConfig.accountName || 'JapanHazardMap',
      domainName: wsConfig.domainName || 'japanhazardmap.github.io',
      webSiteRoot: wsConfig.webSiteRoot || 'https://japanhazardmap.github.io',
      githubReleasesRoot: wsConfig.githubReleasesRoot || 'https://github.com/JapanHazardMap',
      catalogBaseUrl: wsConfig.catalogBaseUrl || 'https://japanhazardmap.github.io',
    };
  }
}

export async function getWorkspaceViewerConfig() {
  if (cachedWorkspaceConfig) {
    return cachedWorkspaceConfig;
  }

  if (!pendingPromise) {
    pendingPromise = (async () => {
      try {
        const catalogUrl = new URL('/catalog/catalog.json', window.location.origin);
        const res = await fetch(catalogUrl, { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (data?.workspace) {
            setWorkspaceViewerConfig(data.workspace);
            return cachedWorkspaceConfig;
          }
        }
      } catch {
        // fallback below
      }

      setWorkspaceViewerConfig({});
      return cachedWorkspaceConfig;
    })().finally(() => {
      pendingPromise = null;
    });
  }

  return pendingPromise;
}
