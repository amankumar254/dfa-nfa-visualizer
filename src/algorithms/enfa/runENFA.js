/**
 * Epsilon-NFA execution (plan section 6.3).
 */
import { buildTransitionIndex } from '../common/buildTransitionIndex.js';
import { orderStates } from '../common/traceHelpers.js';
import { epsilonClosureDetailed } from './epsilonClosure.js';
import { moveDetailed } from './move.js';
import { formatStateSet, toSymbols } from '../../utils/formatters.js';

/**
 * Executes an epsilon-NFA on an input string.
 *
 * Automata theory:
 * Epsilon transitions consume no input. The machine therefore works with epsilon-closed sets:
 *   1. start with ECLOSE({q0});
 *   2. for every symbol: moved = move(current, symbol); current = ECLOSE(moved);
 *   3. accept when the final set intersects F.
 *
 * Each step records both the `movedStates` (before closure) and the resulting `activeStates`
 * (after closure) so the UI can show where the epsilon closure expanded the set.
 *
 * @param {Object} automaton - Validated epsilon-NFA definition.
 * @param {string} input - Input string.
 * @returns {Object} Result with `accepted`, `status`, `steps`, `finalStates` and `summary`.
 */
export function runENFA(automaton, input) {
  const index = buildTransitionIndex(automaton.transitions);
  const accepting = new Set(automaton.acceptingStates);
  const symbols = toSymbols(input);
  const initial = automaton.initialState;

  // Step 0: the machine may already be in several states before reading anything.
  const initialClosure = epsilonClosureDetailed([initial], index);
  let active = initialClosure.closure;

  const steps = [
    {
      index: 0,
      consumedCount: 0,
      consumedSymbol: null,
      activeStates: orderStates(automaton, active),
      movedStates: [initial],
      closureAdded: orderStates(automaton, initialClosure.added),
      traversedTransitionIds: [],
      epsilonTransitionIds: initialClosure.transitionIds,
      explanation:
        initialClosure.added.length > 0
          ? `Start at ${initial}. ε-closure({${initial}}) = ${formatStateSet(orderStates(automaton, active))}, reached without reading input.`
          : `Start at ${initial}. No ε-transitions lead anywhere new, so the active set is {${initial}}.`,
    },
  ];

  for (let i = 0; i < symbols.length; i += 1) {
    const symbol = symbols[i];
    const previous = orderStates(automaton, active);

    // Phase 1: consume the symbol.
    const moved = moveDetailed(previous, symbol, index, automaton);
    // Phase 2: follow epsilon transitions from wherever the symbol led.
    const closure = epsilonClosureDetailed(moved.destinations, index);
    active = closure.closure;

    const movedStates = orderStates(automaton, moved.destinations);
    const closureAdded = orderStates(automaton, closure.added);
    const activeStates = orderStates(automaton, active);

    let explanation;
    if (previous.length === 0) {
      explanation = `Read ${symbol}. The active set is already empty, so it stays empty.`;
    } else if (movedStates.length === 0) {
      explanation = `Read ${symbol}. No active state has a transition on ${symbol}, so every branch dies and the active set is ∅.`;
    } else {
      const closurePart =
        closureAdded.length > 0
          ? ` ε-closure adds ${formatStateSet(closureAdded)}.`
          : ' ε-closure adds nothing.';
      explanation = `Read ${symbol}. Move gives ${formatStateSet(movedStates)}.${closurePart} Active set: ${formatStateSet(activeStates)}.`;
    }

    steps.push({
      index: i + 1,
      consumedCount: i + 1,
      consumedSymbol: symbol,
      activeStates,
      previousStates: previous,
      movedStates,
      closureAdded,
      traversedTransitionIds: moved.transitionIds,
      epsilonTransitionIds: closure.transitionIds,
      branches: moved.moves,
      deadStates: moved.deadStates,
      explanation,
    });
  }

  const finalStates = orderStates(automaton, active);
  const acceptingActive = finalStates.filter((s) => accepting.has(s));
  const accepted = acceptingActive.length > 0;

  let summary;
  if (accepted) {
    summary =
      symbols.length === 0
        ? `The input is empty, but the ε-closure of the start state already contains ${formatStateSet(acceptingActive)}, which ${acceptingActive.length === 1 ? 'is' : 'are'} accepting. The string is accepted.`
        : `After the last symbol and its ε-closure, ${formatStateSet(acceptingActive)} ${acceptingActive.length === 1 ? 'is' : 'are'} accepting, so the string is accepted.`;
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
