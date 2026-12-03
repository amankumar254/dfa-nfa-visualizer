import { describe, it, expect } from 'vitest';
import { runNFA, simulate } from '../../src/algorithms/index.js';
import { makeAutomaton } from './helpers.js';

// Contains "ab": q0 loops, q0 -a-> q1, q1 -b-> q2, q2 loops.
const containsAb = makeAutomaton({
  type: 'NFA',
  states: ['q0', 'q1', 'q2'],
  acceptingStates: ['q2'],
  transitions: [
    ['q0', 'q0', 'a'],
    ['q0', 'q0', 'b'],
    ['q0', 'q1', 'a'],
    ['q1', 'q2', 'b'],
    ['q2', 'q2', 'a'],
    ['q2', 'q2', 'b'],
  ],
});

describe('runNFA', () => {
  it('follows a single possible path', () => {
    const a = makeAutomaton({
      states: ['q0', 'q1', 'q2'],
      acceptingStates: ['q2'],
      transitions: [
        ['q0', 'q1', 'a'],
        ['q1', 'q2', 'b'],
      ],
    });
    const r = runNFA(a, 'ab');
    expect(r.accepted).toBe(true);
    expect(r.steps.map((s) => s.activeStates)).toEqual([['q0'], ['q1'], ['q2']]);
  });

  it('keeps several active states when it branches', () => {
    const r = runNFA(containsAb, 'a');
    expect(r.steps[1].activeStates).toEqual(['q0', 'q1']);
    expect(r.steps[1].traversedTransitionIds.sort()).toEqual(['t1', 't3']);
  });

  it('accepts when one branch accepts and another rejects', () => {
    const r = runNFA(containsAb, 'ab');
    expect(r.finalStates).toEqual(['q0', 'q2']);
    expect(r.accepted).toBe(true);
  });

  it('rejects when every branch ends in a non-accepting state', () => {
    const r = runNFA(containsAb, 'ba');
    expect(r.accepted).toBe(false);
    expect(r.finalStates).toEqual(['q0', 'q1']);
  });

  it('handles a symbol with no transition (empty active set)', () => {
    const a = makeAutomaton({ transitions: [['q0', 'q1', 'a']] });
    const r = runNFA(a, 'bb');
    expect(r.accepted).toBe(false);
    expect(r.steps[1].activeStates).toEqual([]);
    expect(r.steps[2].activeStates).toEqual([]);
    expect(r.steps[1].deadStates).toEqual(['q0']);
    expect(r.summary).toMatch(/died/);
    expect(r.steps).toHaveLength(3);
  });

  it('handles empty input from the initial state', () => {
    expect(runNFA(containsAb, '').accepted).toBe(false);
    const startsAccepting = makeAutomaton({ acceptingStates: ['q0'] });
    expect(runNFA(startsAccepting, '').accepted).toBe(true);
  });

  it('removes duplicate destinations reached by different paths', () => {
    const a = makeAutomaton({
      states: ['q0', 'q1', 'q2'],
      acceptingStates: ['q2'],
      transitions: [
        ['q0', 'q1', 'a'],
        ['q0', 'q2', 'a'],
        ['q1', 'q2', 'a'],
      ],
    });
    const r = runNFA(a, 'aa');
    // After the first a the set is {q1, q2}; both lead to q2, which must appear only once.
    expect(r.steps[2].activeStates).toEqual(['q2']);
    expect(r.steps[2].branches).toHaveLength(1);
  });

  it('accepts overlapping substrings through multiple accepting paths', () => {
    const aa = makeAutomaton({
      states: ['q0', 'q1', 'q2'],
      acceptingStates: ['q2'],
      transitions: [
        ['q0', 'q0', 'a'],
        ['q0', 'q1', 'a'],
        ['q1', 'q2', 'a'],
        ['q2', 'q2', 'a'],
      ],
    });
    expect(runNFA(aa, 'aaa').accepted).toBe(true);
  });

  it('is reachable through simulate and rejects bad input', () => {
    expect(simulate(containsAb, 'bab').status).toBe('accepted');
    expect(simulate(containsAb, 'abc').status).toBe('error');
  });
});
