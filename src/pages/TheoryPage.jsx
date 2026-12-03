/**
 * Concise theory guide (plan section 4.1). Definitions follow section 6 of the project plan.
 */
import { useNavigate } from 'react-router-dom';
import { FlaskConical } from 'lucide-react';
import { useAutomata } from '../app/providers/automatonContext.js';
import { getExample } from '../data/exampleIndex.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Button from '../components/common/Button.jsx';

const COMPARE = [
  ['Transition function', 'δ: Q × Σ → Q', 'δ: Q × Σ → 𝒫(Q)', 'δ: Q × (Σ ∪ {ε}) → 𝒫(Q)'],
  ['Next states per symbol', 'Exactly one', 'Zero, one or many', 'Zero, one or many'],
  ['Moves without input', 'No', 'No', 'Yes (ε-transitions)'],
  ['Machine state during a run', 'One state', 'A set of states', 'An ε-closed set of states'],
  ['Accepts when', 'Final state is in F', 'Final set intersects F', 'Final set intersects F'],
  ['Time to process n symbols', 'O(n)', 'O(n · (|Q| + |Δ|))', 'O(n · (|Q| + |Δ|))'],
];

function Demo({ id, children }) {
  const { setCurrent } = useAutomata();
  const navigate = useNavigate();
  return (
    <Button
      icon={FlaskConical}
      onClick={() => {
        setCurrent(getExample(id));
        navigate('/visualizer');
      }}
    >
      {children}
    </Button>
  );
}

const body = 'text-sm leading-relaxed text-ink-2';
const code = 'rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em] text-ink';

export default function TheoryPage() {
  return (
    <>
      <PageHeader
        title="Theory Guide"
        description="The definitions this simulator implements, in plain language."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title="Finite automaton">
          <p className={body}>
            A finite automaton reads a string one symbol at a time, keeping only a small amount of
            memory: which state it is in. After the last symbol it either accepts or rejects. The
            set of strings it accepts is its <em>language</em>.
          </p>
        </Panel>

        <Panel title="DFA, formally">
          <p className={body}>
            A DFA is a 5-tuple <span className={code}>M = (Q, Σ, δ, q₀, F)</span> with a finite set
            of states Q, an input alphabet Σ, a transition function{' '}
            <span className={code}>δ: Q × Σ → Q</span>, an initial state q₀ ∈ Q and accepting states
            F ⊆ Q. Every state has exactly one transition for each symbol.
          </p>
          <div className="mt-3">
            <Demo id="dfa-ending-01">Watch a DFA run</Demo>
          </div>
        </Panel>

        <Panel title="NFA, formally">
          <p className={body}>
            An NFA has the same five parts, but <span className={code}>δ: Q × Σ → 𝒫(Q)</span>{' '}
            returns a <em>set</em> of next states, possibly empty. The simulator does not guess one
            path. It tracks the set of every state the machine could be in, and accepts if at least
            one path ends in an accepting state, meaning the final set intersects F.
          </p>
          <div className="mt-3">
            <Demo id="nfa-contains-ab">Watch branching</Demo>
          </div>
        </Panel>

        <Panel title="ε-NFA and ε-closure">
          <p className={body}>
            An ε-transition moves to another state without reading a symbol. The <em>ε-closure</em>{' '}
            of a set S is every state reachable from S using zero or more ε-transitions. Execution
            starts from ECLOSE({'{q₀}'}), and each symbol applies <span className={code}>move</span>{' '}
            and then ECLOSE. A visited set stops the search from looping on ε-cycles.
          </p>
          <div className="mt-3">
            <Demo id="enfa-a-b-c-blocks">Watch ε-closure</Demo>
          </div>
        </Panel>

        <Panel title="Comparison" className="lg:col-span-2" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[40rem] border-collapse text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wider text-ink-2">
                  <th className="border-b border-line px-4 py-2" scope="col" />
                  <th className="border-b border-line px-4 py-2" scope="col">
                    DFA
                  </th>
                  <th className="border-b border-line px-4 py-2" scope="col">
                    NFA
                  </th>
                  <th className="border-b border-line px-4 py-2" scope="col">
                    ε-NFA
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE.map(([label, ...cells]) => (
                  <tr key={label}>
                    <th
                      scope="row"
                      className="border-b border-line px-4 py-2 text-left font-semibold text-ink"
                    >
                      {label}
                    </th>
                    {cells.map((cell, i) => (
                      <td
                        key={i}
                        className="border-b border-line px-4 py-2 font-mono text-xs text-ink-2"
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Good to know">
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-2">
            <li>
              Every NFA has an equivalent DFA (subset construction), but the DFA can need up to 2
              <sup>|Q|</sup> states.
            </li>
            <li>DFAs, NFAs and ε-NFAs all recognize exactly the regular languages.</li>
            <li>
              The empty string is written ε. It is accepted when the initial state, or its
              ε-closure, contains an accepting state.
            </li>
            <li>
              The simulator never treats a missing DFA transition as a hidden dead state. It asks
              you to complete the DFA first.
            </li>
          </ul>
        </Panel>

        <Panel title="Complexity of this implementation">
          <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink-2">
            <li>DFA: O(n), because each transition lookup is a Map access.</li>
            <li>NFA: at most |Q| active states per step, so O(n · (|Q| + |Δ|)) is a safe bound.</li>
            <li>ε-closure: O(|Q| + |Δε|), a graph traversal with a visited set.</li>
          </ul>
        </Panel>
      </div>
    </>
  );
}
