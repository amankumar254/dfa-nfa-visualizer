/**
 * Single access point for all predefined examples.
 * Examples are deep-frozen copies so UI code cannot accidentally mutate the shared definitions.
 */
import { dfaExamples } from './examples/dfaExamples.js';
import { nfaExamples } from './examples/nfaExamples.js';
import { enfaExamples } from './examples/enfaExamples.js';
import { SCHEMA_VERSION } from '../utils/constants.js';

export const examples = [...dfaExamples, ...nfaExamples, ...enfaExamples].map((e) => ({
  schemaVersion: SCHEMA_VERSION,
  ...e,
  isExample: true,
}));

/** Looks up an example by id. Returns undefined when it does not exist. */
export function getExample(id) {
  return examples.find((e) => e.id === id);
}

/** Returns a mutable deep copy, for example when the builder starts from an example. */
export function cloneAutomaton(automaton) {
  return JSON.parse(JSON.stringify(automaton));
}

export const defaultExample = examples[0];
