/**
 * Helpers shared by the DFA, NFA and epsilon-NFA engines when they build execution traces.
 */

/**
 * Orders a set of state ids by their position in the automaton definition.
 * A JavaScript Set keeps insertion order, which depends on traversal order. Sorting by the
 * definition order makes traces stable and easy to read (q0 before q1 before q2).
 *
 * @param {Object} automaton
 * @param {Iterable<string>} stateIds
 * @returns {string[]}
 */
export function orderStates(automaton, stateIds) {
  const wanted = new Set(stateIds);
  return automaton.states.map((s) => s.id).filter((id) => wanted.has(id));
}

/** Removes duplicates from an array of ids while keeping first-seen order. */
export function unique(list) {
  return Array.from(new Set(list));
}

/**
 * Creates a result object for the case where execution could not even start,
 * for example because the automaton or the input failed validation.
 */
export function failedResult(automaton, input, errors) {
  return {
    automatonId: automaton?.id ?? null,
    input,
    status: 'error',
    accepted: false,
    steps: [],
    finalStates: [],
    errors,
    summary: errors[0]?.message ?? 'Execution could not start.',
  };
}
