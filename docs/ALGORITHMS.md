# Algorithms

All algorithms live in `src/algorithms/` and use plain data only.

## DFA

M = (Q, Σ, δ, q0, F) with δ: Q × Σ → Q.

```
current = q0
for each symbol in input:
    current = δ(current, symbol)
    record step
accept if current ∈ F
```

- Needs a complete, deterministic transition function. `validateAutomaton` enforces this before running.
- Time O(n). Transitions are indexed in a `Map` keyed by state, then symbol (`buildTransitionIndex`).
- Empty input: no loop iterations, so the answer is whether q0 ∈ F.
- If a transition is missing anyway, `runDFA` stops with `status: "error"` instead of guessing.

## NFA

δ: Q × Σ → 𝒫(Q). The machine state is a set of states.

```
active = { q0 }
for each symbol in input:
    next = ∅
    for each state in active:
        next = next ∪ δ(state, symbol)
    active = next
    record step
accept if active ∩ F ≠ ∅
```

- A `Set` removes duplicates when two branches reach the same state.
- A state with no transition on the symbol is a dead branch. It is recorded in `deadStates`.
- When `active` becomes empty it stays empty. Steps are still recorded so progress matches the input length.
- Time O(n · (|Q| + |Δ|)) as a conservative bound.

## ε-NFA

δ: Q × (Σ ∪ {ε}) → 𝒫(Q).

```
ECLOSE(S): all states reachable from S with zero or more ε-transitions

active = ECLOSE({ q0 })
for each symbol in input:
    moved  = move(active, symbol)
    active = ECLOSE(moved)
    record step (moved, closure added, active)
accept if active ∩ F ≠ ∅
```

- `epsilonClosureDetailed` uses an explicit stack and a `closure` set that doubles as the visited set. A state is
  pushed only the first time it is seen, so ε-cycles and ε-self-loops terminate.
- Time O(|Q| + |Δε|) per closure.
- Epsilon is stored as `null`, never as a character, so it cannot clash with an alphabet symbol.

## Validation

`validateAutomaton(automaton, { requireCompleteDfa })` checks: type, at least one state, unique non-empty state ids,
non-empty alphabet of single characters without duplicates, existing initial and accepting states, unique transition
ids, existing endpoints, symbols in the alphabet, ε only in ε-NFAs, DFA determinism, and DFA completeness.

`validateInput(automaton, input)` reports every symbol outside the alphabet with its position.

`simulate(automaton, input)` runs both validations and then the matching engine. This is the only function the UI
calls to run a string.

## Trace contract

```js
{
  automatonId, input,
  status: 'accepted' | 'rejected' | 'error',
  accepted, finalStates, summary,
  steps: [{
    index, consumedCount, consumedSymbol,        // step 0 has consumedSymbol: null
    activeStates,                                 // after closure for ε-NFA
    traversedTransitionIds, epsilonTransitionIds,
    branches, deadStates,                         // NFA and ε-NFA
    movedStates, closureAdded,                    // ε-NFA only
    explanation
  }]
}
```

There is always exactly one step per input symbol plus the starting step.

## Dead-state completion

`completeWithDeadState` adds a non-accepting trap state and sends every missing (state, symbol) pair to it. The
language is unchanged. The result is a new object; the input is not modified.
