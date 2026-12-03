/**
 * Versioned JSON import and export (plan section 10, module 11).
 *
 * Imported data is never trusted: it is parsed, reduced to known fields, size-limited,
 * normalized and validated before the rest of the app sees it.
 */
import { AUTOMATON_TYPES, EPSILON, SCHEMA_VERSION } from '../utils/constants.js';
import { makeAutomatonId } from '../utils/ids.js';
import { ensurePositions } from '../utils/layout.js';
import { validateAutomaton } from '../algorithms/common/validateAutomaton.js';

const LIMITS = { states: 60, transitions: 600, alphabet: 40, text: 200 };
const EPSILON_ALIASES = new Set(['ε', 'λ', 'epsilon', 'eps', '']);

const str = (value, max = LIMITS.text) => (typeof value === 'string' ? value.slice(0, max) : '');

/**
 * Serializes an automaton to a versioned JSON string.
 * Only the mathematical definition and presentation metadata are exported.
 *
 * @param {Object} automaton
 * @returns {string}
 */
export function exportAutomaton(automaton) {
  const payload = {
    schemaVersion: SCHEMA_VERSION,
    id: automaton.id,
    name: automaton.name,
    type: automaton.type,
    description: automaton.description ?? '',
    alphabet: automaton.alphabet,
    states: automaton.states.map(({ id, label, x, y }) => ({ id, label, x, y })),
    initialState: automaton.initialState,
    acceptingStates: automaton.acceptingStates,
    // Epsilon is exported as null, the same value used internally.
    transitions: automaton.transitions.map(({ id, from, to, symbol }) => ({
      id,
      from,
      to,
      symbol,
    })),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Reduces any parsed value to the normalized automaton shape. Unknown fields are dropped.
 * Returns an object that may still be invalid; callers must run `validateAutomaton` on it.
 *
 * @param {*} raw
 * @param {{keepId?: boolean}} [options]
 * @returns {Object}
 */
export function normalizeAutomaton(raw, { keepId = false } = {}) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const type = str(source.type, 10).toUpperCase().replace('Ε-NFA', 'ENFA');

  const states = (Array.isArray(source.states) ? source.states : [])
    .slice(0, LIMITS.states)
    .map((s) => (typeof s === 'string' ? { id: s } : s))
    .filter((s) => s && typeof s === 'object')
    .map((s) => ({
      id: str(s.id, 40),
      label: str(s.label, 40) || str(s.id, 40),
      x: Number.isFinite(s.x) ? s.x : undefined,
      y: Number.isFinite(s.y) ? s.y : undefined,
    }));

  const transitions = (Array.isArray(source.transitions) ? source.transitions : [])
    .slice(0, LIMITS.transitions)
    .filter((t) => t && typeof t === 'object')
    .map((t, i) => {
      const isEpsilon =
        t.symbol === null ||
        (typeof t.symbol === 'string' && EPSILON_ALIASES.has(t.symbol.toLowerCase()));
      return {
        id: str(t.id, 40) || `t${i + 1}`,
        from: str(t.from, 40),
        to: str(t.to, 40),
        symbol: isEpsilon ? EPSILON : str(t.symbol, 4),
      };
    });

  return {
    id:
      keepId && typeof source.id === 'string' && source.id ? str(source.id, 80) : makeAutomatonId(),
    name: str(source.name) || 'Imported automaton',
    type: Object.values(AUTOMATON_TYPES).includes(type) ? type : str(source.type, 10),
    description: str(source.description, 500),
    alphabet: (Array.isArray(source.alphabet) ? source.alphabet : [])
      .slice(0, LIMITS.alphabet)
      .map((s) => str(s, 4)),
    states: ensurePositions(states),
    initialState: str(source.initialState, 40),
    acceptingStates: (Array.isArray(source.acceptingStates) ? source.acceptingStates : [])
      .slice(0, LIMITS.states)
      .map((s) => str(s, 40)),
    transitions,
  };
}

/**
 * Parses and validates imported JSON text.
 *
 * @param {string} text - Raw file contents.
 * @returns {{ok: true, automaton: Object} | {ok: false, errors: Array<{code: string, message: string}>}}
 */
export function parseAutomatonJson(text) {
  let raw;
  try {
    raw = JSON.parse(text);
  } catch {
    return {
      ok: false,
      errors: [{ code: 'IMPORT_MALFORMED_JSON', message: 'The file is not valid JSON.' }],
    };
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      ok: false,
      errors: [
        { code: 'IMPORT_NOT_OBJECT', message: 'The JSON must describe one automaton object.' },
      ],
    };
  }
  if (!Number.isInteger(raw.schemaVersion)) {
    return {
      ok: false,
      errors: [
        {
          code: 'IMPORT_NO_VERSION',
          message: 'The file has no schemaVersion, so it is not an Automata Lab export.',
        },
      ],
    };
  }
  if (raw.schemaVersion > SCHEMA_VERSION) {
    return {
      ok: false,
      errors: [
        {
          code: 'IMPORT_NEWER_VERSION',
          message: `The file uses schema version ${raw.schemaVersion}, but this app supports up to ${SCHEMA_VERSION}.`,
        },
      ],
    };
  }

  const automaton = normalizeAutomaton(raw);
  // Completeness is not required on import: the user may finish an unfinished DFA in the builder.
  const check = validateAutomaton(automaton, { requireCompleteDfa: false });
  if (!check.valid) return { ok: false, errors: check.errors };
  return { ok: true, automaton };
}

/** Triggers a browser download of the automaton as a .json file. */
export function downloadAutomaton(automaton) {
  const blob = new Blob([exportAutomaton(automaton)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const safeName = (automaton.name || 'automaton')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  link.href = url;
  link.download = `${safeName || 'automaton'}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
