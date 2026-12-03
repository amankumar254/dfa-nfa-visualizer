# DFA/NFA String Processing Visualizer
## Complete Project Plan, Technical Blueprint & UI/UX Specification

**Project type:** Theory of Computation / Automata Theory Simulator  
**Recommended stack:** React.js + JavaScript + Cytoscape.js + Tailwind CSS  
**Backend:** Not required for the initial version  
**Document purpose:** Master development plan and implementation reference  
**Status:** Planning baseline — update this document as decisions and implementation evolve

---

# 1. Executive Summary

The DFA/NFA String Processing Visualizer is an interactive educational web application that helps students understand how finite automata process input strings. Users will be able to explore predefined automata, construct their own automata, enter strings, execute them step by step, and see whether each string is accepted or rejected.

The application should not be only a string acceptance checker. Its main educational value is to make the internal processing of an automaton visible: active states, consumed symbols, transitions, branching paths in an NFA, epsilon-closure expansion, and the final acceptance decision.

## 1.1 Recommended technology decision

Use a **client-side React application written in JavaScript**.

| Layer | Technology | Responsibility |
|---|---|---|
| Application framework | React + Vite | UI, component structure, state management |
| Language | JavaScript (ES modules) | Automata algorithms and UI behavior |
| Styling | Tailwind CSS | Responsive layout and design system |
| Graph visualization | Cytoscape.js | State diagrams, directed edges, highlighting |
| Graph integration | `react-cytoscapejs` or a small custom React wrapper | Connect Cytoscape to React lifecycle |
| Icons | Lucide React | Consistent interface icons |
| Persistence | LocalStorage | Save theme and optional local automata |
| Testing | Vitest + React Testing Library | Unit and component tests |
| End-to-end testing | Playwright (optional) | Test complete user workflows |
| Version control | Git + GitHub | History, collaboration and backup |

**Why no Python backend initially?** DFA/NFA execution is lightweight and can run directly in JavaScript. A backend would add API calls, server setup, CORS and deployment complexity without being necessary for the core educational requirements. Keep the algorithm modules separate so a backend can be added later if a genuine need appears.

## 1.2 Product goals

1. Teach the difference between DFA, NFA and ε-NFA through interaction.
2. Let users create and edit finite automata.
3. Validate automaton definitions before execution.
4. Process strings correctly and transparently.
5. Visualize every step of execution.
6. Explain why a string is accepted or rejected.
7. Provide a polished, accessible, responsive interface.
8. Make the code understandable to future developers and easy to explain in a viva.

## 1.3 Non-goals for the first release

- No user accounts or cloud database.
- No machine learning or AI features.
- No online collaboration.
- No compiler for regular expressions in the first milestone.
- No requirement for NFA-to-DFA conversion in the minimum viable product (MVP); treat it as an advanced extension.
- No Python backend unless the project requirements later demand one.

---

# 2. Scope and Feature Priorities

Use the following priorities to control scope and avoid building advanced features before the core simulator works.

| Priority | Feature | Release |
|---|---|---|
| P0 — Must have | DFA creation and execution | MVP |
| P0 — Must have | NFA creation and execution | MVP |
| P0 — Must have | Input validation and accepted/rejected result | MVP |
| P0 — Must have | Step-by-step execution | MVP |
| P0 — Must have | Graphical state diagram | MVP |
| P0 — Must have | Light/dark theme toggle | MVP |
| P1 — Should have | ε-NFA and epsilon closure | Release 2 |
| P1 — Should have | Predefined example library | MVP |
| P1 — Should have | Play, pause, next, previous and reset | MVP |
| P1 — Should have | Transition table | Release 2 |
| P1 — Should have | Custom state and transition editor | Release 2 |
| P1 — Should have | Execution trace and explanation | MVP |
| P2 — Could have | Save/import/export automata as JSON | Release 2 |
| P2 — Could have | NFA-to-DFA conversion | Advanced |
| P2 — Could have | Regex-to-NFA conversion | Advanced |
| P2 — Could have | Test multiple strings in one batch | Advanced |
| P2 — Could have | Keyboard shortcuts | Polish |
| P3 — Future | User accounts, cloud sync and collaboration | Out of scope |

**Scope rule:** Do not start advanced features until the DFA and NFA engines pass their unit tests and the basic visualizer works.

---

# 3. Users and Main User Journeys

## 3.1 Primary user

A student learning Theory of Computation who needs to understand finite automata, transitions, string processing and acceptance.

## 3.2 Main user journeys

### Journey A — Explore a predefined DFA

1. Open the application.
2. Select **Examples**.
3. Choose a DFA example, such as binary strings ending in `01`.
4. Read its language description and transition table.
5. Enter a test string.
6. Select **Run** or **Step Mode**.
7. Watch the current state and transition highlight.
8. Inspect the execution trace.
9. Read the final accepted/rejected explanation.

### Journey B — Create a custom automaton

1. Open **Automaton Builder**.
2. Choose DFA or NFA.
3. Add states.
4. Define the alphabet.
5. Select the initial state.
6. Mark one or more accepting states.
7. Add transitions.
8. Run validation.
9. Save the automaton locally or export JSON.
10. Test strings in the simulator.

### Journey C — Understand NFA branching

1. Select an NFA example.
2. Enter an input string.
3. Start step-by-step execution.
4. Observe multiple active states after a symbol.
5. See how each active state contributes possible next states.
6. Continue until the input is consumed.
7. Observe that acceptance occurs if at least one reachable final state remains.

### Journey D — Understand epsilon transitions

1. Select an ε-NFA example.
2. Observe the epsilon transitions in the graph.
3. Start execution.
4. See epsilon closure applied without consuming an input symbol.
5. Follow the next input symbol.
6. Inspect the final set of reachable states.

---

# 4. Application Information Architecture

## 4.1 Main navigation

Recommended desktop sidebar:

- **Overview** — project introduction, quick start and recent automata.
- **Visualizer** — execute strings against an automaton.
- **Automaton Builder** — create and edit DFA/NFA definitions.
- **Examples** — predefined learning examples.
- **Theory Guide** — concise definitions and interactive explanations.
- **About / Help** — controls, keyboard shortcuts and project information.

The main header should include:
- Current page title and breadcrumb.
- Light/dark theme toggle.
- Help button.
- Optional compact user-independent app settings menu.

## 4.2 Suggested routes

| Route | Page |
|---|---|
| `/` | Overview / Dashboard |
| `/visualizer` | String processing workspace |
| `/builder` | Automaton builder |
| `/examples` | Example library |
| `/examples/:exampleId` | Selected example |
| `/theory` | Theory guide |
| `/help` | Help and shortcuts |

