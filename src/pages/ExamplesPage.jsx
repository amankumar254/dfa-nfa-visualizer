/**
 * Example library (/examples) and a detail view for one example (/examples/:exampleId).
 * Also lists the user's saved automata, with export and delete.
 */
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Download, FlaskConical, Library, Trash2, Wrench } from 'lucide-react';
import { useAutomata } from '../app/providers/automatonContext.js';
import { cloneAutomaton, getExample, examples } from '../data/exampleIndex.js';
import { TYPE_LABELS } from '../utils/constants.js';
import { downloadAutomaton } from '../services/automatonImportExport.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Button from '../components/common/Button.jsx';
import Chip from '../components/common/Chip.jsx';
import EmptyState from '../components/common/EmptyState.jsx';
import ConfirmDialog from '../components/common/ConfirmDialog.jsx';
import AutomatonGraph from '../components/automaton/AutomatonGraph.jsx';
import AutomatonSummary from '../components/automaton/AutomatonSummary.jsx';
import TransitionTable from '../components/automaton/TransitionTable.jsx';

const FILTERS = ['ALL', 'DFA', 'NFA', 'ENFA'];

function ExampleDetail({ automaton }) {
  const { setCurrent, setDraft } = useAutomata();
  const navigate = useNavigate();

  const openInVisualizer = () => {
    setCurrent(automaton);
    navigate('/visualizer');
  };
  const openInBuilder = () => {
    setDraft({ ...cloneAutomaton(automaton), id: automaton.isExample ? undefined : automaton.id });
    navigate('/builder');
  };

  return (
    <>
      <Link
        to="/examples"
        className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-brand"
      >
        <ArrowLeft size={16} aria-hidden="true" /> All examples
      </Link>
      <PageHeader
        title={automaton.name}
        description={automaton.description}
        actions={
          <>
            <Button variant="primary" icon={FlaskConical} onClick={openInVisualizer}>
              Open in Visualizer
            </Button>
            <Button icon={Wrench} onClick={openInBuilder}>
              Copy to Builder
            </Button>
          </>
        }
      />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Panel title="State diagram" bodyClassName="p-0">
          <div className="h-[min(55vh,460px)] min-h-[300px] overflow-hidden">
            <AutomatonGraph automaton={automaton} />
          </div>
        </Panel>
        <div className="space-y-4">
          <Panel title="Definition">
            <AutomatonSummary automaton={automaton} />
          </Panel>
          <Panel title="Transition table">
            <TransitionTable automaton={automaton} />
          </Panel>
        </div>
        {(automaton.language || automaton.explanation) && (
          <Panel title="Language and explanation" className="lg:col-span-2">
            {automaton.language && (
              <p className="font-mono text-sm text-ink">{automaton.language}</p>
            )}
            {automaton.explanation && (
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-2">
                {automaton.explanation}
              </p>
            )}
            {(automaton.accepts || automaton.rejects) && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div>
                  <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-2">
                    Accepted strings
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {(automaton.accepts ?? []).map((s) => (
                      <Chip key={s} tone="ok">
                        ✓ {s === '' ? 'ε' : s}
                      </Chip>
                    ))}
                  </div>
                </div>
                <div>
                  <h3 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-2">
                    Rejected strings
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {(automaton.rejects ?? []).map((s) => (
                      <Chip key={s} tone="bad">
                        ✗ {s === '' ? 'ε' : s}
                      </Chip>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </Panel>
        )}
      </div>
    </>
  );
}

export default function ExamplesPage() {
  const { exampleId } = useParams();
  const { userAutomata, deleteUser, setCurrent } = useAutomata();
  const navigate = useNavigate();
  const [filter, setFilter] = useState('ALL');
  const [toDelete, setToDelete] = useState(null);

  if (exampleId) {
    const automaton = getExample(exampleId) ?? userAutomata.find((a) => a.id === exampleId);
    if (!automaton) {
      return (
        <EmptyState
          icon={Library}
          title="Example not found"
          action={
            <Button onClick={() => navigate('/examples')} className="mt-2">
              Back to examples
            </Button>
          }
        >
          There is no automaton with the id "{exampleId}".
        </EmptyState>
      );
    }
    return <ExampleDetail automaton={automaton} />;
  }

  const visible = (list) => list.filter((a) => filter === 'ALL' || a.type === filter);

  const card = (a, own) => (
    <li key={a.id} className="themed flex flex-col rounded-xl border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-bold text-ink">{a.name}</h3>
        <Chip tone="brand">{TYPE_LABELS[a.type]}</Chip>
      </div>
      {a.concept && (
        <p className="mt-1 text-xs font-semibold uppercase tracking-wider text-ink-2">
          {a.concept}
        </p>
      )}
      <p className="mt-2 flex-1 text-sm text-ink-2">
        {a.description || `${a.states.length} states, ${a.transitions.length} transitions`}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button variant="primary" onClick={() => navigate(`/examples/${a.id}`)}>
          View
        </Button>
        <Button
          icon={FlaskConical}
          onClick={() => {
            setCurrent(a);
            navigate('/visualizer');
          }}
        >
          Run
        </Button>
        {own && (
          <>
            <Button
              icon={Download}
              onClick={() => downloadAutomaton(a)}
              aria-label={`Export ${a.name} as JSON`}
            >
              Export
            </Button>
            <Button
              variant="danger"
              icon={Trash2}
              onClick={() => setToDelete(a)}
              aria-label={`Delete ${a.name}`}
            />
          </>
        )}
      </div>
    </li>
  );

  return (
    <>
      <PageHeader
        title="Examples"
        description="Verified automata that each teach a different idea. Every transition table is checked by automated tests."
      />

      <div
        role="radiogroup"
        aria-label="Filter by type"
        className="mb-5 inline-flex gap-1 rounded-lg bg-muted p-1"
      >
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            role="radio"
            aria-checked={filter === f}
            onClick={() => setFilter(f)}
            className={`rounded-md px-3 py-1.5 text-sm font-semibold ${filter === f ? 'bg-surface text-brand shadow-sm' : 'text-ink-2 hover:text-ink'}`}
          >
            {f === 'ALL' ? 'All' : TYPE_LABELS[f]}
          </button>
        ))}
      </div>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {visible(examples).map((a) => card(a, false))}
      </ul>

      <h2 className="mb-3 mt-10 text-lg font-bold text-ink">My automata</h2>
      {visible(userAutomata).length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Nothing saved yet"
          action={<Button onClick={() => navigate('/builder')}>Open the Builder</Button>}
        >
          Automata you save in the Builder appear here and stay in this browser.
        </EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible(userAutomata).map((a) => card(a, true))}
        </ul>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete automaton?"
        message={`"${toDelete?.name}" will be removed from this browser. Export it first if you want to keep a copy.`}
        confirmLabel="Delete"
        onCancel={() => setToDelete(null)}
        onConfirm={() => {
          deleteUser(toDelete.id);
          setToDelete(null);
        }}
      />
    </>
  );
}
