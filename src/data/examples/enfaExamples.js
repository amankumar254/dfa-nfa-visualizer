/**
 * Predefined epsilon-NFA examples (plan section 16).
 */

/** a* b* c*. Epsilon transitions let the machine skip a whole block without reading input. */
export const astarBstarCstar = {
  id: 'enfa-a-b-c-blocks',
  name: 'a*b*c* with ε-transitions',
  type: 'ENFA',
  alphabet: ['a', 'b', 'c'],
  language: 'L = { aⁱ bʲ cᵏ : i, j, k ≥ 0 }',
  description:
    'Accepts any number of a, then any number of b, then any number of c, each block optional.',
  explanation:
    'Each state loops on its own symbol. The ε-transitions q0 to q1 and q1 to q2 let the machine skip a block for free. The ε-closure of q0 is {q0, q1, q2}, so the empty string is accepted and any block may be missing.',
  concept: 'Epsilon closure',
  states: [
    { id: 'q0', label: 'q0', x: 90, y: 180 },
    { id: 'q1', label: 'q1', x: 350, y: 180 },
    { id: 'q2', label: 'q2', x: 610, y: 180 },
  ],
  initialState: 'q0',
  acceptingStates: ['q2'],
  transitions: [
    { id: 't1', from: 'q0', to: 'q0', symbol: 'a' },
    { id: 't2', from: 'q0', to: 'q1', symbol: null },
    { id: 't3', from: 'q1', to: 'q1', symbol: 'b' },
    { id: 't4', from: 'q1', to: 'q2', symbol: null },
    { id: 't5', from: 'q2', to: 'q2', symbol: 'c' },
  ],
  accepts: ['', 'abc', 'aabbcc', 'ac', 'bbb'],
  rejects: ['ba', 'cb', 'abca', 'cab'],
};

export const enfaExamples = [astarBstarCstar];
