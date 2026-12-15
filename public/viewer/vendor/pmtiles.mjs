// public/viewer/vendor/pmtiles.mjs
if (!window.pmtiles) {
  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://japanhazardmap.github.io/lib/vendor/pmtiles.js';
    script.onload = resolve;
    script.onerror = () => reject(new Error('pmtiles.js load failed'));
    document.head.appendChild(script);
  });
}

export const { Protocol, PMTiles } = window.pmtiles;
