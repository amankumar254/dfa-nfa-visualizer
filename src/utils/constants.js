/**
 * Shared constants for the whole application.
 * Keeping them in one place avoids "magic strings" scattered across files.
 */

/** Allowed automaton types (plan section 7). */
export const AUTOMATON_TYPES = Object.freeze({
  DFA: 'DFA',
  NFA: 'NFA',
  ENFA: 'ENFA',
});

/** Human readable names shown in the UI. */
export const TYPE_LABELS = Object.freeze({
  DFA: 'DFA',
  NFA: 'NFA',
  ENFA: 'ε-NFA',
});

/**
 * Internal representation of an epsilon transition.
 * It is `null` on purpose: a real alphabet symbol is always a one character string,
 * so an epsilon transition can never be confused with a literal input character.
 */
export const EPSILON = null;

/** How epsilon is displayed in the UI. */
export const EPSILON_LABEL = 'ε';

/** Version stamp for exported JSON so future schema changes can be migrated (plan section 7). */
export const SCHEMA_VERSION = 1;

/** Versioned LocalStorage keys (plan section 10, module 11). */
export const STORAGE_KEYS = Object.freeze({
  theme: 'automata-lab:theme:v1',
  userAutomata: 'automata-lab:automata:v1',
  onboarding: 'automata-lab:onboarding:v1',
});

/** Playback speed options for the step player. */
export const SPEED_OPTIONS = Object.freeze([0.5, 1, 1.5, 2]);

/** Base delay between steps at 1x speed, in milliseconds. */
export const BASE_STEP_DELAY_MS = 1100;
