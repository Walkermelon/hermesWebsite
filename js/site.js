import { buildNav, buildFooter } from './chrome.js';
import { initHotspots } from './hotspots.js';
import { SCREENS } from './screens.js';

function currentFile() {
  const screen = document.body.dataset.screen;
  const match = SCREENS.find((s) => s.file === `${screen}.html`);
  return match ? match.file : 'index.html';
}

function mountChrome() {
  const main = document.querySelector('main');
  if (!main) return;
  main.insertAdjacentHTML('beforebegin', buildNav(currentFile()));
  main.insertAdjacentHTML('afterend', buildFooter());
  // The <noscript> fallback needs no cleanup: browsers do not render its
  // contents when scripting is enabled.
}

mountChrome();
initHotspots();
