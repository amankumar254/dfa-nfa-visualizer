import { describe, it, expect } from 'vitest';
import { runDFA, simulate } from '../../src/algorithms/index.js';
import { makeAutomaton } from './helpers.js';

// DFA over {a,b} accepting strings with an even number of a's.
const evenAs = makeAutomaton({
  type: 'DFA',
  states: ['even', 'odd'],
  initialState: 'even',
  acceptingStates: ['even'],
  transitions: [
    ['even', 'odd', 'a'],
    ['even', 'even', 'b'],
    ['odd', 'even', 'a'],
    ['odd', 'odd', 'b'],
  ],
});

describe('runDFA', () => {
  it('accepts a valid string', () => {
    const r = runDFA(evenAs, 'aa');
    expect(r.accepted).toBe(true);
    expect(r.status).toBe('accepted');
    expect(r.finalStates).toEqual(['even']);
  });

  it('rejects a string ending in a non-accepting state', () => {
    const r = runDFA(evenAs, 'ab');
    expect(r.accepted).toBe(false);
    expect(r.status).toBe('rejected');
    expect(r.finalStates).toEqual(['odd']);
  });

  it('handles the empty string using the initial state', () => {
    const r = runDFA(evenAs, '');
    expect(r.accepted).toBe(true);
    expect(r.steps).toHaveLength(1);
    expect(r.summary).toMatch(/empty/);
  });

  it('handles a one-symbol string', () => {
    const r = runDFA(evenAs, 'a');
    expect(r.steps).toHaveLength(2);
    expect(r.accepted).toBe(false);
  });

  it('handles a long string', () => {
    const input = 'ab'.repeat(5000);
    const r = runDFA(evenAs, input);
    expect(r.steps).toHaveLength(input.length + 1);
    expect(r.accepted).toBe(true); // 5000 a's, an even number
  });

  it('records one step per symbol plus the starting step', () => {
    const r = runDFA(evenAs, 'abab');
    expect(r.steps.map((s) => s.index)).toEqual([0, 1, 2, 3, 4]);
    expect(r.steps[0].activeStates).toEqual(['even']);
    expect(r.steps[1]).toMatchObject({
      consumedSymbol: 'a',
      consumedCount: 1,
      activeStates: ['odd'],
      traversedTransitionIds: ['t1'],
    });
  });

  it('stops safely on a missing transition in an incomplete DFA', () => {
    const incomplete = makeAutomaton({
      type: 'DFA',
      states: ['q0', 'q1'],
      acceptingStates: ['q1'],
      transitions: [['q0', 'q1', 'a']],
    });
    const r = runDFA(incomplete, 'ab');
    expect(r.status).toBe('error');
    expect(r.accepted).toBe(false);
    expect(r.errors[0]).toMatchObject({
      code: 'DFA_MISSING_TRANSITION',
      stateId: 'q1',
      symbol: 'b',
    });
  });
});

describe('simulate (validation gate)', () => {
  it('blocks an incomplete DFA before running', () => {
    const incomplete = makeAutomaton({
      type: 'DFA',
      acceptingStates: ['q1'],
      transitions: [['q0', 'q1', 'a']],
    });
    const r = simulate(incomplete, 'a');
    expect(r.status).toBe('error');
    expect(r.errors.some((e) => e.code === 'DFA_MISSING_TRANSITION')).toBe(true);
    expect(r.steps).toEqual([]);
  });

  it('reports an invalid alphabet symbol in the input', () => {
    const r = simulate(evenAs, 'abc');
    expect(r.status).toBe('error');
    expect(r.errors[0]).toMatchObject({ code: 'INPUT_INVALID_SYMBOL', symbol: 'c', index: 2 });
  });

  it('dispatches to the right engine', () => {
    expect(simulate(evenAs, 'aa').status).toBe('accepted');
  });
});
