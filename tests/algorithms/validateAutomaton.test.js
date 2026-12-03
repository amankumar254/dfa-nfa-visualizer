import { describe, it, expect } from 'vitest';
import { validateAutomaton } from '../../src/algorithms/index.js';
import { validateInput } from '../../src/algorithms/common/validateInput.js';
import { makeAutomaton } from './helpers.js';

const codes = (result) => result.errors.map((e) => e.code);

const completeDfa = () =>
  makeAutomaton({
    type: 'DFA',
    states: ['q0', 'q1'],
    transitions: [
      ['q0', 'q1', 'a'],
      ['q0', 'q0', 'b'],
      ['q1', 'q1', 'a'],
      ['q1', 'q0', 'b'],
    ],
  });

describe('validateAutomaton', () => {
  it('accepts a valid complete DFA', () => {
    expect(validateAutomaton(completeDfa())).toEqual({ valid: true, errors: [] });
  });

  it('rejects a missing definition', () => {
    expect(validateAutomaton(null).valid).toBe(false);
  });

  it('reports duplicate state ids', () => {
    const a = makeAutomaton({ states: ['q0', 'q0'] });
    expect(codes(validateAutomaton(a))).toContain('DUPLICATE_STATE_ID');
  });

  it('reports an automaton with no states', () => {
    const a = makeAutomaton({ states: [], initialState: '' });
    expect(codes(validateAutomaton(a))).toContain('NO_STATES');
  });

  it('reports an invalid initial state', () => {
    const a = makeAutomaton({ initialState: 'nope' });
    expect(codes(validateAutomaton(a))).toContain('INVALID_INITIAL_STATE');
  });

  it('reports an unknown accepting state', () => {
    const a = makeAutomaton({ acceptingStates: ['ghost'] });
    expect(codes(validateAutomaton(a))).toContain('INVALID_ACCEPTING_STATE');
  });

  it('reports an invalid transition destination and source', () => {
    const a = makeAutomaton({
      transitions: [
        ['q0', 'zz', 'a'],
        ['yy', 'q1', 'a'],
      ],
    });
    const c = codes(validateAutomaton(a));
    expect(c).toContain('TRANSITION_UNKNOWN_DESTINATION');
    expect(c).toContain('TRANSITION_UNKNOWN_SOURCE');
  });

  it('reports a transition symbol outside the alphabet', () => {
    const a = makeAutomaton({ transitions: [['q0', 'q1', 'z']] });
    expect(codes(validateAutomaton(a))).toContain('TRANSITION_UNKNOWN_SYMBOL');
  });

  it('reports multi-character and duplicate alphabet symbols', () => {
    const a = makeAutomaton({ alphabet: ['ab', 'c', 'c'] });
    const c = codes(validateAutomaton(a));
    expect(c).toContain('ALPHABET_INVALID_SYMBOL');
    expect(c).toContain('DUPLICATE_ALPHABET_SYMBOL');
  });

  it('reports an empty alphabet', () => {
    expect(codes(validateAutomaton(makeAutomaton({ alphabet: [] })))).toContain('EMPTY_ALPHABET');
  });

  it('reports a duplicate DFA transition (nondeterminism)', () => {
    const a = completeDfa();
    a.transitions.push({ id: 'tx', from: 'q0', to: 'q0', symbol: 'a' });
    expect(codes(validateAutomaton(a))).toContain('DFA_NONDETERMINISTIC');
  });

  it('reports a missing DFA transition', () => {
    const a = completeDfa();
    a.transitions = a.transitions.filter((t) => !(t.from === 'q1' && t.symbol === 'b'));
    const result = validateAutomaton(a);
    expect(codes(result)).toContain('DFA_MISSING_TRANSITION');
    expect(result.errors.find((e) => e.code === 'DFA_MISSING_TRANSITION')).toMatchObject({
      stateId: 'q1',
      symbol: 'b',
    });
  });

  it('can skip the completeness check while editing', () => {
    const a = completeDfa();
    a.transitions = a.transitions.slice(0, 2);
    expect(validateAutomaton(a, { requireCompleteDfa: false }).valid).toBe(true);
  });

  it('rejects epsilon transitions outside an epsilon-NFA', () => {
    const a = makeAutomaton({ type: 'NFA', transitions: [['q0', 'q1', null]] });
    expect(codes(validateAutomaton(a))).toContain('EPSILON_NOT_ALLOWED');
  });

  it('allows epsilon transitions in an epsilon-NFA', () => {
    const a = makeAutomaton({ type: 'ENFA', transitions: [['q0', 'q1', null]] });
    expect(validateAutomaton(a).valid).toBe(true);
  });

  it('reports duplicate transition ids', () => {
    const a = makeAutomaton({ transitions: [['q0', 'q1', 'a']] });
    a.transitions.push({ id: 't1', from: 'q1', to: 'q0', symbol: 'b' });
    expect(codes(validateAutomaton(a))).toContain('DUPLICATE_TRANSITION_ID');
  });

  it('reports an unknown type', () => {
    expect(codes(validateAutomaton(makeAutomaton({ type: 'PDA' })))).toContain('INVALID_TYPE');
  });
});

describe('validateInput', () => {
  const a = makeAutomaton({ alphabet: ['a', 'b'] });

  it('accepts strings made of alphabet symbols', () => {
    expect(validateInput(a, 'abba').valid).toBe(true);
  });

  it('accepts the empty string', () => {
    expect(validateInput(a, '').valid).toBe(true);
  });

  it('reports every invalid symbol with its position', () => {
    const result = validateInput(a, 'axbz');
    expect(result.valid).toBe(false);
    expect(result.errors.map((e) => [e.index, e.symbol])).toEqual([
      [1, 'x'],
      [3, 'z'],
    ]);
  });
});
