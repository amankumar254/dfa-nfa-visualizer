import { describe, it, expect } from 'vitest';
import { examples } from '../../src/data/exampleIndex.js';
import { simulate, validateAutomaton, completeWithDeadState } from '../../src/algorithms/index.js';
import { makeAutomaton } from './helpers.js';

/**
 * Independent oracle for each example: a regular expression describing the same language.
 * Comparing the engine against a regex on every string up to a given length checks the
 * transition tables themselves, not just a handful of hand-picked strings.
 */
const oracles = {
  'dfa-ending-01': /01$/,
  'dfa-containing-101': /101/,
  'dfa-even-zeros': /^(1*01*0)*1*$/,
  'nfa-contains-ab': /ab/,
  'nfa-third-from-end': /1[01][01]$/,
  'enfa-a-b-c-blocks': /^a*b*c*$/,
};

/** All strings over `alphabet` with length 0..maxLen. */
function allStrings(alphabet, maxLen) {
  let layer = [''];
  const out = [''];
  for (let len = 1; len <= maxLen; len += 1) {
    layer = layer.flatMap((s) => alphabet.map((c) => s + c));
    out.push(...layer);
  }
  return out;
}

describe('predefined examples', () => {
  it('includes at least the six required examples', () => {
    expect(examples.length).toBeGreaterThanOrEqual(6);
    const types = new Set(examples.map((e) => e.type));
    expect(types).toEqual(new Set(['DFA', 'NFA', 'ENFA']));
  });

  for (const example of examples) {
    describe(example.name, () => {
      it('is a valid automaton', () => {
        expect(validateAutomaton(example)).toEqual({ valid: true, errors: [] });
      });

      it('has at least two accepted and two rejected test strings', () => {
        expect(example.accepts.length).toBeGreaterThanOrEqual(2);
        expect(example.rejects.length).toBeGreaterThanOrEqual(2);
      });

      it('gives the documented result for its test strings', () => {
        for (const s of example.accepts)
          expect(simulate(example, s).accepted, `accept "${s}"`).toBe(true);
        for (const s of example.rejects)
          expect(simulate(example, s).accepted, `reject "${s}"`).toBe(false);
      });

      it('matches the regex oracle on every string up to length 8', () => {
        const oracle = oracles[example.id];
        expect(oracle, 'missing oracle').toBeDefined();
        for (const s of allStrings(example.alphabet, 8)) {
          expect(simulate(example, s).accepted, `string "${s}"`).toBe(oracle.test(s));
        }
      });

      it('produces a trace with one step per symbol plus the start', () => {
        const input = example.accepts[0];
        const r = simulate(example, input);
        expect(r.steps).toHaveLength(Array.from(input).length + 1);
        r.steps.forEach((step, i) => expect(step.index).toBe(i));
      });
    });
  }
});

describe('completeWithDeadState', () => {
  it('turns an incomplete DFA into a valid one without changing its language', () => {
    const incomplete = makeAutomaton({
      type: 'DFA',
      acceptingStates: ['q1'],
      transitions: [['q0', 'q1', 'a']],
    });
    expect(validateAutomaton(incomplete).valid).toBe(false);

    const complete = completeWithDeadState(incomplete);
    expect(validateAutomaton(complete)).toEqual({ valid: true, errors: [] });
    expect(simulate(complete, 'a').accepted).toBe(true);
    expect(simulate(complete, 'ab').accepted).toBe(false);
    expect(simulate(complete, 'b').accepted).toBe(false);
    // The original object is not modified.
    expect(incomplete.states).toHaveLength(2);
  });

  it('returns the same automaton when nothing is missing', () => {
    const dfa = examples.find((e) => e.id === 'dfa-even-zeros');
    expect(completeWithDeadState(dfa)).toBe(dfa);
  });
});
