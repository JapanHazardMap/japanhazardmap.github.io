// public/viewer/none-app.js

import { ViewerMap } from './map.js';

async function init() {
  const viewerMap = new ViewerMap('map');
  await viewerMap.initialize();
}

init();
