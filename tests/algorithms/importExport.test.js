import { describe, it, expect } from 'vitest';
import { exportAutomaton, parseAutomatonJson } from '../../src/services/automatonImportExport.js';
import { examples } from '../../src/data/exampleIndex.js';
import { simulate } from '../../src/algorithms/index.js';

describe('import and export', () => {
  it('round trips every example and keeps the behavior', () => {
    for (const example of examples) {
      const parsed = parseAutomatonJson(exportAutomaton(example));
      expect(parsed.ok, example.name).toBe(true);
      const copy = parsed.automaton;
      // State and transition ids are preserved; the automaton id is regenerated.
      expect(copy.states.map((s) => s.id)).toEqual(example.states.map((s) => s.id));
      expect(copy.transitions.map((t) => t.id)).toEqual(example.transitions.map((t) => t.id));
      expect(copy.id).not.toBe(example.id);
      for (const s of example.accepts) expect(simulate(copy, s).accepted).toBe(true);
      for (const s of example.rejects) expect(simulate(copy, s).accepted).toBe(false);
    }
  });

  it('exports a schema version and epsilon as null', () => {
    const json = JSON.parse(exportAutomaton(examples.find((e) => e.type === 'ENFA')));
    expect(json.schemaVersion).toBe(1);
    expect(json.transitions.some((t) => t.symbol === null)).toBe(true);
  });

  it('rejects malformed JSON safely', () => {
    const r = parseAutomatonJson('{ not json');
    expect(r.ok).toBe(false);
    expect(r.errors[0].code).toBe('IMPORT_MALFORMED_JSON');
  });

  it('rejects non-object JSON, missing and newer versions', () => {
    expect(parseAutomatonJson('[1,2]').errors[0].code).toBe('IMPORT_NOT_OBJECT');
    expect(parseAutomatonJson('{"type":"DFA"}').errors[0].code).toBe('IMPORT_NO_VERSION');
    expect(parseAutomatonJson('{"schemaVersion":99}').errors[0].code).toBe('IMPORT_NEWER_VERSION');
  });

  it('rejects a structurally invalid automaton with validation errors', () => {
    const r = parseAutomatonJson(
      JSON.stringify({
        schemaVersion: 1,
        type: 'NFA',
        alphabet: ['a'],
        states: [{ id: 'q0' }],
        initialState: 'zzz',
        acceptingStates: [],
        transitions: [{ id: 't1', from: 'q0', to: 'nowhere', symbol: 'a' }],
      })
    );
    expect(r.ok).toBe(false);
    expect(r.errors.map((e) => e.code)).toEqual(
      expect.arrayContaining(['INVALID_INITIAL_STATE', 'TRANSITION_UNKNOWN_DESTINATION'])
    );
  });

  it('drops unknown fields and fills missing coordinates', () => {
    const r = parseAutomatonJson(
      JSON.stringify({
        schemaVersion: 1,
        type: 'NFA',
        evil: '<script>',
        alphabet: ['a'],
        states: [{ id: 'q0', extra: 1 }, { id: 'q1' }],
        initialState: 'q0',
        acceptingStates: ['q1'],
        transitions: [{ id: 't1', from: 'q0', to: 'q1', symbol: 'a' }],
      })
    );
    expect(r.ok).toBe(true);
    expect(r.automaton.evil).toBeUndefined();
    expect(Number.isFinite(r.automaton.states[0].x)).toBe(true);
  });
});
