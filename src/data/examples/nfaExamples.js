/**
 * Predefined NFA examples (plan section 16).
 */

/** Strings over {a,b} containing ab. q0 keeps guessing where the substring starts. */
export const containsAb = {
  id: 'nfa-contains-ab',
  name: 'Strings containing ab',
  type: 'NFA',
  alphabet: ['a', 'b'],
  language: 'L = { w ∈ {a,b}* : ab is a substring of w }',
  description: 'Accepts strings over {a, b} that contain the substring ab.',
  explanation:
    'q0 loops on every symbol while waiting. On an a it also branches into q1, guessing that this a starts the substring. If the next symbol is b, q1 moves to q2, which loops forever and accepts. Branches that guess wrong simply die.',
  concept: 'Nondeterministic branching',
  states: [
    { id: 'q0', label: 'q0', x: 100, y: 180 },
    { id: 'q1', label: 'q1', x: 340, y: 180 },
    { id: 'q2', label: 'q2', x: 580, y: 180 },
  ],
  initialState: 'q0',
  acceptingStates: ['q2'],
  transitions: [
    { id: 't1', from: 'q0', to: 'q0', symbol: 'a' },
    { id: 't2', from: 'q0', to: 'q0', symbol: 'b' },
    { id: 't3', from: 'q0', to: 'q1', symbol: 'a' },
    { id: 't4', from: 'q1', to: 'q2', symbol: 'b' },
    { id: 't5', from: 'q2', to: 'q2', symbol: 'a' },
    { id: 't6', from: 'q2', to: 'q2', symbol: 'b' },
  ],
  accepts: ['ab', 'bab', 'aab', 'abba'],
  rejects: ['', 'a', 'ba', 'bbaa'],
};

/**
 * Third symbol from the end is 1. Many paths run at once, and only the path that guesses
 * the right position can reach the accepting state q3 at exactly the end of the input.
 */
export const thirdFromEndIsOne = {
  id: 'nfa-third-from-end',
  name: 'Third symbol from the end is 1',
  type: 'NFA',
  alphabet: ['0', '1'],
  language: 'L = { w ∈ {0,1}* : |w| ≥ 3 and the third symbol from the right is 1 }',
  description: 'Accepts binary strings whose third symbol from the right end is 1.',
  explanation:
    'q0 loops on every symbol. On a 1 it also guesses "this is the third from last" and moves to q1. Exactly two more symbols must follow (q1 to q2 to q3), so only a correct guess ends in q3 when the input runs out. Acceptance needs just one successful path among many.',
  concept: 'Multiple paths, acceptance if any path succeeds',
  states: [
    { id: 'q0', label: 'q0', x: 90, y: 180 },
    { id: 'q1', label: 'q1', x: 310, y: 180 },
    { id: 'q2', label: 'q2', x: 530, y: 180 },
    { id: 'q3', label: 'q3', x: 750, y: 180 },
  ],
  initialState: 'q0',
  acceptingStates: ['q3'],
  transitions: [
    { id: 't1', from: 'q0', to: 'q0', symbol: '0' },
    { id: 't2', from: 'q0', to: 'q0', symbol: '1' },
    { id: 't3', from: 'q0', to: 'q1', symbol: '1' },
    { id: 't4', from: 'q1', to: 'q2', symbol: '0' },
    { id: 't5', from: 'q1', to: 'q2', symbol: '1' },
    { id: 't6', from: 'q2', to: 'q3', symbol: '0' },
    { id: 't7', from: 'q2', to: 'q3', symbol: '1' },
  ],
  accepts: ['100', '110', '0111', '01100'],
  rejects: ['', '11', '000', '010'],
};

export const nfaExamples = [containsAb, thirdFromEndIsOne];
