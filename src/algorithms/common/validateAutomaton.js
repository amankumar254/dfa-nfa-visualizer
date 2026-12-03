/**
 * Structural validation of an automaton definition (plan section 6.5).
 *
 * Nothing here knows about React or Cytoscape. It takes plain data and returns plain data,
 * so it can be tested in isolation and reused by the builder, the importer and the simulator.
 */
import { AUTOMATON_TYPES, EPSILON } from '../../utils/constants.js';

/**
 * @typedef {Object} ValidationError
 * @property {string} code       Stable machine readable code, e.g. "DFA_MISSING_TRANSITION".
 * @property {string} message    Actionable text for the user.
 * @property {string} field      Which part of the definition is affected.
 * @property {string} [stateId]
 * @property {string} [symbol]
 * @property {string} [transitionId]
 */

/**
 * Validates an automaton definition.
 *
 * @param {Object} automaton - Automaton in the normalized data model.
 * @param {Object} [options]
 * @param {boolean} [options.requireCompleteDfa=true] - A DFA must define exactly one transition
 *   for every (state, symbol) pair before it may run. The builder passes `false` while the user
 *   is still editing, but the simulator always requires completeness, so a missing transition is
 *   reported instead of being silently treated as a dead state.
 * @returns {{valid: boolean, errors: ValidationError[]}}
 */
