# Data model

One shape is used for examples, the builder, storage, import/export and execution.

```js
{
  id: 'dfa-ending-01',                  // unique automaton id
  name: 'Binary strings ending in 01',
  type: 'DFA',                          // 'DFA' | 'NFA' | 'ENFA'
  alphabet: ['0', '1'],                 // single characters
  states: [{ id: 'q0', label: 'q0', x: 90, y: 210 }],
  initialState: 'q0',
  acceptingStates: ['q2'],
  transitions: [{ id: 't1', from: 'q0', to: 'q1', symbol: '0' }],
  description: '...'
}
```

## Rules

- State and transition ids are stable and unique. Labels are for display only.
- Renaming a state in the builder changes its id and updates every reference (initial, accepting, transitions).
- `x` and `y` are presentation metadata. The algorithms never read them.
- Epsilon is `symbol: null`. A real symbol is always a one-character string.
- Examples add `language`, `explanation`, `concept`, `accepts` and `rejects` (test strings).
- Graph elements are built from this model by `graphAdapter.js`. The model never contains Cytoscape objects.

## Exported JSON

```json
{
  "schemaVersion": 1,
  "id": "...", "name": "...", "type": "ENFA", "description": "",
  "alphabet": ["a"],
  "states": [{ "id": "q0", "label": "q0", "x": 90, "y": 180 }],
  "initialState": "q0",
  "acceptingStates": ["q0"],
  "transitions": [{ "id": "t1", "from": "q0", "to": "q0", "symbol": null }]
}
```

## Import safety

`parseAutomatonJson` rejects invalid JSON, non-objects, a missing `schemaVersion`, and newer versions. It then keeps
only known fields, limits sizes (60 states, 600 transitions, 40 alphabet symbols, 200 characters per text field),
fills missing coordinates, assigns a fresh automaton id, and runs `validateAutomaton`. State and transition ids are
preserved. The importer accepts `ε`, `λ`, `epsilon`, `eps` and an empty string as aliases for epsilon.

## Storage keys

| Key | Content |
|---|---|
| `automata-lab:theme:v1` | `"light"` or `"dark"` |
| `automata-lab:automata:v1` | `{ schemaVersion, automata: [...] }`, re-validated on every load |
