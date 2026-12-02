// Single source of truth for navigation order and page titles.
// Imported by js/chrome.js (browser) and tests/ (node).
export const SCREENS = [
  { file: 'index.html',      nav: 'Home',       title: 'Hermes: The Messenger God',       episode: false },
  { file: 'birth.html',      nav: 'Birth',      title: 'Born in a Cave on Kyllene',       episode: true  },
  { file: 'cattle.html',     nav: 'The Theft',  title: 'The Cattle and the Lyre',         episode: true  },
  { file: 'art.html',        nav: 'The Gear',   title: 'Reading the Attributes',          episode: true  },
  { file: 'moly.html',       nav: 'The Moly',   title: 'Holding the Human Shape',         episode: true  },
  { file: 'souls.html',      nav: 'The Dead',   title: 'Leading the Souls',               episode: true  },
  { file: 'argos.html',      nav: 'Argos',      title: 'Argeiphontes',                    episode: true  },
  { file: 'wrapup.html',     nav: 'Wrap-up',    title: 'One Job After All',               episode: false },
  { file: 'commentary.html', nav: 'Commentary', title: 'Project Commentary',              episode: false },
  { file: 'sources.html',    nav: 'Sources',    title: 'Ancient Sources and Translations', episode: false },
];
