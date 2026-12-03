import { describe, it, expect } from 'vitest';
import { runENFA, simulate } from '../../src/algorithms/index.js';
import { makeAutomaton } from './helpers.js';

const build = (transitions, extra = {}) =>
  makeAutomaton({
    type: 'ENFA',
    states: ['q0', 'q1', 'q2'],
    alphabet: ['a', 'b'],
    transitions,
    ...extra,
  });

describe('runENFA', () => {
  it('behaves like an NFA when there are no epsilon transitions', () => {
    const a = build([['q0', 'q1', 'a']], { acceptingStates: ['q1'] });
    expect(runENFA(a, 'a').accepted).toBe(true);
    expect(runENFA(a, 'b').accepted).toBe(false);
  });

  it('applies an epsilon transition before the first symbol', () => {
    const a = build(
      [
        ['q0', 'q1', null],
        ['q1', 'q2', 'a'],
      ],
      { acceptingStates: ['q2'] }
    );
    const r = runENFA(a, 'a');
    expect(r.steps[0].activeStates).toEqual(['q0', 'q1']);
    expect(r.steps[0].closureAdded).toEqual(['q1']);
    expect(r.accepted).toBe(true);
  });

  it('applies epsilon closure between consumed symbols', () => {
    const a = build(
      [
        ['q0', 'q1', 'a'],
        ['q1', 'q2', null],
        ['q2', 'q2', 'b'],
      ],
      { acceptingStates: ['q2'] }
    );
    const r = runENFA(a, 'ab');
    expect(r.steps[1].movedStates).toEqual(['q1']);
    expect(r.steps[1].activeStates).toEqual(['q1', 'q2']);
    expect(r.steps[1].closureAdded).toEqual(['q2']);
    expect(r.steps[1].epsilonTransitionIds).toEqual(['t2']);
    expect(r.accepted).toBe(true);
  });

  it('follows a chain of epsilon transitions', () => {
    const a = build(
      [
        ['q0', 'q1', null],
        ['q1', 'q2', null],
      ],
      { acceptingStates: ['q2'] }
    );
    expect(runENFA(a, '').accepted).toBe(true);
  });

  it('accepts empty input when an epsilon path reaches a final state', () => {
    const a = build([['q0', 'q1', null]], { acceptingStates: ['q1'] });
    const r = runENFA(a, '');
    expect(r.accepted).toBe(true);
    expect(r.summary).toMatch(/empty/);
  });

  it('rejects empty input when no epsilon path reaches a final state', () => {
    const a = build([['q0', 'q1', 'a']], { acceptingStates: ['q1'] });
    expect(runENFA(a, '').accepted).toBe(false);
  });

  it('does not loop forever on an epsilon cycle', () => {
    const a = build(
      [
        ['q0', 'q1', null],
        ['q1', 'q0', null],
        ['q1', 'q2', 'a'],
      ],
      { acceptingStates: ['q2'] }
    );
    const r = runENFA(a, 'a');
    expect(r.steps[0].activeStates).toEqual(['q0', 'q1']);
    expect(r.accepted).toBe(true);
  });

  it('empties the active set when no symbol transition matches', () => {
    const a = build([['q0', 'q1', null]], { acceptingStates: ['q1'] });
    const r = runENFA(a, 'a');
    expect(r.steps[1].activeStates).toEqual([]);
    expect(r.accepted).toBe(false);
  });

  it('is blocked by validation when a plain NFA contains epsilon', () => {
    const a = makeAutomaton({ type: 'NFA', transitions: [['q0', 'q1', null]] });
    expect(simulate(a, '').status).toBe('error');
  });
});
