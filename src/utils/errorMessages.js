/**
 * Short titles for validation error codes. The detailed message is built where the error
 * is created, so this only provides a grouping label for the UI.
 */
export const ERROR_TITLES = Object.freeze({
  INVALID_TYPE: 'Automaton type',
  NO_STATES: 'States',
  EMPTY_STATE_ID: 'States',
  DUPLICATE_STATE_ID: 'States',
  EMPTY_ALPHABET: 'Alphabet',
  ALPHABET_INVALID_SYMBOL: 'Alphabet',
  DUPLICATE_ALPHABET_SYMBOL: 'Alphabet',
  INVALID_INITIAL_STATE: 'Initial state',
  INVALID_ACCEPTING_STATE: 'Accepting states',
  DUPLICATE_TRANSITION_ID: 'Transitions',
  TRANSITION_UNKNOWN_SOURCE: 'Transitions',
  TRANSITION_UNKNOWN_DESTINATION: 'Transitions',
  TRANSITION_UNKNOWN_SYMBOL: 'Transitions',
  EPSILON_NOT_ALLOWED: 'Transitions',
  DFA_NONDETERMINISTIC: 'Determinism',
  DFA_MISSING_TRANSITION: 'Completeness',
  INPUT_INVALID_SYMBOL: 'Input string',
});

export function titleForError(code) {
  return ERROR_TITLES[code] ?? 'Problem';
}
