import { SCREENS } from './screens.js';

export function buildNav(currentFile) {
  const items = SCREENS.map((s) => {
    const current = s.file === currentFile ? ' aria-current="page"' : '';
    return `<li><a href="${s.file}"${current}>${s.nav}</a></li>`;
  }).join('');
  return `<nav aria-label="Screens"><ul class="nav-list">${items}</ul></nav>`;
}

export function buildFooter() {
  return [
    '<footer>',
    '<p class="byline">Walker Jackson &middot; UT EID wj4658</p>',
    '<p class="footer-note">',
    'Final project, introduction to Greek and Roman mythology. ',
    'All ancient passages quoted from public-domain translations; ',
    'see <a href="sources.html">Sources</a>.',
    '</p>',
    '</footer>',
  ].join('');
}
