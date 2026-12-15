// public/viewer/citizen-ui-actions.js

import { getWorkspaceViewerConfig } from '../catalog/ws-paths-client.js';

export function injectDrawerHeaderButtons(drawer, btnDrawerClose) {
  const header = drawer?.querySelector('.drawer-header');
  if (!header || header.querySelector('#btn-drawer-uncheck-all')) return;

  const actions = document.createElement('div');
  actions.className = 'drawer-header-actions';

  if (drawer.querySelector('#print-layers-list')) {
    const checkAllBtn = document.createElement('button');
    checkAllBtn.id = 'btn-drawer-check-all';
    checkAllBtn.type = 'button';
    checkAllBtn.className = 'btn-drawer-check';
    checkAllBtn.textContent = '全表示';
    checkAllBtn.title = '検索されたレイヤーをすべてオンにする';

    checkAllBtn.addEventListener('click', () => {
      const targetBoxes = drawer.querySelectorAll(
        '#print-layers-list input[type="checkbox"]:not(:checked):not(:disabled)',
      );
      for (const cb of targetBoxes) {
        cb.checked = true;
        cb.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });

    actions.appendChild(checkAllBtn);
  }

  const uncheckBtn = document.createElement('button');
  uncheckBtn.id = 'btn-drawer-uncheck-all';
  uncheckBtn.type = 'button';
  uncheckBtn.className = 'btn-drawer-uncheck';
  uncheckBtn.textContent = '全解除';
  uncheckBtn.title = '選択中のレイヤーチェックをすべて解除';

  uncheckBtn.addEventListener('click', () => {
    const targetBoxes = drawer.querySelectorAll(
      '#active-layers input[type="checkbox"]:checked, #print-layers-list input[type="checkbox"]:checked',
    );
    for (const cb of targetBoxes) {
      cb.checked = false;
      cb.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });

  actions.appendChild(uncheckBtn);
  if (btnDrawerClose) {
    actions.appendChild(btnDrawerClose);
  }
  header.appendChild(actions);
}

export async function renderTopbarWorkspaceLinks(topbar) {
  const rightBox = topbar?.querySelector('.topbar-right');
  if (!rightBox || rightBox.querySelector('[data-ws-link="github-org"]')) return;

  const ws = await getWorkspaceViewerConfig();
  if (!ws?.githubReleasesRoot) return;

  const orgLink = document.createElement('a');
  orgLink.href = ws.githubReleasesRoot;
  orgLink.target = '_blank';
  orgLink.rel = 'noopener noreferrer';
  orgLink.dataset.wsLink = 'github-org';
  orgLink.textContent = `GitHub (${ws.accountName || 'Releases'})`;
  orgLink.title = 'GitHub Releases 公開データ一覧';

  const closeBtn = rightBox.querySelector('#btn-topbar-close');
  if (closeBtn) {
    rightBox.insertBefore(orgLink, closeBtn);
  } else {
    rightBox.appendChild(orgLink);
  }
}
