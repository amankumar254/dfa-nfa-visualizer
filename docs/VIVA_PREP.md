# Viva preparation

Short answers tied to this implementation.

1. **Finite automaton.** A machine with a finite set of states that reads input one symbol at a time and accepts or
   rejects. It recognizes a regular language.
2. **DFA.** M = (Q, Σ, δ, q0, F), δ: Q × Σ → Q. One next state for every state and symbol.
3. **NFA.** Same tuple, but δ: Q × Σ → 𝒫(Q). The result is a set of next states and may be empty.
4. **DFA vs NFA transition function.** DFA returns one state. NFA returns a set. In code, a DFA lookup must return
   exactly one transition, an NFA lookup returns a list.
5. **Why a set of active states.** An NFA is in several possible states at once. The simulator follows all branches
   instead of guessing, so the configuration after each symbol is a set.
6. **ε-transition.** A move that consumes no input. Stored as `symbol: null`, drawn dashed and labelled ε.
7. **ε-closure.** All states reachable from a set using zero or more ε-transitions. `epsilonClosure.js`.
8. **How acceptance is decided.** DFA: final state ∈ F. NFA and ε-NFA: final set ∩ F ≠ ∅, after the whole input.
9. **More than one accepting path?** Yes. For an NFA that accepts strings containing `aa`, the input `aaa` has two accepting paths. Acceptance needs only one.
10. **Every NFA has an equivalent DFA?** Yes, by subset construction. This app does not implement it.
11. **DFA time.** O(n) with Map lookups.
12. **Worst case active states.** |Q|, since the set can hold every state.
13. **Why a Set.** No duplicates when branches merge, and O(1) membership checks.
14. **Why separate graph and logic.** The engine returns a trace and the graph displays one step of it. The engine
    can be tested without a browser and explained without Cytoscape.
15. **How the trace works.** The engine returns every step up front. `useExecution` stores the trace and a step
    index. The graph, inspector, tape and trace chips all read the same step index.
16. **Theme persistence.** LocalStorage key `automata-lab:theme:v1`. An inline script in `index.html` applies it
    before first paint, and `ThemeProvider` keeps it in sync.
17. **Preventing invalid automata from running.** `simulate` runs `validateAutomaton` and `validateInput` first and
    returns an error result without a trace when either fails. The UI also disables Run.

Complexity to quote: DFA O(n). NFA O(n · (|Q| + |Δ|)) conservative. ε-closure O(|Q| + |Δε|). Subset construction up
to 2^|Q| states.
