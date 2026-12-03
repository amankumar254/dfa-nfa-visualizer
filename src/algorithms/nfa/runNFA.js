/**
 * Nondeterministic finite automaton execution (plan section 6.2).
 */
import { buildTransitionIndex } from '../common/buildTransitionIndex.js';
import { orderStates } from '../common/traceHelpers.js';
import { moveDetailed } from '../enfa/move.js';
import { formatStateSet, toSymbols } from '../../utils/formatters.js';

/**
 * Builds the sentence explaining one NFA step, grouping the destinations by source state.
 * Example: "q0 → {q0, q1}; q1 → ∅".
 */
function describeMoves(previous, moves, deadStates) {
  const parts = previous.map((from) => {
    const targets = moves.filter((m) => m.from === from).map((m) => m.to);
    return `${from} → ${formatStateSet(new Set(targets))}`;
  });
  const died = deadStates.length > 0 ? ` Dead branches: ${deadStates.join(', ')}.` : '';
  return `${parts.join('; ')}.${died}`;
}

/**
 * Executes an NFA on an input string by tracking every state the machine could be in.
 *
 * Automata theory:
 * An NFA does not pick one path at random. The simulator follows all possibilities at once,
 * keeping the SET of reachable states after each symbol. The string is accepted if at least
 * one path ends in an accepting state, which means the final set intersects F.
 *
 * Edge cases:
 * - Empty input: no symbol is read, so the answer depends only on the initial state.
 * - Empty active set: every branch died. The set stays empty for the remaining symbols
 *   and the string is rejected. Steps are still recorded so progress stays aligned with input.
 *
 * Complexity: O(n * (|Q| + |Δ|)) in the worst case for a straightforward implementation.
 *
 * @param {Object} automaton - Validated NFA definition (no epsilon transitions).
 * @param {string} input - Input string.
 * @returns {Object} Result with `accepted`, `status`, `steps`, `finalStates` and `summary`.
 */
export function runNFA(automaton, input) {
  const index = buildTransitionIndex(automaton.transitions);
  const accepting = new Set(automaton.acceptingStates);
  const symbols = toSymbols(input);

  let active = new Set([automaton.initialState]);

  const steps = [
    {
      index: 0,
      consumedCount: 0,
      consumedSymbol: null,
      activeStates: [automaton.initialState],
      traversedTransitionIds: [],
      epsilonTransitionIds: [],
      explanation: `Start with the active set ${formatStateSet(active)}.`,
    },
  ];

  for (let i = 0; i < symbols.length; i += 1) {
    const symbol = symbols[i];
    const previous = orderStates(automaton, active);
    const { destinations, transitionIds, moves, deadStates } = moveDetailed(
      previous,
      symbol,
      index,
      automaton
    );

    active = destinations;
    const activeStates = orderStates(automaton, active);

    let explanation;
    if (previous.length === 0) {
      explanation = `Read ${symbol}. The active set is already empty, so it stays empty.`;
    } else if (activeStates.length === 0) {
      explanation = `Read ${symbol}. ${describeMoves(previous, moves, deadStates)} Every branch died, so the active set is ∅.`;
    } else {
      explanation = `Read ${symbol}. ${describeMoves(previous, moves, deadStates)} Active set: ${formatStateSet(activeStates)}.`;
    }

    steps.push({
      index: i + 1,
      consumedCount: i + 1,
      consumedSymbol: symbol,
      activeStates,
      previousStates: previous,
      traversedTransitionIds: transitionIds,
      epsilonTransitionIds: [],
      branches: moves,
      deadStates,
      explanation,
    });
  }

  const finalStates = orderStates(automaton, active);
  const acceptingActive = finalStates.filter((s) => accepting.has(s));
  const accepted = acceptingActive.length > 0;

  let summary;
  if (accepted) {
    summary = `After the last symbol, ${formatStateSet(acceptingActive)} ${
      acceptingActive.length === 1 ? 'is' : 'are'
    } accepting, so at least one path accepts the string.`;
  } else if (finalStates.length === 0) {
    summary = 'Every branch died before the input ended, so no path accepts the string.';
  } else {
    summary = `The final active set ${formatStateSet(finalStates)} contains no accepting state, so the string is rejected.`;
  }

  return {
    automatonId: automaton.id ?? null,
    input,
    status: accepted ? 'accepted' : 'rejected',
    accepted,
    steps,
    finalStates,
    summary,
  };
}
