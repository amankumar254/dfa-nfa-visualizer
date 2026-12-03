/**
 * Public entry point of the automata engine.
 *
 * Everything exported here is pure JavaScript: no React, no Cytoscape, no DOM access.
 */
import { validateAutomaton } from './common/validateAutomaton.js';
import { validateInput } from './common/validateInput.js';
import { failedResult } from './common/traceHelpers.js';
import { runDFA } from './dfa/runDFA.js';
import { runNFA } from './nfa/runNFA.js';
import { runENFA } from './enfa/runENFA.js';
import { AUTOMATON_TYPES } from '../utils/constants.js';
import { epsilonClosure } from './enfa/epsilonClosure.js';
import { moveDetailed } from './enfa/move.js';
import { orderStates } from './common/traceHelpers.js';

export { validateAutomaton } from './common/validateAutomaton.js';
export { validateInput } from './common/validateInput.js';
export { buildTransitionIndex } from './common/buildTransitionIndex.js';
export { completeWithDeadState } from './common/completeDfa.js';
export { runDFA } from './dfa/runDFA.js';
export { runNFA } from './nfa/runNFA.js';
export { runENFA } from './enfa/runENFA.js';
export { epsilonClosure, epsilonClosureDetailed } from './enfa/epsilonClosure.js';
export { move, moveDetailed } from './enfa/move.js';

/**
 * Validates the automaton and the input, then runs the matching engine.
 * This is the single function the UI calls (runtime flow, plan section 8.3).
 *
 * Invalid automata never execute: the result has `status: "error"` and a list of `errors`.
 *
 * @param {Object} automaton - Automaton definition.
 * @param {string} input - Input string (may be empty).
 * @returns {Object} Execution result with a full trace, or an error result.
 */
export function simulate(automaton, input) {
  const automatonCheck = validateAutomaton(automaton, { requireCompleteDfa: true });
  if (!automatonCheck.valid) return failedResult(automaton, input, automatonCheck.errors);

  const inputCheck = validateInput(automaton, input);
  if (!inputCheck.valid) return failedResult(automaton, input, inputCheck.errors);

  switch (automaton.type) {
    case AUTOMATON_TYPES.DFA:
      return runDFA(automaton, input);
    case AUTOMATON_TYPES.NFA:
      return runNFA(automaton, input);
    case AUTOMATON_TYPES.ENFA:
      return runENFA(automaton, input);
    default:
      return failedResult(automaton, input, [
        {
          code: 'INVALID_TYPE',
          message: `Unknown automaton type ${automaton.type}.`,
          field: 'type',
        },
      ]);
  }
}

/**
 * Preview of the states the machine would be in after reading `symbol` from `activeStates`.
 * Used by the inspector to show "next possible states" before the user advances a step.
 *
 * @param {Object} automaton
 * @param {string[]} activeStates
 * @param {string} symbol
 * @returns {string[]} State ids in definition order.
 */
export function previewNext(automaton, activeStates, symbol) {
  const { destinations } = moveDetailed(activeStates, symbol, automaton.transitions, automaton);
  const reached =
    automaton.type === AUTOMATON_TYPES.ENFA
      ? epsilonClosure(destinations, automaton.transitions)
      : destinations;
  return orderStates(automaton, reached);
}
