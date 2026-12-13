// The catalogue is the only list of games there is: the server registers from
// it, the launcher's menu is built from it, and the static deploy copies the
// directories it names. These check that it stays true of each of them, because
// the bug it exists to prevent — a game the server hosts that nothing links to —
// is invisible from inside any one of the three.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GAMES, gameIds, gameLoaders, gameDirs } from '../games.js';
import { listGames, loadGame } from '../../server/games.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

test('catalogue: the server registers exactly what the catalogue names', () => {
  assert.deepEqual([...listGames()].sort(), [...gameIds()].sort());
});

test('catalogue: every game and mode in it actually loads and is a game', async () => {
  for (const id of gameIds()) {
    const g = await loadGame(id);
    assert.ok(g, `${id} is in the catalogue and the server cannot load it`);
    for (const fn of ['createMatch', 'addPlayer', 'step', 'encodeSnapshot', 'results']) {
      assert.equal(typeof g[fn], 'function', `${id} does not implement ${fn}`);
    }
  }
});

test('catalogue: every menu entry has somewhere to go and something to say', () => {
  for (const g of GAMES) {
    assert.ok(g.title?.trim(), `${g.id} has no title for the menu`);
    assert.ok(g.blurb?.trim(), `${g.id} has no blurb for the menu`);
    assert.match(g.path, /^\.\/[a-z0-9-]+\/$/, `${g.id} has an odd path: ${g.path}`);
    const index = path.join(root, g.path, 'index.html');
    assert.ok(fs.existsSync(index), `${g.id} points at ${g.path}, where there is no client`);
  }
});

test('catalogue: a mode is not a menu entry, and every id is used once', () => {
  const ids = gameIds();
  assert.equal(new Set(ids).size, ids.length, 'two entries share an id');
  const menu = GAMES.map(g => g.id);
  for (const g of GAMES) {
    for (const m of g.modes || []) {
      assert.ok(!menu.includes(m.id), `${m.id} is a mode of ${g.id} and would be listed as a game of its own`);
    }
  }
});

test('catalogue: the deploy copies a directory for every game', () => {
  const dirs = gameDirs();
  assert.equal(dirs.length, GAMES.length);
  for (const d of dirs) {
    assert.ok(fs.existsSync(path.join(root, d, 'index.html')), `the deploy would copy ${d}, which has no client`);
  }
  const workflow = fs.readFileSync(path.join(root, '.github/workflows/pages.yml'), 'utf8');
  assert.match(workflow, /gameDirs\(\)/,
    'the deploy has gone back to a hand-written list of directories, which is the thing this file exists to stop');
});

test('catalogue: the launcher builds its menu rather than listing it', () => {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.match(page, /from '\.\/shared\/games\.js'/, 'the launcher no longer reads the catalogue');
  for (const g of GAMES) {
    assert.ok(!page.includes(`href="${g.path}"`),
      `${g.id} is hard-coded into the launcher again, so the next game added will be missing from it`);
  }
});

test('catalogue: the README names every game too', () => {
  const readme = fs.readFileSync(path.join(root, 'README.md'), 'utf8');
  for (const g of GAMES) {
    assert.match(readme, new RegExp(`\\(${g.path.replace(/^\.\//, '').replace(/\/$/, '')}/README\\.md\\)`),
      `${g.id} is a game and the top-level README does not link to it`);
  }
});

test('catalogue: reading it costs nothing — the loaders are lazy', () => {
  const loaders = gameLoaders();
  for (const id of gameIds()) assert.equal(typeof loaders[id], 'function', `${id} should load on demand`);
});
