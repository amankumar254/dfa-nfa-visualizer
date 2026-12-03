/**
 * The "move" operation shared by the NFA and epsilon-NFA engines.
 */
import { ensureIndex } from '../common/buildTransitionIndex.js';
import { orderStates } from '../common/traceHelpers.js';

/**
 * Collects every state reachable from `states` by consuming exactly one `symbol`.
 * Epsilon transitions are NOT followed here; the epsilon-NFA engine applies
 * `epsilonClosure` separately.
 *
 * A Set is used for the destinations because different branches often reach the same state,
 * and an NFA configuration is a set of states, not a list. This removes duplicates for free.
 *
 * @param {Iterable<string>} states - Currently active state ids.
 * @param {string} symbol - Input symbol being consumed.
 * @param {Object[]|Object} source - Transition array or a prebuilt transition index.
 * @param {Object} [automaton] - Optional. When given, `moves` and `deadStates` follow state order.
 * @returns {{destinations: Set<string>, transitionIds: string[],
 *   moves: Array<{from: string, to: string, transitionId: string}>, deadStates: string[]}}
 */
export function moveDetailed(states, symbol, source, automaton) {
  const index = ensureIndex(source);
  const destinations = new Set();
  const transitionIds = [];
  const moves = [];
  const deadStates = [];

  const ordered = automaton ? orderStates(automaton, states) : Array.from(states);

  for (const from of ordered) {
    const options = index.get(from, symbol);
    // An active state with no transition on this symbol is a branch that dies here.
    if (options.length === 0) deadStates.push(from);
    for (const t of options) {
      destinations.add(t.to);
      transitionIds.push(t.id);
      moves.push({ from, to: t.to, transitionId: t.id });
    }
  }

  return { destinations, transitionIds, moves, deadStates };
}

/**
 * Convenience wrapper returning only the destination set.
 *
 * @param {Iterable<string>} states
 * @param {string} symbol
 * @param {Object[]|Object} source - Transition array or transition index.
 * @returns {Set<string>}
 */
export function move(states, symbol, source) {
  return moveDetailed(states, symbol, source).destinations;
}
