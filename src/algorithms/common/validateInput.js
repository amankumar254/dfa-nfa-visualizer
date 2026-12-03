/**
 * Checks that an input string only uses symbols from the automaton's alphabet (plan section 6.5).
 */
import { toSymbols } from '../../utils/formatters.js';

/**
 * @param {Object} automaton - Automaton whose alphabet is used.
 * @param {string} input - Raw input string. The empty string is valid (it is epsilon).
 * @returns {{valid: boolean, errors: Array<{code: string, message: string, field: string, index: number, symbol: string}>}}
 */
export function validateInput(automaton, input) {
  const alphabet = new Set(automaton.alphabet);
  const errors = [];

  toSymbols(input).forEach((symbol, index) => {
    if (!alphabet.has(symbol)) {
      errors.push({
        code: 'INPUT_INVALID_SYMBOL',
        message: `Symbol "${symbol}" at position ${index + 1} is not in the alphabet {${automaton.alphabet.join(', ')}}.`,
        field: 'input',
        index,
        symbol,
      });
    }
  });

  return { valid: errors.length === 0, errors };
}
