/**
 * Deterministic finite automaton execution (plan section 6.1).
 */
import { buildTransitionIndex } from '../common/buildTransitionIndex.js';
import { toSymbols } from '../../utils/formatters.js';

/**
 * Executes a DFA on an input string and returns a complete step-by-step trace.
 *
 * Automata theory:
 * A DFA has exactly one next state for every valid (current state, input symbol) pair,
 * so the computation is a single path. The string is accepted when the state reached after
 * the last symbol belongs to the set F of accepting states.
 *
 * Complexity: O(n) for n input symbols, because each transition lookup is a Map access.
 *
 * The caller should validate the automaton and input first (see `simulate`). The guard inside
 * the loop only exists so malformed data can never crash the UI.
 *
 * @param {Object} automaton - Validated DFA definition.
 * @param {string} input - Input string. The empty string is allowed.
 * @returns {Object} Result with `accepted`, `status`, `steps`, `finalStates` and `summary`.
 */
export function runDFA(automaton, input) {
  const index = buildTransitionIndex(automaton.transitions);
  const accepting = new Set(automaton.acceptingStates);
  const symbols = toSymbols(input);

  let current = automaton.initialState;

  // Step 0 is the starting configuration, before any symbol is consumed.
  const steps = [
    {
      index: 0,
      consumedCount: 0,
      consumedSymbol: null,
      activeStates: [current],
      traversedTransitionIds: [],
      epsilonTransitionIds: [],
      explanation: `Start at the initial state ${current}.`,
    },
  ];

  for (let i = 0; i < symbols.length; i += 1) {
    const symbol = symbols[i];
    const options = index.get(current, symbol);

    // A DFA needs exactly one transition here. Anything else means the definition is invalid.
    if (options.length !== 1) {
      const code = options.length === 0 ? 'DFA_MISSING_TRANSITION' : 'DFA_NONDETERMINISTIC';
      const message =
        options.length === 0
          ? `State ${current} has no transition for symbol ${symbol}.`
          : `State ${current} has more than one transition on ${symbol}.`;
      return {
        automatonId: automaton.id ?? null,
        input,
        status: 'error',
        accepted: false,
        steps,
        finalStates: [current],
        errors: [{ code, message, field: 'transitions', stateId: current, symbol }],
        summary: `Execution stopped: ${message}`,
      };
    }

    const transition = options[0];
    const from = current;
    current = transition.to;

    steps.push({
      index: i + 1,
      consumedCount: i + 1,
      consumedSymbol: symbol,
      activeStates: [current],
      // The exact transition id lets the graph highlight the edge that was used.
      traversedTransitionIds: [transition.id],
      epsilonTransitionIds: [],
      branches: [{ from, to: current, transitionId: transition.id }],
      explanation: `Read ${symbol} and move from ${from} to ${current}.`,
    });
  }

  const accepted = accepting.has(current);
  const consumedNothing = symbols.length === 0;

  let summary;
  if (accepted) {
    summary = consumedNothing
      ? `The input is empty, so the DFA stays in ${current}. ${current} is accepting, so the string is accepted.`
      : `All symbols were consumed and the final state ${current} is accepting, so the string is accepted.`;
  } else {
    summary = consumedNothing
      ? `The input is empty, so the DFA stays in ${current}. ${current} is not accepting, so the string is rejected.`
      : `All symbols were consumed but the final state ${current} is not accepting, so the string is rejected.`;
  }

  return {
    automatonId: automaton.id ?? null,
    input,
    status: accepted ? 'accepted' : 'rejected',
    accepted,
    steps,
    finalStates: [current],
    summary,
  };
}
