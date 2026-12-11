// public/viewer/portal-app.js

import { ViewerMap } from './map.js';
import { CitizenPanelController } from './citizen-ui-panels.js';

async function init() {
  new CitizenPanelController();
  const viewerMap = new ViewerMap('map');
  await viewerMap.initialize();
}

init();
