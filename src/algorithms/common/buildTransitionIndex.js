/**
 * Transition lookup index.
 *
 * Scanning the whole transition array for every symbol would cost O(|Δ|) per lookup.
 * Grouping transitions by (source state, symbol) once makes each lookup a Map access,
 * which is what gives DFA execution its O(n) running time.
 */
import { EPSILON } from '../../utils/constants.js';

/**
 * @typedef {Object} TransitionIndex
 * @property {(from: string, symbol: (string|null)) => Object[]} get
 *   All transitions leaving `from` on `symbol`. Use `null` for epsilon. Never returns undefined.
 */

/**
 * @param {Object[]} transitions - Normalized transition array.
 * @returns {TransitionIndex}
 */
export function buildTransitionIndex(transitions) {
  // Map<fromStateId, Map<symbolOrNull, Transition[]>>
  const byState = new Map();

  for (const t of transitions) {
    if (!byState.has(t.from)) byState.set(t.from, new Map());
    const bySymbol = byState.get(t.from);
    // A Map accepts null as a key, so epsilon needs no special encoding.
    const key = t.symbol === undefined ? EPSILON : t.symbol;
    if (!bySymbol.has(key)) bySymbol.set(key, []);
    bySymbol.get(key).push(t);
  }

  const EMPTY = Object.freeze([]);
  return {
    get(from, symbol) {
      return byState.get(from)?.get(symbol) ?? EMPTY;
    },
  };
}

/** Accepts either a ready index or a raw transition array, so callers can pass whichever they have. */
export function ensureIndex(source) {
  return Array.isArray(source) ? buildTransitionIndex(source) : source;
}
