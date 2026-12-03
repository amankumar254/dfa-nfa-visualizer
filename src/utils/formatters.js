/**
 * Small pure helpers that turn automata data into display strings.
 */
import { EPSILON, EPSILON_LABEL } from './constants.js';

/** Formats a transition symbol for display (epsilon becomes "ε"). */
export function formatSymbol(symbol) {
  return symbol === EPSILON ? EPSILON_LABEL : symbol;
}

/** Formats a collection of state ids as a set, e.g. "{q0, q2}". Empty sets show as "∅". */
export function formatStateSet(states) {
  const list = Array.from(states);
  return list.length === 0 ? '∅' : `{${list.join(', ')}}`;
}

/** Formats the input string for display. The empty string is shown as epsilon. */
export function formatInput(input) {
  return input === '' ? EPSILON_LABEL : input;
}

/** Splits a string into symbols by code point, so characters outside the BMP stay whole. */
export function toSymbols(input) {
  return Array.from(input);
}