Use React Router only if the application needs multiple navigable pages. If the first version is very small, a simpler tab-based navigation is acceptable.

---

# 5. UI/UX Design Direction

## 5.1 Overall visual direction

Aim for a **premium educational developer tool**: clean, modern, focused and technically credible. Avoid a generic school-project look, excessive gradients, too many cards, or decorative animations that distract from the automaton.

Design principles:
- Clear hierarchy and generous spacing.
- One strong primary action per workspace.
- Graph visualization receives the most visual space.
- Consistent colors for states, transitions and execution statuses.
- High contrast in both themes.
- Responsive layouts for desktop, tablet and mobile.
- Small purposeful animations, never animation for its own sake.
- Useful empty states, loading states and error messages.
- Keyboard accessibility and visible focus indicators.

## 5.2 Theme system: light/day and dark/night

A visible theme toggle must be available in the top-right header on every main page.

### Theme behavior

- Toggle between **Light** and **Dark** modes.
- Use a sun icon for light mode and moon icon for dark mode.
- On click, update the entire application immediately.
- Persist the user's selection in LocalStorage.
- On first visit, optionally respect `prefers-color-scheme`.
- Avoid a flash of the wrong theme during initial page load.
- Ensure charts, graph canvas, tooltips, menus, borders and dialogs all follow the selected theme.
- Add accessible text labels such as `Switch to dark mode` and `Switch to light mode`; do not rely on icons alone.

### Suggested design tokens

Use semantic tokens rather than hardcoding colors in each component. Values below are starting points; validate contrast during implementation.

| Token | Light theme | Dark theme | Usage |
|---|---|---|---|
| `--app-bg` | `#F6F8FC` | `#0B1020` | Page background |
| `--surface` | `#FFFFFF` | `#121A2B` | Cards and panels |
| `--surface-muted` | `#EEF2F8` | `#1A263A` | Secondary panels |
| `--text-primary` | `#172033` | `#F1F5F9` | Main text |
| `--text-secondary` | `#5B667A` | `#A8B3C7` | Supporting text |
| `--border` | `#DCE3ED` | `#29364B` | Borders and dividers |
| `--primary` | `#4F46E5` | `#818CF8` | Main actions |
| `--success` | `#15803D` | `#4ADE80` | Accepted / valid |
| `--danger` | `#B91C1C` | `#F87171` | Rejected / invalid |
| `--warning` | `#B45309` | `#FBBF24` | Warnings |
| `--info` | `#0369A1` | `#38BDF8` | Information |
| `--focus` | `#2563EB` | `#93C5FD` | Focus ring |

Do not use color as the only way to communicate a state. Pair color with labels, icons, outlines or text.

## 5.3 Color semantics for the automata graph

Keep these meanings consistent across the app:

| Meaning | Suggested visual treatment |
|---|---|
| Normal state | Neutral surface with border |
| Initial state | Small incoming start arrow and `Start` label |
| Accepting state | Double circle and `Final` label |
| Current active state | Primary blue/purple outline and subtle glow |
| Visited state | Muted teal/blue fill or outline |
| Successful path | Green transition highlight |
| Rejected/dead path | Red transition highlight or red status |
| Epsilon transition | Dashed edge with `ε` label |
| Unvisited transition | Neutral gray edge |
| Invalid automaton element | Red outline plus clear error text |

**Important:** The colors indicate visualization status, not a change to the mathematical definition of a state. An accepting state must always be identifiable by its double-circle notation, even when it is currently inactive.

## 5.4 Layout specification: Visualizer workspace

Recommended desktop layout:

```text
┌────────────────────────────────────────────────────────────────────────────┐
│ LOGO  Automata Lab     Overview  Visualizer  Builder  Examples   ☼ / ☾  ?  │
├───────────────┬────────────────────────────────────────────┬───────────────┤
│ WORKSPACE     │ DFA / NFA VISUALIZER                        │ EXECUTION     │
│               │                                            │ DETAILS       │
│ Automaton     │  [DFA] [NFA] [ε-NFA]                       │               │
│ selector      │                                            │ Current state │
│               │          AUTOMATON GRAPH                    │ q1            │
│ Example list  │                                            │               │
│               │     → (q0) ──1──> (q1)                     │ Input         │
│ Alphabet      │             ...                            │ 1 1 0 1       │
│ States        │                                            │               │
│               │                                            │ Progress      │
│               │                                            │ Step 2 / 4    │
├───────────────┴────────────────────────────────────────────┴───────────────┤
│ INPUT STRING: [ 1101 __________________ ] [Run] [Step mode] [Clear]         │
├────────────────────────────────────────────────────────────────────────────┤
│ [Reset] [Previous] [Play / Pause] [Next]      Speed: [1x]                  │
├────────────────────────────────────────────────────────────────────────────┤
│ EXECUTION TRACE:  q0  →  q1  →  q2  →  q...                               │
│ RESULT: Accepted / Rejected + explanation                                  │
└────────────────────────────────────────────────────────────────────────────┘
```

### Workspace panels

**Left panel — Automaton controls**
- Automaton type selector.
- Predefined example dropdown or searchable list.
- Alphabet and state summary.
- Quick link to edit in Builder.

**Center panel — Graph canvas**
- Large, responsive Cytoscape canvas.
- Zoom in/out, fit graph, center graph.
- State and transition labels.
- Active state and edge highlighting.
- Optional minimap only if graph complexity warrants it.

**Right panel — Execution inspector**
- Current input symbol.
- Current step number.
- Current active state set.
- Next possible states.
- Epsilon closure details for ε-NFA.
- Current execution status.

**Bottom panel — Input and playback**
- Input string field.
- Run, step mode and clear controls.
- Reset, previous, play/pause and next controls.
- Playback speed.
- Progress indicator.
- Execution trace and final result.

### Responsive behavior

- Desktop: three-column workspace with a bottom execution bar.
- Tablet: graph first; left and right inspectors become collapsible drawers.
- Mobile: single-column layout; graph remains scrollable/zoomable; controls stack vertically; do not squeeze the graph into an unreadable tiny panel.

## 5.5 Dashboard design

The Overview page should be useful rather than decorative.

Suggested sections:
1. Hero heading: **Understand Automata. One Transition at a Time.**
2. Short project description.
3. Primary CTA: **Open Visualizer**.
4. Secondary CTA: **Build an Automaton**.
5. Quick-start cards for DFA, NFA and ε-NFA.
6. Example automata list.
7. Small “How it works” 3-step explanation.
8. Project feature summary.

## 5.6 Motion and interaction guidelines

