import { describe, it, expect } from 'vitest';
import { epsilonClosure, epsilonClosureDetailed, move } from '../../src/algorithms/index.js';
import { makeAutomaton } from './helpers.js';

const eps = (transitions) =>
  makeAutomaton({ type: 'ENFA', states: ['q0', 'q1', 'q2', 'q3'], transitions }).transitions;

describe('epsilonClosure', () => {
  it('contains the starting states even with no epsilon transitions', () => {
    const t = eps([['q0', 'q1', 'a']]);
    expect(epsilonClosure(['q0'], t)).toEqual(new Set(['q0']));
  });

  it('follows one epsilon transition', () => {
    const t = eps([['q0', 'q1', null]]);
    expect(epsilonClosure(['q0'], t)).toEqual(new Set(['q0', 'q1']));
  });

  it('follows a chain of epsilon transitions', () => {
    const t = eps([
      ['q0', 'q1', null],
      ['q1', 'q2', null],
      ['q2', 'q3', null],
    ]);
    expect(epsilonClosure(['q0'], t)).toEqual(new Set(['q0', 'q1', 'q2', 'q3']));
  });

  it('terminates on an epsilon cycle', () => {
    const t = eps([
      ['q0', 'q1', null],
      ['q1', 'q2', null],
      ['q2', 'q0', null],
    ]);
    expect(epsilonClosure(['q0'], t)).toEqual(new Set(['q0', 'q1', 'q2']));
  });

  it('terminates on an epsilon self-loop', () => {
    const t = eps([['q0', 'q0', null]]);
    expect(epsilonClosure(['q0'], t)).toEqual(new Set(['q0']));
  });

  it('does not follow symbol transitions', () => {
    const t = eps([
      ['q0', 'q1', 'a'],
      ['q0', 'q2', null],
    ]);
    expect(epsilonClosure(['q0'], t)).toEqual(new Set(['q0', 'q2']));
  });

  it('works for a set of several start states', () => {
    const t = eps([
      ['q0', 'q1', null],
      ['q2', 'q3', null],
    ]);
    expect(epsilonClosure(['q0', 'q2'], t)).toEqual(new Set(['q0', 'q1', 'q2', 'q3']));
  });

  it('reports added states and the epsilon transitions used', () => {
    const t = eps([
      ['q0', 'q1', null],
      ['q1', 'q2', null],
    ]);
    const detail = epsilonClosureDetailed(['q0'], t);
    expect(detail.added).toEqual(['q1', 'q2']);
    expect(detail.transitionIds).toEqual(['t1', 't2']);
  });
});

describe('move', () => {
  it('returns destinations for a symbol and ignores epsilon transitions', () => {
    const t = eps([
      ['q0', 'q1', 'a'],
      ['q0', 'q2', 'a'],
      ['q0', 'q3', null],
    ]);
    expect(move(['q0'], 'a', t)).toEqual(new Set(['q1', 'q2']));
  });

  it('returns an empty set when nothing matches', () => {
    expect(move(['q0'], 'a', eps([]))).toEqual(new Set());
  });
});
