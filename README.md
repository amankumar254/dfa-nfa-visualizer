# Automata Lab: DFA/NFA String Processing Visualizer

Interactive Theory of Computation tool. Pick or build a DFA, NFA or ε-NFA, enter a string, and watch every
transition: active states, NFA branching, ε-closure expansion, and the final accept or reject decision with an
explanation.

Built from `docs/PROJECT_PLAN.md`. Stack: React 19, Vite, Tailwind CSS 4, Cytoscape.js, Lucide icons, Vitest.
No backend.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run test       # 138 unit and flow tests
npm run build      # production build in dist/
npm run preview    # serve the production build
```

Routes use a hash (`/#/visualizer`), so the built site works on any static host with no server rewrite rules.

## Features

| Plan priority | Feature | Status |
|---|---|---|
| P0 | DFA, NFA creation and execution, validation, accept/reject, step mode, graph, light/dark theme | Done |
| P1 | ε-NFA with ε-closure, example library, play/pause/next/previous/reset, transition table, builder, trace and explanation | Done |
| P2 | JSON import/export, keyboard shortcuts | Done |
| P2 | NFA to DFA conversion, regex to NFA, batch testing | Not built (listed as advanced in the plan) |

Highlights:

- Engine is pure JavaScript with no React or Cytoscape imports, so it is easy to test and explain.
- Every run produces a complete trace; the graph only displays it.
- Invalid automata and input never run. A DFA with missing transitions is reported, and the builder offers an
  explicit "Complete with a dead state" action instead of guessing.
- Six verified examples (3 DFA, 2 NFA, 1 ε-NFA). Each is checked against an independent regular expression on every
  string up to length 8.
- Light and dark themes, persisted, applied before first paint, and followed by the graph canvas.
- Keyboard accessible, visible focus, accessible names on icon buttons, reduced-motion support, and acceptance is
  never shown by color alone.

## Project structure

```
src/
  algorithms/   Pure automata engine (validate, runDFA, runNFA, runENFA, epsilonClosure, move)
  components/   UI split into common, layout, automaton, visualizer, builder, theme
  pages/        Overview, Visualizer, Builder, Examples, Theory, Help
  hooks/        useExecution, usePlayback, useTheme, useLocalStorage, useMediaQuery
  services/     graphAdapter (model to Cytoscape), automatonStorage, automatonImportExport
  data/         Verified example automata
  utils/        Constants, formatters, ids, layout helpers
  styles/       Design tokens (light and dark), global CSS
tests/          Engine, import/export, graph adapter, component and full-app flow tests
docs/           Plan, algorithms, data model, UI guidelines, test cases, viva prep
```

## Documentation

- `docs/PROJECT_PLAN.md`: the original plan
- `docs/ALGORITHMS.md`: definitions, pseudocode, complexity
- `docs/DATA_MODEL.md`: automaton schema and JSON format
- `docs/UI_GUIDELINES.md`: tokens, colors, component rules
- `docs/TEST_CASES.md`: what is tested and the expected results
- `docs/VIVA_PREP.md`: short answers to the likely viva questions

## Known limits

- The diagram (Cytoscape canvas) has no keyboard navigation. The transition table and execution inspector give the
  same information as text.
- Saved automata live in this browser's LocalStorage only. Use Export JSON to move them.
- Symbols are single characters. Multi-character symbols are rejected by validation.
