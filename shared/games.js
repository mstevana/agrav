// ============================================================================
// The catalogue: every game on the platform, named once.
//
// A game used to be declared in three places — the server's registry, the
// launcher's menu, and the list of directories the static deploy copies — and
// nothing tied them together, so a game could run on the server and be
// unreachable from the front page, which is exactly what happened. This is the
// one list. The server builds its registry from it, the launcher builds its
// menu from it, and the deploy takes its copy list from it, so adding a game is
// one entry here and nothing else.
//
// `load` is a function rather than a path so every import specifier stays a
// literal, and so the launcher can read this file without pulling a single line
// of game code: it only ever reads the titles.
//
// A `mode` is another rule set for the same game, served by the same client and
// chosen in its lobby — Volley's 1-on-1 and 3-on-3. The server needs them in
// its registry; the menu must not list them, or one game appears three times.
// ============================================================================

export const GAMES = Object.freeze([
  {
    id: 'agrav', title: 'AGRAV', path: './agrav/',
    blurb: 'Anti-gravity combat racing. Six craft, six tracks, rockets, missiles, mines.',
    load: () => import('./agrav/module.js')
  },
  {
    id: 'volley', title: 'VOLLEY', path: './volley/',
    blurb: 'Blobby beach volleyball: 1-on-1, 2-on-2 or 3-on-3. Up to six players, bots fill the rest.',
    load: () => import('./volley/module.js'),
    modes: [
      { id: 'volley1', load: () => import('./volley/module1.js') },
      { id: 'volley3', load: () => import('./volley/module3.js') }
    ]
  },
  {
    id: 'rally', title: 'SCRAP RALLY', path: './rally/',
    blurb: 'Top-down car combat for six. Win by the flag, or by being the last car running.',
    load: () => import('./rally/module.js')
  },
  {
    id: 'spacewar', title: 'SPACEWAR!', path: './spacewar/',
    blurb: 'The 1962 classic for four ships: a wrapping arena, a gravity well, torpedoes and hyperspace.',
    load: () => import('./spacewar/module.js')
  }
]);

/** every module id the server should answer for: the games, and their modes */
export const gameIds = () => GAMES.flatMap(g => [g.id, ...(g.modes || []).map(m => m.id)]);

/** id -> loader, for every game and mode */
export const gameLoaders = () => Object.fromEntries(
  GAMES.flatMap(g => [[g.id, g.load], ...(g.modes || []).map(m => [m.id, m.load])]));

/** the directories the static deploy has to copy for the menu to work */
export const gameDirs = () => GAMES.map(g => g.path.replace(/^\.\//, '').replace(/\/$/, ''));
