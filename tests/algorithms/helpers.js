/** Small builders so each test can define a tiny automaton in a few lines. */

/** Builds an automaton from compact transition tuples: [from, to, symbol]. Use null for epsilon. */
export function makeAutomaton({
  type = 'NFA',
  alphabet = ['a', 'b'],
  states = ['q0', 'q1'],
  initialState = 'q0',
  acceptingStates = ['q1'],
  transitions = [],
} = {}) {
  return {
    id: 'test',
    name: 'test',
    type,
    alphabet,
    states: states.map((id, i) => ({ id, label: id, x: i * 100, y: 0 })),
    initialState,
    acceptingStates,
    transitions: transitions.map(([from, to, symbol], i) => ({
      id: `t${i + 1}`,
      from,
      to,
      symbol,
    })),
  };
}