- State highlight: quick 150–250 ms transition.
- Edge highlight: animate stroke or use a moving indicator where appropriate.
- Page and panel transitions: subtle 150–200 ms fade/slide.
- Play mode: process steps at a user-selected interval.
- Pause must stop future steps immediately.
- Previous/next must work deterministically.
- Reset must restore the initial execution state.
- Respect `prefers-reduced-motion`.
- Do not animate every graph element simultaneously.

---

# 6. Core Theory and Algorithm Requirements

This section is the mathematical foundation of the application. The implementation must follow these definitions.

## 6.1 Formal definition of a DFA

A DFA is a 5-tuple:

\[
M = (Q, \Sigma, \delta, q_0, F)
\]

Where:
- \(Q\): finite set of states.
- \(\Sigma\): finite input alphabet.
- \(\delta: Q \times \Sigma \rightarrow Q\): transition function.
- \(q_0 \in Q\): initial state.
- \(F \subseteq Q\): set of accepting states.

For a valid DFA, every state must have exactly one defined transition for each symbol in the alphabet. If the application permits incomplete DFA definitions while editing, it must clearly mark them as incomplete. Before execution, either require a complete transition function or explicitly define a documented dead-state completion policy. Do not silently treat missing transitions as arbitrary behavior.

### DFA execution logic

1. Set the current state to the initial state.
2. Read the next input symbol.
3. Find the unique transition for `(currentState, symbol)`.
4. Move to the destination state.
5. Record the step.
6. Repeat until all symbols are consumed.
7. Accept if the final current state belongs to `F`; otherwise reject.

Illustrative pseudocode:

```text
currentState = initialState

for each symbol in input:
    currentState = transition[currentState][symbol]
    record execution step

if currentState is in acceptingStates:
    ACCEPT
else:
    REJECT
```

Expected time complexity for a deterministic transition lookup using a suitable map: **O(n)** for an input of length `n`, assuming constant-average-time map access.

## 6.2 Formal definition of an NFA

An NFA can be represented as:

\[
M = (Q, \Sigma, \delta, q_0, F)
\]

with:

\[
\delta: Q \times \Sigma \rightarrow \mathcal{P}(Q)
\]

The transition function returns a **set of possible next states**, not a single state.

### NFA execution logic

1. Start with the set `{q0}`.
2. Read one input symbol.
3. For every currently active state, collect all destinations for that symbol.
4. Combine destinations into a set; remove duplicates.
5. Record the active-state set.
6. Repeat for every input symbol.
7. Accept if at least one state in the final active-state set belongs to `F`.

Illustrative pseudocode:

```text
currentStates = {initialState}

for each symbol in input:
    nextStates = empty set

    for each state in currentStates:
        add every transition(state, symbol) to nextStates

    currentStates = nextStates
    record execution step

if currentStates intersects acceptingStates:
    ACCEPT
else:
    REJECT
```

A key viva point: an NFA does not randomly select one path. The simulator tracks all reachable possibilities. A string is accepted if **at least one path** ends in an accepting state after consuming the entire input.

## 6.3 ε-NFA execution logic

An ε-NFA allows transitions that consume no input symbol.

Define the epsilon closure of a set of states as all states reachable from those states using zero or more epsilon transitions.

Processing:
1. Begin with `epsilonClosure({q0})`.
2. For each input symbol:
   - Find all destinations reachable on that symbol from the current set.
   - Take epsilon closure of the resulting set.
   - Record both the move result and the closure result.
3. After the full input is consumed, accept if the current set intersects `F`.

Illustrative pseudocode:

```text
currentStates = epsilonClosure({initialState})

for each symbol in input:
    movedStates = move(currentStates, symbol)
    currentStates = epsilonClosure(movedStates)
    record execution step

if currentStates intersects acceptingStates:
    ACCEPT
else:
    REJECT
```

Use a visited set or queue/stack in epsilon-closure traversal to avoid repeatedly visiting states or looping forever when epsilon cycles exist.

## 6.4 Important distinction: NFA and ε-NFA

Do not accidentally implement epsilon transitions as ordinary input symbols. Epsilon transitions consume no character from the input string. In the UI, show them as `ε`, and in the internal data model use a reserved, unambiguous representation such as `null` or a dedicated constant rather than allowing users to confuse it with a literal alphabet character.

## 6.5 Input validation rules

Validate:
- Input string contains only symbols in the declared alphabet.
- The automaton has at least one state.
- Initial state exists.
- Every accepting state exists.
- Every transition source and destination exists.
- Transition symbols belong to the alphabet, except epsilon in ε-NFA.
- DFA has no duplicate or conflicting transition for a state-symbol pair.
- DFA has exactly one outgoing transition for every state-symbol pair before execution, if completeness is required.
- State IDs are unique.
- Empty string is supported and displayed as `ε` or `λ` in the input UI, while internally represented as an empty string.
- Empty NFA destination sets are handled safely.

Show validation errors near the relevant control and in a summary. Never let invalid automata silently execute.

---

# 7. Automaton Data Model

Use one consistent JSON-like data shape for predefined examples, builder state, persistence and execution.

Suggested normalized model:

```javascript
const automaton = {
  id: "binary-ending-01",
  name: "Binary strings ending in 01",
  type: "DFA", // "DFA", "NFA", or "ENFA"
  alphabet: ["0", "1"],
  states: [
    { id: "q0", label: "q0", x: 100, y: 160 },
    { id: "q1", label: "q1", x: 300, y: 80 },
    { id: "q2", label: "q2", x: 300, y: 240 }
  ],
  initialState: "q0",
  acceptingStates: ["q1"],
  transitions: [
    { id: "t1", from: "q0", to: "q1", symbol: "1" },
    { id: "t2", from: "q0", to: "q2", symbol: "0" }
  ],
  description: "Accepts binary strings whose final two symbols are 01."
};
```

This is an illustrative schema, not a complete transition definition for the example. The actual example must have all required transitions before it is marked as a valid DFA.

### Data-model rules

- Use stable IDs for states and transitions.
- Store graph coordinates only as presentation metadata.
- Keep mathematical automaton data independent of Cytoscape element objects.
- Do not use display labels as identifiers.
- Keep transitions in a normalized array.
- Use a dedicated epsilon representation in the model.
- Validate and normalize imported JSON before using it.
- Version exported data (for example, `schemaVersion: 1`) so future changes can be migrated safely.

---

# 8. Application Architecture and Data Flow

## 8.1 High-level architecture

