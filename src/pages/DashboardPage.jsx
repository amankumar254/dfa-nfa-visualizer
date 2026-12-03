/**
 * Overview page (plan section 5.5): useful, not decorative.
 */
import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, GitBranch, Layers, ListChecks, Moon, Wrench } from 'lucide-react';
import { useAutomata } from '../app/providers/automatonContext.js';
import { examples } from '../data/exampleIndex.js';
import { simulate } from '../algorithms/index.js';
import { TYPE_LABELS } from '../utils/constants.js';
import AutomatonGraph from '../components/automaton/AutomatonGraph.jsx';
import Button from '../components/common/Button.jsx';
import Chip from '../components/common/Chip.jsx';
import Panel from '../components/common/Panel.jsx';

const QUICK_START = [
  { type: 'DFA', text: 'Exactly one next state for every symbol. One path, one answer.' },
  { type: 'NFA', text: 'Several possible next states. Track every branch at once.' },
  { type: 'ENFA', text: 'Adds ε-transitions that move without reading input.' },
];

const STEPS = [
  {
    title: 'Pick or build an automaton',
    text: 'Start from a verified example or define your own states and transitions.',
  },
  { title: 'Enter a string', text: 'Run it all at once or step through one symbol at a time.' },
  {
    title: 'Read the explanation',
    text: 'See active states, branches, ε-closures and why the string is accepted or rejected.',
  },
];

const FEATURES = [
  { icon: Eye, text: 'Active states and used transitions highlighted on the diagram' },
  { icon: GitBranch, text: 'NFA branching and ε-closure expansion shown step by step' },
  { icon: ListChecks, text: 'Validation blocks invalid automata and bad input before they run' },
  { icon: Wrench, text: 'Form-based builder with JSON import and export' },
  { icon: Layers, text: 'Transition table that always matches the diagram' },
  { icon: Moon, text: 'Light and dark themes that persist between visits' },
];

export default function DashboardPage() {
  const { setCurrent, userAutomata, allAutomata } = useAutomata();
  const navigate = useNavigate();

  // A small live demo: the first example, paused on a step of the input 101.
  const demo = examples[0];
  const demoResult = useMemo(() => simulate(demo, '101'), [demo]);

  const open = (automaton) => {
    setCurrent(automaton);
    navigate('/visualizer');
  };

  return (
    <div className="space-y-10">
      <section className="grid items-center gap-6 lg:grid-cols-2">
        <div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-ink sm:text-5xl">
            Understand Automata. <span className="text-brand">One Transition at a Time.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base text-ink-2">
            An interactive simulator for DFAs, NFAs and ε-NFAs. Watch which states are active, which
            transitions fire, how an NFA branches, and why a string is finally accepted or rejected.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button
              variant="primary"
              icon={ArrowRight}
              onClick={() => navigate('/visualizer')}
              className="min-h-11 px-5"
            >
              Open Visualizer
            </Button>
            <Button icon={Wrench} onClick={() => navigate('/builder')} className="min-h-11 px-5">
              Build an Automaton
            </Button>
          </div>
        </div>
        <Panel
          title={`Live preview: ${demo.name}`}
          bodyClassName="p-0"
          aria-label="Live preview of an automaton processing the string 101"
        >
          <div className="h-72 overflow-hidden">
            <AutomatonGraph automaton={demo} result={demoResult} stepIndex={3} />
          </div>
          <p className="border-t border-line px-4 py-2 text-xs text-ink-2">
            Input <span className="font-mono font-bold text-ink">101</span> after 3 symbols: the
            machine ends in the accepting state q2.
          </p>
        </Panel>
      </section>

      <section aria-labelledby="quick-start">
        <h2 id="quick-start" className="mb-3 text-lg font-bold text-ink">
          Quick start
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {QUICK_START.map(({ type, text }) => (
            <button
              key={type}
              type="button"
              onClick={() => open(allAutomata.find((a) => a.type === type))}
              className="themed rounded-xl border border-line bg-surface p-4 text-left transition-colors hover:border-brand"
            >
              <Chip tone="brand">{TYPE_LABELS[type]}</Chip>
              <p className="mt-3 text-sm text-ink">{text}</p>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-brand">
                Try a {TYPE_LABELS[type]} example <ArrowRight size={14} aria-hidden="true" />
              </span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="example-list" className="grid gap-6 lg:grid-cols-2">
        <div>
          <h2 id="example-list" className="mb-3 text-lg font-bold text-ink">
            Example automata
          </h2>
          <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
            {examples.map((example) => (
              <li key={example.id}>
                <Link
                  to={`/examples/${example.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 text-sm hover:bg-muted"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold text-ink">{example.name}</span>
                    <span className="block truncate text-xs text-ink-2">{example.concept}</span>
                  </span>
                  <Chip tone="brand">{TYPE_LABELS[example.type]}</Chip>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-lg font-bold text-ink">Recent automata</h2>
          {userAutomata.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line bg-surface p-6 text-sm text-ink-2">
              You have not saved an automaton yet. Create one in the{' '}
              <Link to="/builder" className="font-semibold text-brand underline">
                Builder
              </Link>{' '}
              and it will appear here.
            </div>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {userAutomata
                .slice(-5)
                .reverse()
                .map((a) => (
                  <li
                    key={a.id}
                    className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
                  >
                    <span className="min-w-0 truncate font-semibold text-ink">{a.name}</span>
                    <span className="flex items-center gap-2">
                      <Chip tone="brand">{TYPE_LABELS[a.type]}</Chip>
                      <Button onClick={() => open(a)}>Open</Button>
                    </span>
                  </li>
                ))}
            </ul>
          )}
        </div>
      </section>

      <section aria-labelledby="how">
        <h2 id="how" className="mb-3 text-lg font-bold text-ink">
          How it works
        </h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} className="rounded-xl border border-line bg-surface p-4">
              <span className="inline-flex size-7 items-center justify-center rounded-full bg-brand text-sm font-bold text-brand-contrast">
                {i + 1}
              </span>
              <h3 className="mt-3 font-bold text-ink">{step.title}</h3>
              <p className="mt-1 text-sm text-ink-2">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="features">
        <h2 id="features" className="mb-3 text-lg font-bold text-ink">
          What is inside
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, text }) => (
            <li
              key={text}
              className="flex items-start gap-3 rounded-xl border border-line bg-surface p-4 text-sm text-ink"
            >
              <Icon size={18} aria-hidden="true" className="mt-0.5 shrink-0 text-brand" />
              {text}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
