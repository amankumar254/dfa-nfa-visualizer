# Test cases

Run everything with `npm run test`. 138 tests in 11 files.

## Engine (tests/algorithms)

| Area | Cases |
|---|---|
| validateAutomaton | valid DFA, missing definition, duplicate state ids, no states, bad initial state, unknown accepting state, bad transition source or destination, symbol outside alphabet, multi-character and duplicate alphabet symbols, empty alphabet, duplicate DFA transition, missing DFA transition, completeness check skipped while editing, ε outside ε-NFA, ε allowed in ε-NFA, duplicate transition ids, unknown type |
| validateInput | valid string, empty string, every invalid symbol with position |
| DFA | accepted, rejected, empty string, one symbol, 10,000 symbols, step shape, missing transition stops safely, validation gate blocks incomplete DFA, invalid input symbol |
| NFA | single path, branching, one accepting and one rejecting branch, all branches reject, no transition (empty active set), empty input, duplicate destinations, overlapping matches |
| ε-closure and move | no ε, one ε, chain, cycle, self-loop, symbol transitions ignored, several start states, added states and ids reported, move with and without matches |
| ε-NFA | no ε, ε before first symbol, ε between symbols, chain, empty input reaching a final state, empty input not reaching one, ε-cycle terminates, empty active set, ε blocked in plain NFA |
| Examples | all six valid, at least two accepted and two rejected strings, results match, matches a regex oracle on every string up to length 8, trace length is input length + 1 |
| Dead-state completion | incomplete DFA becomes valid, language unchanged, original not mutated, no-op when complete |
| Import/export | round trip of every example, schemaVersion and null epsilon, malformed JSON, non-object, missing and newer version, invalid structure, unknown fields dropped |
| Graph adapter | nodes, Start marker, accepting flag, merged parallel edges, dashed ε edges, transition-to-edge map, highlight sets at each step, outcome only on last step, Cytoscape builds every example with no style warnings |

## UI (tests/components)

| Area | Cases |
|---|---|
| Theme | default light, toggle to dark and persist, restore saved dark, ignore corrupt value |
| Execution hook | Run, Step mode, Next and Previous bounds, Play to the end, Pause immediately, manual step pauses, Reset cancels playback, input edit invalidates trace, invalid symbol, speed |
| Playback controls | Previous disabled at start, Next disabled at end, Play and Pause call handlers |
| Full app flows | accept, reject, invalid symbol, step through and reset, empty string, Clear, stale result dropped, NFA active set, ε-closure details, theme survives reload, builder complete-and-run, builder validation errors, save to LocalStorage, corrupt LocalStorage, all pages and not-found |

Cytoscape is stubbed in the full-app tests because jsdom has no canvas. The real library is exercised headlessly in
the graph adapter tests.

## Manual checklist before a demo

1. `npm run dev`, open the Visualizer, run `101` on the first DFA. The double-circle state q2 should glow green.
2. Switch to NFA, step through `ab`. Two states should be active after the first `a`.
3. Switch to ε-NFA, step `ab`. The dashed ε edges should highlight at step 0.
4. Toggle dark mode, refresh, confirm it stays dark and the graph is readable.
5. Resize to phone width. The graph stays first and no horizontal scrollbar appears.
6. Builder: complete a DFA, save, export, import the file again.