```text
                       USER
                        |
                        v
              +---------------------+
              |     REACT UI        |
              |                     |
              | Dashboard           |
              | Visualizer          |
              | Builder             |
              | Examples            |
              | Theme Toggle        |
              +----------+----------+
                         |
                         v
              +---------------------+
              | APPLICATION STATE   |
              |                     |
              | Selected automaton  |
              | Input string        |
              | Execution steps     |
              | Current step        |
              | Theme preference    |
              +----------+----------+
                         |
             +-----------+-----------+
             |                       |
             v                       v
   +-------------------+   +---------------------+
   | AUTOMATA ENGINE   |   | GRAPH ADAPTER       |
   |                   |   |                     |
   | Validate          |   | Model -> Cytoscape  |
   | DFA execution     |   | Highlight states    |
   | NFA execution     |   | Highlight edges     |
   | Epsilon closure   |   | Fit / zoom / layout |
   +---------+---------+   +---------------------+
             |
             v
   +-------------------+
   | EXECUTION RESULT  |
   |                   |
   | Steps             |
   | Active states     |
   | Consumed symbol   |
   | Accepted/rejected |
   | Explanation       |
   +-------------------+
```

## 8.2 Color-coded development pipeline

Use this flow as the project build order. The colors are labels for workstreams, not UI theme colors.

```mermaid
flowchart TD
    A["1. Requirements & Scope"] --> B["2. UI/UX Design System"]
    B --> C["3. React + Vite Setup"]
    C --> D["4. Automaton Data Model"]
    D --> E["5. DFA Engine"]
    E --> F["6. NFA Engine"]
    F --> G["7. Epsilon-NFA Engine"]
    G --> H["8. Unit Tests & Validation"]
    H --> I["9. Cytoscape Graph Integration"]
    I --> J["10. Step-by-Step Playback"]
    J --> K["11. Builder & Examples"]
    K --> L["12. Theme, Accessibility & Responsive Polish"]
    L --> M["13. End-to-End Testing"]
    M --> N["14. Documentation & Demo"]
    style A fill:#DBEAFE,stroke:#2563EB,color:#172033
    style B fill:#EDE9FE,stroke:#7C3AED,color:#172033
    style C fill:#E0F2FE,stroke:#0284C7,color:#172033
    style D fill:#FEF3C7,stroke:#D97706,color:#172033
    style E fill:#DCFCE7,stroke:#16A34A,color:#172033
    style F fill:#DCFCE7,stroke:#16A34A,color:#172033
    style G fill:#DCFCE7,stroke:#16A34A,color:#172033
    style H fill:#FCE7F3,stroke:#DB2777,color:#172033
    style I fill:#EDE9FE,stroke:#7C3AED,color:#172033
    style J fill:#EDE9FE,stroke:#7C3AED,color:#172033
    style K fill:#FFEDD5,stroke:#EA580C,color:#172033
    style L fill:#E0F2FE,stroke:#0284C7,color:#172033
    style M fill:#FCE7F3,stroke:#DB2777,color:#172033
    style N fill:#DCFCE7,stroke:#16A34A,color:#172033
```

## 8.3 Runtime string-processing flow

```mermaid
flowchart TD
    A["User selects automaton"] --> B["User enters input string"]
    B --> C["Validate automaton definition"]
    C --> D{"Automaton valid?"}
    D -- "No" --> E["Show validation errors"]
    E --> C
    D -- "Yes" --> F["Validate input alphabet"]
    F --> G{"Input valid?"}
    G -- "No" --> H["Show invalid symbol error"]
    G -- "Yes" --> I{"Automaton type"}
    I -- "DFA" --> J["Run DFA engine"]
    I -- "NFA" --> K["Run NFA engine"]
    I -- "ε-NFA" --> L["Apply epsilon closure + move"]
    J --> M["Generate execution trace"]
    K --> M
    L --> M
    M --> N["Render graph and trace"]
    N --> O{"More steps?"}
    O -- "Yes" --> P["Next / Play / Pause controls"]
    P --> N
    O -- "No" --> Q{"Any final state active?"}
    Q -- "Yes" --> R["ACCEPTED"]
    Q -- "No" --> S["REJECTED"]
    style A fill:#DBEAFE,stroke:#2563EB,color:#172033
    style B fill:#DBEAFE,stroke:#2563EB,color:#172033
    style C fill:#FEF3C7,stroke:#D97706,color:#172033
    style D fill:#FEF3C7,stroke:#D97706,color:#172033
    style E fill:#FEE2E2,stroke:#DC2626,color:#172033
    style F fill:#FEF3C7,stroke:#D97706,color:#172033
    style G fill:#FEF3C7,stroke:#D97706,color:#172033
    style J fill:#DCFCE7,stroke:#16A34A,color:#172033
    style K fill:#DCFCE7,stroke:#16A34A,color:#172033
    style L fill:#DCFCE7,stroke:#16A34A,color:#172033
    style M fill:#EDE9FE,stroke:#7C3AED,color:#172033
    style N fill:#EDE9FE,stroke:#7C3AED,color:#172033
    style R fill:#DCFCE7,stroke:#16A34A,color:#172033
    style S fill:#FEE2E2,stroke:#DC2626,color:#172033
```

## 8.4 Execution trace contract

The automata engine should return a complete deterministic trace rather than directly changing the graph. The UI then chooses which trace step to display.

Example conceptual shape:

```javascript
{
  automatonId: "example-id",
  input: "101",
  accepted: true,
  steps: [
    {
      index: 0,
      consumedCount: 0,
      consumedSymbol: null,
      activeStates: ["q0"],
      traversedTransitionIds: [],
      explanation: "Start at the initial state."
    },
    {
      index: 1,
      consumedCount: 1,
      consumedSymbol: "1",
      activeStates: ["q1"],
      traversedTransitionIds: ["t1"],
      explanation: "Read 1 and move from q0 to q1."
    }
  ],
  finalStates: ["q1"],
  summary: "At least one active state is accepting."
}
```

The example above is only a shape illustration; the real trace must be generated from the actual automaton definition. For NFA and ε-NFA, each step should preserve the complete active-state set and enough transition information to explain branching and epsilon closure.

---

# 9. Detailed Folder and File Structure

Recommended project structure:

