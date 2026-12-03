/**
 * LocalStorage persistence for user-created automata (plan section 10, module 11).
 *
 * Stored data is treated as untrusted: it can be edited by hand, truncated, or written by an
 * older app version. Every read is wrapped in try/catch and every automaton is re-validated.
 */
import { SCHEMA_VERSION, STORAGE_KEYS } from '../utils/constants.js';
import { normalizeAutomaton } from './automatonImportExport.js';
import { validateAutomaton } from '../algorithms/common/validateAutomaton.js';

/**
 * Loads saved automata. Corrupt entries are dropped instead of crashing the app.
 * @returns {Object[]}
 */
export function loadUserAutomata() {
  try {
    const text = window.localStorage.getItem(STORAGE_KEYS.userAutomata);
    if (!text) return [];
    const data = JSON.parse(text);
    if (!data || data.schemaVersion !== SCHEMA_VERSION || !Array.isArray(data.automata)) return [];
    return data.automata
      .map((a) => normalizeAutomaton(a, { keepId: true }))
      .filter((a) => validateAutomaton(a, { requireCompleteDfa: false }).valid);
  } catch {
    return [];
  }
}

/**
 * Saves the full list. Returns false when storage is unavailable or full.
 * @param {Object[]} automata
 * @returns {boolean}
 */
export function saveUserAutomata(automata) {
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.userAutomata,
      JSON.stringify({ schemaVersion: SCHEMA_VERSION, automata })
    );
    return true;
  } catch {
    return false;
  }
}
