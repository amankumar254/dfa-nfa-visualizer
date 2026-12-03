/**
 * Epsilon closure (plan section 6.3).
 */
import { EPSILON } from '../../utils/constants.js';
import { ensureIndex } from '../common/buildTransitionIndex.js';
import { unique } from '../common/traceHelpers.js';

/**
 * Computes the epsilon closure of a set of states and reports how it was built.
 *
 * Automata theory:
 * ECLOSE(S) is the set of all states reachable from S using zero or more epsilon transitions.
 * Every state in S belongs to its own closure (zero transitions).
 *
 * Implementation: an iterative depth-first search with an explicit stack and a `closure` set
 * that doubles as the visited set. A state is pushed only the first time it is seen, which is
 * what prevents an infinite loop when the epsilon transitions form a cycle.
 * Complexity: O(|Q| + |Δε|).
 *
 * @param {Iterable<string>} states - Starting state ids.
 * @param {Object[]|Object} source - Transition array or a prebuilt transition index.
 * @returns {{closure: Set<string>, added: string[], transitionIds: string[]}}
 *   `added` lists states that were not in the input set; `transitionIds` lists the epsilon
 *   transitions followed, so the graph can highlight them.
 */
export function epsilonClosureDetailed(states, source) {
  const index = ensureIndex(source);
  const start = new Set(states);
  const closure = new Set();
  const stack = [];
  const transitionIds = [];

  for (const s of start) {
    closure.add(s);
    stack.push(s);
  }

  while (stack.length > 0) {
    const state = stack.pop();
    for (const t of index.get(state, EPSILON)) {
      transitionIds.push(t.id);
      if (!closure.has(t.to)) {
        closure.add(t.to);
        stack.push(t.to);
      }
    }
  }

  const added = Array.from(closure).filter((s) => !start.has(s));
  return { closure, added, transitionIds: unique(transitionIds) };
}

/**
 * Convenience wrapper returning only the closure set.
 *
 * @param {Iterable<string>} states - Starting states.
 * @param {Object[]|Object} transitions - Automaton transitions (or a transition index).
 * @returns {Set<string>} Epsilon closure of the starting states.
 */
export function epsilonClosure(states, transitions) {
  return epsilonClosureDetailed(states, transitions).closure;
}