```text
dfa-nfa-visualizer/
│
├── public/
│   ├── favicon.svg
│   └── logo.svg
│
├── src/
│   ├── app/
│   │   ├── App.jsx
│   │   ├── router.jsx
│   │   └── providers/
│   │       └── ThemeProvider.jsx
│   │
│   ├── assets/
│   │   ├── images/
│   │   └── illustrations/
│   │
│   ├── components/
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── IconButton.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Tooltip.jsx
│   │   │   ├── EmptyState.jsx
│   │   │   └── ConfirmDialog.jsx
│   │   │
│   │   ├── layout/
│   │   │   ├── AppShell.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Topbar.jsx
│   │   │   └── PageHeader.jsx
│   │   │
│   │   ├── automaton/
│   │   │   ├── AutomatonGraph.jsx
│   │   │   ├── GraphToolbar.jsx
│   │   │   ├── StateLegend.jsx
│   │   │   ├── TransitionTable.jsx
│   │   │   └── AutomatonSummary.jsx
│   │   │
│   │   ├── visualizer/
│   │   │   ├── AutomatonSelector.jsx
│   │   │   ├── InputStringForm.jsx
│   │   │   ├── PlaybackControls.jsx
│   │   │   ├── ExecutionInspector.jsx
│   │   │   ├── ExecutionTrace.jsx
│   │   │   ├── ProgressIndicator.jsx
│   │   │   └── ResultBanner.jsx
│   │   │
│   │   ├── builder/
│   │   │   ├── BuilderToolbar.jsx
│   │   │   ├── StatePropertiesPanel.jsx
│   │   │   ├── TransitionEditor.jsx
│   │   │   ├── AlphabetEditor.jsx
│   │   │   ├── InitialStateSelector.jsx
│   │   │   ├── AcceptingStatesEditor.jsx
│   │   │   └── ValidationSummary.jsx
│   │   │
│   │   └── theme/
│   │       └── ThemeToggle.jsx
│   │
│   ├── pages/
│   │   ├── DashboardPage.jsx
│   │   ├── VisualizerPage.jsx
│   │   ├── BuilderPage.jsx
│   │   ├── ExamplesPage.jsx
│   │   ├── TheoryPage.jsx
│   │   └── HelpPage.jsx
│   │
│   ├── algorithms/
│   │   ├── common/
│   │   │   ├── validateAutomaton.js
│   │   │   ├── validateInput.js
│   │   │   ├── buildTransitionIndex.js
│   │   │   └── traceHelpers.js
│   │   ├── dfa/
│   │   │   └── runDFA.js
│   │   ├── nfa/
│   │   │   └── runNFA.js
│   │   ├── enfa/
│   │   │   ├── epsilonClosure.js
│   │   │   ├── move.js
│   │   │   └── runENFA.js
│   │   └── index.js
│   │
│   ├── data/
│   │   ├── examples/
│   │   │   ├── dfaExamples.js
│   │   │   ├── nfaExamples.js
│   │   │   └── enfaExamples.js
│   │   └── exampleIndex.js
│   │
│   ├── hooks/
│   │   ├── useTheme.js
│   │   ├── useExecution.js
│   │   ├── usePlayback.js
│   │   └── useLocalStorage.js
│   │
│   ├── services/
│   │   ├── automatonStorage.js
│   │   ├── automatonImportExport.js
│   │   └── graphAdapter.js
│   │
│   ├── utils/
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   ├── ids.js
│   │   └── errorMessages.js
│   │
│   ├── styles/
│   │   ├── index.css
│   │   ├── tokens.css
│   │   └── graph.css
│   │
│   └── main.jsx
│
├── tests/
│   ├── algorithms/
│   │   ├── validateAutomaton.test.js
│   │   ├── runDFA.test.js
│   │   ├── runNFA.test.js
│   │   ├── epsilonClosure.test.js
│   │   └── runENFA.test.js
│   ├── components/
│   │   ├── ThemeToggle.test.jsx
│   │   └── PlaybackControls.test.jsx
│   └── e2e/
│       └── visualizer-flow.spec.js
│
├── docs/
│   ├── PROJECT_PLAN.md
│   ├── ALGORITHMS.md
│   ├── DATA_MODEL.md
│   ├── UI_GUIDELINES.md
│   └── TEST_CASES.md
│
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── README.md
```

## 9.1 Responsibilities of important files

| File | Responsibility |
|---|---|
| `App.jsx` | Main application composition |
| `router.jsx` | Page routing |
| `ThemeProvider.jsx` | Theme state, persistence and document theme class |
| `ThemeToggle.jsx` | Visible day/night toggle control |
| `AutomatonGraph.jsx` | Render graph and synchronize visual highlights |
| `runDFA.js` | Pure DFA execution algorithm |
| `runNFA.js` | Pure NFA execution algorithm |
| `epsilonClosure.js` | Find all states reachable through epsilon transitions |
| `runENFA.js` | Execute ε-NFA input processing |
| `validateAutomaton.js` | Validate structure and transition rules |
| `validateInput.js` | Check string symbols against the alphabet |
| `graphAdapter.js` | Convert domain automaton data into Cytoscape elements |
| `useExecution.js` | Manage selected automaton, input and execution trace |
| `usePlayback.js` | Manage play/pause/step/reset behavior |
| `automatonStorage.js` | Save and load user automata from LocalStorage |
| `automatonImportExport.js` | Import/export versioned JSON definitions |
| `exampleIndex.js` | Expose all predefined examples to the UI |

**Keep the algorithms independent of React and Cytoscape.** The algorithms should accept plain JavaScript data and return plain JavaScript results. This makes them easier to test, understand and explain.

---

# 10. Module-by-Module Implementation Plan

## Module 1 — Project setup

Tasks:
1. Create a Vite React JavaScript project.
2. Install and configure Tailwind CSS using the current official Vite integration.
3. Install Cytoscape.js and the React integration if needed.
4. Install Lucide React.
5. Configure ESLint and Prettier.
6. Create the folder structure.
7. Add a simple application shell and verify local development works.

Expected outcome: a clean React application with a header, sidebar, content area and theme-ready design tokens.

## Module 2 — Theme and design system

Tasks:
1. Define semantic CSS variables for both themes.
2. Create a ThemeProvider.
3. Read saved preference from LocalStorage.
4. If no preference exists, optionally use the operating system preference.
5. Add a visible sun/moon toggle in the topbar.
6. Apply the theme to the entire application.
7. Verify graph canvas, menus, tooltips and modals also update.
8. Check contrast and keyboard focus.

Acceptance criteria:
- Theme changes immediately.
- Theme survives page refresh.
- Toggle is keyboard accessible.
- Both themes are readable.
- No component remains stuck in the wrong theme.

## Module 3 — Automaton data model and validation

Tasks:
1. Finalize the automaton schema.
2. Define allowed automaton types.
3. Define the epsilon symbol representation.
4. Implement unique state/transition ID checks.
5. Validate initial and accepting states.
6. Validate transition endpoints and symbols.
7. Validate DFA determinism and completeness.
8. Validate user input symbols.
9. Return structured validation errors.

Suggested error format:

