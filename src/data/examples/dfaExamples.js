/**
 * Predefined DFA examples (plan section 16).
 *
 * Every transition table below was verified by hand and is also checked in
 * tests/algorithms/examples.test.js against an independent regular expression.
 * Coordinates (x, y) are presentation metadata only.
 */

/** Binary strings ending in 01. States remember how much of the suffix "01" has been seen. */
export const binaryEnding01 = {
  id: 'dfa-ending-01',
  name: 'Binary strings ending in 01',
  type: 'DFA',
  alphabet: ['0', '1'],
  language: 'L = { w ∈ {0,1}* : w ends with 01 }',
  description: 'Accepts binary strings whose final two symbols are 01.',
  explanation:
    'q0 means no useful suffix yet. q1 means the last symbol was 0, a possible start of 01. q2 means the last two symbols were 01, so the string is accepted if it ends here.',
  concept: 'Deterministic transitions',
  states: [
    { id: 'q0', label: 'q0', x: 90, y: 210 },
    { id: 'q1', label: 'q1', x: 340, y: 80 },
    { id: 'q2', label: 'q2', x: 340, y: 340 },
  ],
  initialState: 'q0',
  acceptingStates: ['q2'],
  transitions: [
    { id: 't1', from: 'q0', to: 'q1', symbol: '0' },
    { id: 't2', from: 'q0', to: 'q0', symbol: '1' },
    { id: 't3', from: 'q1', to: 'q1', symbol: '0' },
    { id: 't4', from: 'q1', to: 'q2', symbol: '1' },
    { id: 't5', from: 'q2', to: 'q1', symbol: '0' },
    { id: 't6', from: 'q2', to: 'q0', symbol: '1' },
  ],
  accepts: ['01', '101', '001', '1101'],
  rejects: ['', '0', '10', '011'],
};

/** Binary strings containing 101. The accepting state is a trap: once seen, always accepted. */
export const binaryContaining101 = {
  id: 'dfa-containing-101',
  name: 'Binary strings containing 101',
  type: 'DFA',
  alphabet: ['0', '1'],
  language: 'L = { w ∈ {0,1}* : 101 is a substring of w }',
  description: 'Accepts binary strings that contain 101 somewhere inside.',
  explanation:
    'Each state remembers the longest suffix that is a prefix of 101: q0 is none, q1 is "1", q2 is "10", q3 is "101". Once q3 is reached the automaton stays there, because the substring has been found.',
  concept: 'State as remembered prefix',
  states: [
    { id: 'q0', label: 'q0', x: 80, y: 230 },
    { id: 'q1', label: 'q1', x: 300, y: 90 },
    { id: 'q2', label: 'q2', x: 520, y: 230 },
    { id: 'q3', label: 'q3', x: 740, y: 90 },
  ],
  initialState: 'q0',
  acceptingStates: ['q3'],
  transitions: [
    { id: 't1', from: 'q0', to: 'q0', symbol: '0' },
    { id: 't2', from: 'q0', to: 'q1', symbol: '1' },
    { id: 't3', from: 'q1', to: 'q2', symbol: '0' },
    { id: 't4', from: 'q1', to: 'q1', symbol: '1' },
    { id: 't5', from: 'q2', to: 'q0', symbol: '0' },
    { id: 't6', from: 'q2', to: 'q3', symbol: '1' },
    { id: 't7', from: 'q3', to: 'q3', symbol: '0' },
    { id: 't8', from: 'q3', to: 'q3', symbol: '1' },
  ],
  accepts: ['101', '1101', '10101', '0001011'],
  rejects: ['', '111', '100', '1001'],
};

/** Even number of 0s. Two states are enough: parity of the zeros seen so far. */
export const evenZeros = {
  id: 'dfa-even-zeros',
  name: 'Even number of 0s',
  type: 'DFA',
  alphabet: ['0', '1'],
  language: 'L = { w ∈ {0,1}* : the number of 0s in w is even }',
  description: 'Accepts binary strings that contain an even number of 0 symbols (including none).',
  explanation:
    'q0 means an even number of 0s so far and q1 means an odd number. Reading 0 flips the parity, reading 1 changes nothing. The empty string has zero 0s, which is even, so it is accepted.',
  concept: 'State meaning and cycles',
  states: [
    { id: 'q0', label: 'q0', x: 130, y: 170 },
    { id: 'q1', label: 'q1', x: 430, y: 170 },
  ],
  initialState: 'q0',
  acceptingStates: ['q0'],
  transitions: [
    { id: 't1', from: 'q0', to: 'q1', symbol: '0' },
    { id: 't2', from: 'q0', to: 'q0', symbol: '1' },
    { id: 't3', from: 'q1', to: 'q0', symbol: '0' },
    { id: 't4', from: 'q1', to: 'q1', symbol: '1' },
  ],
  accepts: ['', '1', '00', '0110'],
  rejects: ['0', '1011', '000', '10001'],
};

export const dfaExamples = [binaryEnding01, binaryContaining101, evenZeros];
