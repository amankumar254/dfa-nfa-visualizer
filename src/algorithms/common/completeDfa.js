/**
 * Documented dead-state completion policy for DFAs (plan section 6.1).
 *
 * The simulator never guesses what a missing DFA transition means. Instead the user can ask
 * for an explicit, visible completion: a non-accepting "dead" state that traps every missing
 * transition. The result recognizes the same language as the incomplete definition.
 */
import { nextId } from '../../utils/ids.js';

/**
 * Returns a new DFA where every missing (state, symbol) pair leads to a dead state.
 * Returns the same automaton unchanged when nothing is missing.
 *
 * @param {Object} automaton - DFA definition, possibly incomplete.
 * @returns {Object} A complete DFA. The input object is not mutated.
 */
export function completeWithDeadState(automaton) {
  const defined = new Set(
    automaton.transitions.filter((t) => t.symbol !== null).map((t) => `${t.from}\u0000${t.symbol}`)
  );

  const missing = [];
  for (const state of automaton.states) {
    for (const symbol of automaton.alphabet) {
      if (!defined.has(`${state.id}\u0000${symbol}`)) missing.push({ from: state.id, symbol });
    }
  }
  if (missing.length === 0) return automaton;

  const deadId = nextId(
    'qd',
    automaton.states.map((s) => s.id)
  );
  const maxX = Math.max(0, ...automaton.states.map((s) => s.x ?? 0));
  const avgY = automaton.states.length
    ? automaton.states.reduce((sum, s) => sum + (s.y ?? 0), 0) / automaton.states.length
    : 0;

  const transitionIds = automaton.transitions.map((t) => t.id);
  const added = [];
  const addTransition = (from, symbol) => {
    const id = nextId('t', [...transitionIds, ...added.map((t) => t.id)]);
    added.push({ id, from, to: deadId, symbol });
  };

  for (const m of missing) addTransition(m.from, m.symbol);
  // The dead state traps every symbol, including the ones it receives.
  for (const symbol of automaton.alphabet) addTransition(deadId, symbol);

  return {
    ...automaton,
    states: [...automaton.states, { id: deadId, label: deadId, x: maxX + 180, y: avgY }],
    transitions: [...automaton.transitions, ...added],
  };
}