```javascript
{
  valid: false,
  errors: [
    {
      code: "DFA_MISSING_TRANSITION",
      message: "State q1 has no transition for symbol 0.",
      field: "transitions",
      stateId: "q1",
      symbol: "0"
    }
  ]
}
```

Expected outcome: invalid automata are blocked before execution and the user receives actionable feedback.

## Module 4 — DFA engine

Tasks:
1. Build a transition lookup/index for efficient access.
2. Start at the initial state.
3. Process symbols from left to right.
4. Record the current state and consumed symbol.
5. Record the traversed transition ID.
6. Determine final acceptance.
7. Return an execution trace and summary.
8. Handle empty input.
9. Handle invalid or missing transitions safely.

Tests:
- Accepted string.
- Rejected string.
- Empty string.
- One-symbol string.
- Long string.
- Invalid alphabet symbol.
- Missing transition in an incomplete DFA.

Expected outcome: a pure, independently tested DFA engine.

## Module 5 — NFA engine

Tasks:
1. Represent active states as a Set.
2. Initialize the set with the initial state.
3. For each symbol, gather destinations from every active state.
4. Deduplicate destination states.
5. Record active states and all traversed transitions.
6. Continue until the input is consumed.
7. Check intersection with accepting states.
8. Handle an empty active-state set.

Tests:
- One possible path.
- Multiple branches.
- One accepting and one rejecting branch.
- All branches reject.
- No transition for a symbol.
- Empty input.
- Duplicate destinations from different paths.

Expected outcome: a correct NFA engine that tracks all possible active states.

## Module 6 — ε-NFA engine

Tasks:
1. Implement epsilon closure with a stack or queue and visited set.
2. Implement `move(states, symbol)`.
3. Initialize execution using epsilon closure of the initial state.
4. For each symbol, apply move and then epsilon closure.
5. Record closure expansion for educational explanation.
6. Check final acceptance after all input symbols are consumed.
7. Guard against epsilon cycles.

Tests:
- No epsilon transitions.
- One epsilon transition.
- Chain of epsilon transitions.
- Epsilon cycle.
- Epsilon transition before first symbol.
- Epsilon transition between consumed symbols.
- Empty input with epsilon path to a final state.

Expected outcome: a correct ε-NFA engine with visible epsilon-closure explanations.

## Module 7 — Predefined examples

Start with a small, carefully verified example library.

Recommended examples:
1. DFA: binary strings ending in `01`.
2. DFA: binary strings containing `101`.
3. DFA: strings with an even number of `0`s.
4. NFA: strings over `{a,b}` containing substring `ab`.
5. NFA: an example with multiple possible paths.
6. ε-NFA: a small example demonstrating epsilon closure.

For every example provide:
- Name.
- Automaton type.
- Alphabet.
- Language description.
- States and transitions.
- Initial and accepting states.
- At least two accepted test strings.
- At least two rejected test strings.
- A short explanation.

**Verification rule:** Manually verify every example against the formal transition definition and automated tests. Do not ship an example with missing or incorrect transitions.

## Module 8 — Cytoscape graph visualization

Tasks:
1. Convert states into graph nodes.
2. Convert transitions into directed edges.
3. Render the initial-state arrow.
4. Render accepting states with double-circle styling.
5. Display transition labels.
6. Add self-loop support.
7. Support parallel edges where the model permits them.
8. Add zoom, pan and fit-to-screen controls.
9. Synchronize selected execution step with graph highlights.
10. Ensure graph colors work in both themes.

Important architecture:
- `graphAdapter.js` converts automaton data into Cytoscape elements.
- `AutomatonGraph.jsx` owns the Cytoscape instance lifecycle.
- Execution algorithms do not import Cytoscape.
- React passes the selected step/highlight data to the graph component.

## Module 9 — Execution controls and playback

Controls:
- **Run:** calculate the full trace and show the final result.
- **Step mode:** calculate the trace but begin at the initial step.
- **Next:** advance one trace step.
- **Previous:** move back one trace step.
- **Play:** automatically advance through steps.
- **Pause:** stop playback.
- **Reset:** return to the initial step.
- **Speed:** choose a sensible range such as 0.5x, 1x, 1.5x and 2x.
- **Clear:** clear the current input and execution result.

Implementation requirements:
- Use one source of truth for the trace and current step index.
- Do not let multiple timers run simultaneously.
- Clean up playback timers when the component unmounts.
- Disable Previous at the first step and Next at the last step.
- Pause playback when the user manually changes step.
- Reset should cancel active playback.
- A new input or automaton should invalidate the old trace.
- Respect reduced-motion preferences.

## Module 10 — Automaton builder

Recommended builder workflow:
1. Choose DFA, NFA or ε-NFA.
2. Define alphabet.
3. Add states.
4. Set initial state.
5. Mark accepting states.
6. Add transitions.
7. Arrange graph nodes.
8. Validate.
9. Save.
10. Test in the Visualizer.

Builder interactions:
- Add state.
- Rename state.
- Delete state.
- Mark/unmark accepting state.
- Set/unset initial state.
- Add transition.
- Edit transition.
- Delete transition.
- Add epsilon transition only for ε-NFA.
- Undo/redo can be considered an advanced feature.

For the first builder version, a structured form-based editor is easier to implement and explain than a fully drag-and-drop graph editor. Add graph-click editing only after the form workflow is stable.

## Module 11 — Storage and import/export

LocalStorage:
- Save theme preference.
- Optionally save user-created automata.
- Use versioned keys.
- Handle malformed or outdated stored data safely.
- Do not store execution history unless there is a clear user benefit.

JSON import/export:
- Export a versioned automaton object.
- Validate imported data before loading.
- Show a clear error if the JSON is malformed.
- Never trust imported data without validation.
- Preserve state IDs and transition IDs.

## Module 12 — Final UI polish

Tasks:
- Responsive desktop/tablet/mobile layouts.
- Consistent spacing and typography.
- Loading, empty, success, warning and error states.
- Tooltips for technical controls.
- Accessible labels and focus rings.
- Keyboard navigation.
- Reduced-motion support.
- Theme persistence.
- Clear graph legend.
- Helpful onboarding for first-time users.
- No horizontal overflow at common screen widths.
- No unreadable graph labels in dark mode.

---

# 11. Code Commenting and Documentation Standards

**This is a mandatory project requirement.** Every important module must be understandable to a future developer who did not write it. Comments should explain intent, mathematical meaning, non-obvious decisions and edge cases—not repeat every line of code.

## 11.1 Commenting rules