export function validateAutomaton(automaton, { requireCompleteDfa = true } = {}) {
  const errors = [];
  const add = (error) => errors.push(error);

  if (!automaton || typeof automaton !== 'object') {
    return {
      valid: false,
      errors: [
        { code: 'INVALID_TYPE', message: 'Automaton definition is missing.', field: 'type' },
      ],
    };
  }

  const states = Array.isArray(automaton.states) ? automaton.states : [];
  const transitions = Array.isArray(automaton.transitions) ? automaton.transitions : [];
  const alphabet = Array.isArray(automaton.alphabet) ? automaton.alphabet : [];
  const accepting = Array.isArray(automaton.acceptingStates) ? automaton.acceptingStates : [];

  // --- Type ---------------------------------------------------------------------------------
  if (!Object.values(AUTOMATON_TYPES).includes(automaton.type)) {
    add({
      code: 'INVALID_TYPE',
      message: `Unknown automaton type "${automaton.type}". Use DFA, NFA or ENFA.`,
      field: 'type',
    });
  }

  // --- States -------------------------------------------------------------------------------
  if (states.length === 0) {
    add({ code: 'NO_STATES', message: 'The automaton needs at least one state.', field: 'states' });
  }

  const stateIds = new Set();
  for (const state of states) {
    const id = state?.id;
    if (typeof id !== 'string' || id.trim() === '') {
      add({
        code: 'EMPTY_STATE_ID',
        message: 'Every state needs a non-empty id.',
        field: 'states',
      });
      continue;
    }
    if (stateIds.has(id)) {
      add({
        code: 'DUPLICATE_STATE_ID',
        message: `State id "${id}" is used more than once.`,
        field: 'states',
        stateId: id,
      });
    }
    stateIds.add(id);
  }

  // --- Alphabet -----------------------------------------------------------------------------
  if (alphabet.length === 0) {
    add({
      code: 'EMPTY_ALPHABET',
      message: 'Define at least one alphabet symbol.',
      field: 'alphabet',
    });
  }
  const alphabetSet = new Set();
  for (const symbol of alphabet) {
    // Input is consumed one character at a time, so every symbol must be exactly one character.
    if (typeof symbol !== 'string' || Array.from(symbol).length !== 1 || /\s/.test(symbol)) {
      add({
        code: 'ALPHABET_INVALID_SYMBOL',
        message: `Alphabet symbol "${symbol}" must be a single non-space character.`,
        field: 'alphabet',
        symbol: String(symbol),
      });
      continue;
    }
    if (alphabetSet.has(symbol)) {
      add({
        code: 'DUPLICATE_ALPHABET_SYMBOL',
        message: `Alphabet symbol "${symbol}" is listed more than once.`,
        field: 'alphabet',
        symbol,
      });
    }
    alphabetSet.add(symbol);
  }

  // --- Initial and accepting states ---------------------------------------------------------
  if (!stateIds.has(automaton.initialState)) {
    add({
      code: 'INVALID_INITIAL_STATE',
      message: automaton.initialState
        ? `Initial state "${automaton.initialState}" does not exist.`
        : 'Choose an initial state.',
      field: 'initialState',
      stateId: automaton.initialState,
    });
  }
  for (const id of accepting) {
    if (!stateIds.has(id)) {
      add({
        code: 'INVALID_ACCEPTING_STATE',
        message: `Accepting state "${id}" does not exist.`,
        field: 'acceptingStates',
        stateId: id,
      });
    }
  }

  // --- Transitions --------------------------------------------------------------------------
  const transitionIds = new Set();
  // Counts transitions per (state, symbol); used for the DFA determinism check below.
  const pairCounts = new Map();

  for (const t of transitions) {
    const label = `${t?.from} → ${t?.to}`;
    if (transitionIds.has(t?.id)) {
      add({
        code: 'DUPLICATE_TRANSITION_ID',
        message: `Transition id "${t.id}" is used more than once.`,
        field: 'transitions',
        transitionId: t.id,
      });
    }
    transitionIds.add(t?.id);

    if (!stateIds.has(t?.from)) {
      add({
        code: 'TRANSITION_UNKNOWN_SOURCE',
        message: `Transition ${label} starts at a state that does not exist.`,
        field: 'transitions',
        transitionId: t?.id,
        stateId: t?.from,
      });
    }
    if (!stateIds.has(t?.to)) {
      add({
        code: 'TRANSITION_UNKNOWN_DESTINATION',
        message: `Transition ${label} ends at a state that does not exist.`,
        field: 'transitions',
        transitionId: t?.id,
        stateId: t?.to,
      });
    }

    if (t?.symbol === EPSILON) {
      // Epsilon is only meaningful in an epsilon-NFA.
      if (automaton.type !== AUTOMATON_TYPES.ENFA) {
        add({
          code: 'EPSILON_NOT_ALLOWED',
          message: `Transition ${label} is an ε-transition, which only an ε-NFA may use.`,
          field: 'transitions',
          transitionId: t?.id,
        });
      }
    } else if (!alphabetSet.has(t?.symbol)) {
      add({
        code: 'TRANSITION_UNKNOWN_SYMBOL',
        message: `Transition ${label} uses symbol "${t?.symbol}", which is not in the alphabet.`,
        field: 'transitions',
        transitionId: t?.id,
        symbol: String(t?.symbol),
      });
    } else {
      const key = `${t.from}\u0000${t.symbol}`;
      pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
    }
  }

  // --- DFA specific rules -------------------------------------------------------------------
  if (automaton.type === AUTOMATON_TYPES.DFA) {
    // Determinism: at most one transition per (state, symbol).
    for (const [key, count] of pairCounts) {
      if (count > 1) {
        const [stateId, symbol] = key.split('\u0000');
        add({
          code: 'DFA_NONDETERMINISTIC',
          message: `State ${stateId} has ${count} transitions on "${symbol}". A DFA allows only one.`,
          field: 'transitions',
          stateId,
          symbol,
        });
      }
    }
    // Completeness: exactly one transition per (state, symbol).
    if (requireCompleteDfa) {
      for (const id of stateIds) {
        for (const symbol of alphabetSet) {
          if (!pairCounts.has(`${id}\u0000${symbol}`)) {
            add({
              code: 'DFA_MISSING_TRANSITION',
              message: `State ${id} has no transition for symbol ${symbol}.`,
              field: 'transitions',
              stateId: id,
              symbol,
            });
          }
        }
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
