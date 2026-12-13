// ============================================================================
// Game registry. A game is a module in shared/<game>/module.js implementing
// the contract documented in shared/net/module-contract.md; the server never
// imports game code directly, it asks this registry.
//
// Which games exist is not decided here: it is decided once in
// shared/games.js, which the launcher's menu reads from as well. Registering a
// game on the server and putting it on the front page are the same act, so one
// cannot happen without the other.
// ============================================================================

import { gameLoaders } from '../shared/games.js';

const loaders = gameLoaders();

const cache = new Map();

export async function loadGame(id) {
  if (cache.has(id)) return cache.get(id);
  const loader = loaders[id];
  if (!loader) return null;
  const mod = (await loader()).default;
  cache.set(id, mod);
  return mod;
}

/** tests register throwaway modules here */
export function registerGame(id, module) { cache.set(id, module); }

export function listGames() {
  return [...new Set([...Object.keys(loaders), ...cache.keys()])];
}