1. Add a file-level comment describing the file's responsibility.
2. Add JSDoc comments to exported functions.
3. Explain algorithm steps that map directly to automata theory.
4. Explain why a Set, Map, queue or stack is used when it is not obvious.
5. Document input and return shapes.
6. Explain edge cases such as empty input, missing transitions and epsilon cycles.
7. Keep comments updated when logic changes.
8. Avoid comments that simply translate code into English.
9. Use meaningful variable and function names.
10. Keep algorithm code separate from UI code.

## 11.2 Example of a well-documented algorithm

```javascript
/**
 * Executes a DFA on the provided input string.
 *
 * Automata theory:
 * A DFA has exactly one next state for each valid
 * (current state, input symbol) pair.
 *
 * @param {Object} automaton - Validated DFA definition.
 * @param {string} input - Input string to process.
 * @returns {Object} Acceptance result and step-by-step trace.
 */
export function runDFA(automaton, input) {
  // Begin processing at the automaton's initial state.
  let currentState = automaton.initialState;

  // Store each step so the visualizer can replay execution.
  const steps = [];

  // Process one input symbol at a time, from left to right.
  for (let index = 0; index < input.length; index++) {
    const symbol = input[index];

    // A DFA transition lookup must return one destination state.
    const transition = findTransition(
      automaton,
      currentState,
      symbol
    );

    // The caller should validate the DFA before execution.
    // Keep this guard so malformed data never crashes the UI.
    if (!transition) {
      return {
        accepted: false,
        error: `No transition from ${currentState} on ${symbol}`,
        steps
      };
    }

    currentState = transition.to;

    // Save the exact transition so Cytoscape can highlight its edge.
    steps.push({
      index: index + 1,
      consumedSymbol: symbol,
      activeStates: [currentState],
      traversedTransitionIds: [transition.id]
    });
  }

  // A DFA accepts only when its final state is accepting.
  const accepted = automaton.acceptingStates.includes(currentState);

  return {
    accepted,
    finalStates: [currentState],
    steps
  };
}
```

This is a teaching example. Align the final implementation with the agreed schema and structured error format.

## 11.3 Suggested JSDoc format

```javascript
/**
 * Finds every state reachable from the supplied states
 * using zero or more epsilon transitions.
 *
 * @param {Set<string>} states - Starting states.
 * @param {Array<Object>} transitions - Automaton transitions.
 * @returns {Set<string>} Epsilon closure of the starting states.
 */
```

## 11.4 Documentation files

Maintain these documents:
- `README.md` — setup, run commands, features and screenshots.
- `docs/PROJECT_PLAN.md` — this complete project plan.
- `docs/ALGORITHMS.md` — DFA/NFA/ε-NFA theory and pseudocode.
- `docs/DATA_MODEL.md` — automaton schema and examples.
- `docs/UI_GUIDELINES.md` — theme tokens, colors and component rules.
- `docs/TEST_CASES.md` — test scenarios and expected results.

---

# 12. Testing Strategy

Testing is not optional for an automata simulator. A visually attractive application that gives incorrect acceptance results is not successful.

## 12.1 Unit tests

| Area | Test |
|---|---|
| DFA | Valid accepted string |
| DFA | Valid rejected string |
| DFA | Empty string |
| DFA | Invalid alphabet symbol |
| DFA | Missing transition |
| NFA | Multiple active states |
| NFA | One accepting branch |
| NFA | All branches reject |
| NFA | Empty active-state set |
| ε-NFA | Epsilon chain |
| ε-NFA | Epsilon cycle |
| ε-NFA | Empty input reaches final state |
| Validation | Duplicate state IDs |
| Validation | Invalid initial state |
| Validation | Invalid transition destination |
| Validation | Duplicate DFA transition |
| Validation | Missing DFA transition |

## 12.2 UI tests

- Theme toggle changes all major surfaces.
- Theme preference survives refresh.
- Run button starts execution.
- Next and Previous move through the trace.
- Play and Pause work correctly.
- Reset returns to the initial state.
- Invalid input displays a useful message.
- Result banner displays the correct status.
- Graph highlights match the selected trace step.
- Builder validation prevents invalid execution.

## 12.3 End-to-end scenarios

1. Open an example DFA and accept a known valid string.
2. Open the same DFA and reject a known invalid string.
3. Run an NFA with branching and inspect active states.
4. Run an ε-NFA and inspect closure expansion.
5. Switch to dark mode, refresh, and confirm dark mode remains.
6. Build a custom automaton, validate it and execute a string.
7. Import malformed JSON and confirm a safe error is displayed.

## 12.4 Definition of done

A feature is complete only when:
- Its intended behavior works.
- Edge cases are considered.
- Relevant tests pass.
- Errors are handled clearly.
- Both themes are checked.
- Responsive behavior is checked where relevant.
- Code comments and documentation are updated.

---

# 13. Development Milestones and Suggested Schedule

A practical schedule for a student project is approximately 3–4 weeks, depending on available daily time and the depth of the builder.

| Milestone | Work | Estimated time | Deliverable |
|---|---|---:|---|
| M1 | Requirements, sketches and data model | 1–2 days | Approved specification |
| M2 | React setup, layout and theme | 2 days | UI shell with day/night toggle |
| M3 | Validation and DFA engine | 2–3 days | Tested DFA logic |
| M4 | NFA and ε-NFA engines | 3–4 days | Tested nondeterministic logic |
| M5 | Graph visualization | 2–3 days | Interactive state diagram |
| M6 | Trace playback and inspector | 2–3 days | Step-by-step simulator |
| M7 | Examples and builder | 3–5 days | Custom automata workflow |
| M8 | Testing, polish and documentation | 2–3 days | Release candidate |
| M9 | Final demo and viva preparation | 1 day | Demonstration-ready project |

The schedule is an estimate, not a fixed commitment. Prioritize correctness of the algorithms over finishing every optional feature.

---

# 14. Git and Development Workflow

## 14.1 Suggested Git branches

- `main` — stable, demo-ready code.
- `develop` — integrated development branch.
- `feature/theme-system`
- `feature/dfa-engine`
- `feature/nfa-engine`
- `feature/enfa-engine`
- `feature/graph-visualizer`
- `feature/execution-controls`
- `feature/automaton-builder`

For a solo project, simple feature branches are optional, but commits should still be small and meaningful.

## 14.2 Commit message examples

```text
feat: add DFA execution engine
feat: implement epsilon closure
feat: add light and dark theme toggle
feat: render automaton graph with Cytoscape
fix: prevent duplicate active states in NFA
test: add DFA empty-string cases
docs: explain NFA execution algorithm
style: improve visualizer responsive layout
```

## 14.3 Development loop

```text
Choose one task
     |
     v
Understand requirement
     |
     v
Implement small change
     |
     v
Add/update comments
     |
     v
Run relevant tests
     |
     v
Check UI in light and dark mode
     |
     v
Commit working change
     |
     v
Update documentation
```

---

# 15. Setup Commands

The exact package installation commands can be adjusted to the current official documentation for the selected Tailwind and Cytoscape integrations.

Initial Vite project:

```bash
npm create vite@latest dfa-nfa-visualizer -- --template react
cd dfa-nfa-visualizer
npm install
```

Core UI and graph dependencies:

```bash
npm install cytoscape react-cytoscapejs lucide-react react-router-dom
```

Testing and code quality:

```bash
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom prettier
```

Tailwind CSS should be installed using the current official Vite setup instructions. Configure the CSS entry point and theme tokens after installation.

Run locally:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Run tests (after adding the corresponding package scripts):

```bash
npm run test
```

---

# 16. Suggested Example Automata and Demonstration Data

The first demonstration should include examples that teach different concepts rather than several examples that all behave similarly.

| Example | Type | Language / purpose | What it demonstrates |
|---|---|---|---|
| Binary strings ending in `01` | DFA | Suffix recognition | Deterministic transitions |
| Binary strings containing `101` | DFA | Substring recognition | State as remembered prefix |
| Even number of `0`s | DFA | Parity | State meaning and cycles |
| Strings containing `ab` | NFA | Substring recognition | Nondeterministic branching |
| Multiple accepting paths | NFA | Reachability | Acceptance if any path succeeds |
| Epsilon-connected states | ε-NFA | Epsilon transitions | Epsilon closure |

For every example, include a verified transition table and test strings. The visual graph and transition table must describe the same automaton.

---

# 17. Accessibility, Reliability and Quality Requirements

- Use semantic buttons, labels and headings.
- All interactive controls must work with a keyboard.
- Maintain visible focus indicators.
- Provide accessible names for icon-only buttons.
- Do not communicate acceptance/rejection only through green/red color.
- Use sufficient contrast in both themes.
- Respect reduced-motion preferences.
- Validate all user-created and imported automata.
- Handle malformed LocalStorage data without crashing.
- Avoid stale execution results after automaton or input changes.
- Keep graph rendering and algorithm computation separated.
- Avoid global mutable state.
- Avoid giant components; split UI into focused components.
- Keep dependencies limited to those that provide real value.

---

# 18. Final Application Acceptance Checklist

## Core functionality
- [ ] User can select DFA, NFA and ε-NFA.
- [ ] User can load predefined examples.
- [ ] User can enter a string.
- [ ] Input is checked against the alphabet.
- [ ] DFA processing is correct.
- [ ] NFA processing is correct.
- [ ] Epsilon closure is correct.
- [ ] Accepted/rejected result is correct.
- [ ] Empty string is handled correctly.

## Visualization
- [ ] Initial state is clearly marked.
- [ ] Accepting states use double-circle notation.
- [ ] Transition arrows and labels are readable.
- [ ] Current active state(s) are highlighted.
- [ ] Traversed edge(s) are highlighted.
- [ ] NFA branches are visible.
- [ ] Epsilon transitions are visually distinct.
- [ ] Graph zoom, pan and fit controls work.

## Execution controls
- [ ] Run works.
- [ ] Step mode works.
- [ ] Next works.
- [ ] Previous works.
- [ ] Play works.
- [ ] Pause works.
- [ ] Reset works.
- [ ] Speed control works.
- [ ] Progress and trace stay synchronized.

## UI/UX
- [ ] Light/day mode works.
- [ ] Dark/night mode works.
- [ ] Theme preference persists.
- [ ] Responsive layout works.
- [ ] Empty, error and success states exist.
- [ ] Keyboard navigation works.
- [ ] Color semantics remain consistent.

## Engineering quality
- [ ] Algorithms are independent from React.
- [ ] Functions have clear names and JSDoc where appropriate.
- [ ] Complex logic has explanatory comments.
- [ ] Unit tests cover edge cases.
- [ ] README has setup instructions.
- [ ] Project plan and algorithm documentation are updated.
- [ ] No known critical console errors.
- [ ] Production build succeeds.

---

# 19. Viva Preparation

Be prepared to explain the implementation, not just demonstrate the interface.

Likely questions:
1. What is a finite automaton?
2. Define DFA formally.
3. Define NFA formally.
4. What is the difference between DFA and NFA transition functions?
5. Why does an NFA maintain a set of active states?
6. What is an epsilon transition?
7. What is epsilon closure?
8. How does the simulator decide acceptance?
9. Can an NFA have more than one accepting path?
10. Can every NFA be converted to an equivalent DFA?
11. What is the time complexity of DFA processing?
12. What is the worst-case number of active states in an NFA?
13. Why is a Set useful for NFA execution?
14. Why are graph visualization and automata logic separated?
15. How does the step-by-step execution trace work?
16. How does the theme preference persist after refresh?
17. How does the application prevent invalid automata from running?

Important complexity points:
- DFA processing: O(n) expected with constant-average-time transition lookup.
- NFA simulation with sets: O(n × (|Q| + |Δ|)) is a conservative bound for a straightforward implementation; with indexed transitions, actual work depends on reachable transitions per symbol.
- Epsilon closure: O(|Q| + |Δε|) for a traversal over the epsilon-transition subgraph.
- NFA-to-DFA subset construction can produce up to 2^|Q| DFA states.

Be precise about the implementation's actual data structures and complexity rather than memorizing a bound that does not match the code.

---

# 20. Recommended Build Order — Do Not Skip This

The safest implementation sequence is:

1. Create the React/Vite project.
2. Build the layout shell and theme toggle.
3. Finalize the automaton data model.
4. Implement and test validation.
5. Implement and test DFA.
6. Implement and test NFA.
7. Implement and test ε-NFA.
8. Create verified predefined examples.
9. Render automata using Cytoscape.
10. Connect the execution trace to graph highlighting.
11. Add playback controls and the execution inspector.
12. Build the custom automaton editor.
13. Add import/export and local persistence.
14. Polish responsiveness, accessibility and empty/error states.
15. Complete testing, documentation and viva preparation.

## Final recommendation

Build a **correct, well-documented automata engine first**, then connect it to a high-quality React interface. The graph animation should visualize the result of the algorithm; it should not contain the algorithm itself.

The project's strongest qualities should be:
- Mathematical correctness.
- Clear step-by-step explanation.
- Excellent visual feedback.
- Consistent light and dark themes.
- Clean, modular, well-commented code.
- A professional and reliable user experience.

This document should remain the project's single source of truth. When a requirement changes, update this plan, the relevant implementation and the tests together.
