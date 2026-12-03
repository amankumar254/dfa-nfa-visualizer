/**
 * Automaton builder (plan section 10, module 10): a structured form editor with a live graph.
 * Workflow: type, alphabet, states, initial, accepting, transitions, validate, save, test.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wand2 } from 'lucide-react';
import { useAutomata } from '../app/providers/automatonContext.js';
import { completeWithDeadState, validateAutomaton } from '../algorithms/index.js';
import { downloadAutomaton, parseAutomatonJson } from '../services/automatonImportExport.js';
import { cloneAutomaton } from '../data/exampleIndex.js';
import { makeAutomatonId, nextId } from '../utils/ids.js';
import { defaultPosition } from '../utils/layout.js';
import { SCHEMA_VERSION } from '../utils/constants.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Button from '../components/common/Button.jsx';
import AutomatonGraph from '../components/automaton/AutomatonGraph.jsx';
import GraphToolbar from '../components/automaton/GraphToolbar.jsx';
import TransitionTable from '../components/automaton/TransitionTable.jsx';
import BuilderToolbar from '../components/builder/BuilderToolbar.jsx';
import AlphabetEditor from '../components/builder/AlphabetEditor.jsx';
import StatePropertiesPanel from '../components/builder/StatePropertiesPanel.jsx';
import InitialStateSelector from '../components/builder/InitialStateSelector.jsx';
import AcceptingStatesEditor from '../components/builder/AcceptingStatesEditor.jsx';
import TransitionEditor from '../components/builder/TransitionEditor.jsx';
import ValidationSummary from '../components/builder/ValidationSummary.jsx';

/** A new, empty-but-valid starting point. */
function blankAutomaton() {
  return {
    schemaVersion: SCHEMA_VERSION,
    id: makeAutomatonId(),
    name: 'My automaton',
    type: 'DFA',
    description: '',
    alphabet: ['0', '1'],
    states: [{ id: 'q0', label: 'q0', ...defaultPosition(0) }],
    initialState: 'q0',
    acceptingStates: [],
    transitions: [],
  };
}

/** Prepares a handed-over draft. Examples are copied so editing never changes the original. */
function prepareDraft(draft) {
  if (!draft) return blankAutomaton();
  const copy = cloneAutomaton(draft);
  if (copy.isExample || !copy.id) {
    copy.id = makeAutomatonId();
    copy.name = `${copy.name} (copy)`;
  }
  delete copy.isExample;
  delete copy.accepts;
  delete copy.rejects;
  return copy;
}

export default function BuilderPage() {
  const { draft, setDraft, saveUser, setCurrent, storageOk } = useAutomata();
  const navigate = useNavigate();
  const [automaton, setAutomaton] = useState(() => prepareDraft(draft));
  const [notice, setNotice] = useState(null); // { tone: 'ok' | 'bad', text }
  const graphRef = useRef(null);

  // Keep the draft in the shared context so it survives navigating to another page.
  useEffect(() => {
    setDraft(automaton);
  }, [automaton, setDraft]);

  const edit = (change) => {
    setAutomaton((a) => ({ ...a, ...(typeof change === 'function' ? change(a) : change) }));
    setNotice(null);
  };

  // While editing, an incomplete DFA is allowed but reported (plan section 6.1).
  const editing = useMemo(
    () => validateAutomaton(automaton, { requireCompleteDfa: false }),
    [automaton]
  );
  const running = useMemo(
    () => validateAutomaton(automaton, { requireCompleteDfa: true }),
    [automaton]
  );
  const incompleteDfa = editing.valid && !running.valid;

  // --- state operations ---
  const addState = () =>
    edit((a) => {
      const id = nextId(
        'q',
        a.states.map((s) => s.id)
      );
      return {
        states: [...a.states, { id, label: id, ...defaultPosition(a.states.length) }],
        initialState: a.initialState || id,
      };
    });

  const renameState = (oldId, newId) =>
    edit((a) => ({
      states: a.states.map((s) => (s.id === oldId ? { ...s, id: newId, label: newId } : s)),
      initialState: a.initialState === oldId ? newId : a.initialState,
      acceptingStates: a.acceptingStates.map((id) => (id === oldId ? newId : id)),
      transitions: a.transitions.map((t) => ({
        ...t,
        from: t.from === oldId ? newId : t.from,
        to: t.to === oldId ? newId : t.to,
      })),
    }));

  const deleteState = (id) =>
    edit((a) => {
      const states = a.states.filter((s) => s.id !== id);
      return {
        states,
        initialState: a.initialState === id ? (states[0]?.id ?? '') : a.initialState,
        acceptingStates: a.acceptingStates.filter((s) => s !== id),
        transitions: a.transitions.filter((t) => t.from !== id && t.to !== id),
      };
    });

  const toggleAccepting = (id) =>
    edit((a) => ({
      acceptingStates: a.acceptingStates.includes(id)
        ? a.acceptingStates.filter((s) => s !== id)
        : [...a.acceptingStates, id],
    }));

  // --- transition operations ---
  const addTransition = ({ from, to, symbol }) =>
    edit((a) => ({
      transitions: [
        ...a.transitions,
        {
          id: nextId(
            't',
            a.transitions.map((t) => t.id)
          ),
          from,
          to,
          symbol,
        },
      ],
    }));
  const updateTransition = (id, patch) =>
    edit((a) => ({
      transitions: a.transitions.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
  const deleteTransition = (id) =>
    edit((a) => ({ transitions: a.transitions.filter((t) => t.id !== id) }));

  const moveNode = (id, x, y) =>
    setAutomaton((a) => ({
      ...a,
      states: a.states.map((s) => (s.id === id ? { ...s, x, y } : s)),
    }));

  // --- file and workflow actions ---
  const save = () => {
    if (!editing.valid)
      return setNotice({ tone: 'bad', text: 'Fix the problems below before saving.' });
    saveUser(automaton);
    setNotice({ tone: 'ok', text: `Saved "${automaton.name}" in this browser.` });
  };

  const test = () => {
    if (!running.valid) return;
    setCurrent({ ...automaton });
    navigate('/visualizer');
  };

  const exportJson = () => {
    if (!editing.valid)
      return setNotice({ tone: 'bad', text: 'Fix the problems below before exporting.' });
    downloadAutomaton(automaton);
  };

  const importFile = async (file) => {
    if (file.size > 1024 * 1024)
      return setNotice({ tone: 'bad', text: 'That file is too large (limit 1 MB).' });
    const parsed = parseAutomatonJson(await file.text());
    if (!parsed.ok) {
      const more = parsed.errors.length > 1 ? ` (+${parsed.errors.length - 1} more)` : '';
      return setNotice({ tone: 'bad', text: `Import failed: ${parsed.errors[0].message}${more}` });
    }
    setAutomaton(parsed.automaton);
    setNotice({ tone: 'ok', text: `Imported "${parsed.automaton.name}".` });
  };

  const newAutomaton = () => {
    setAutomaton(blankAutomaton());
    setNotice(null);
  };

  return (
    <>
      <PageHeader
        title="Automaton Builder"
        description="Define states, alphabet and transitions, then test your automaton in the Visualizer."
      />

      <div className="grid gap-4 xl:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div className="space-y-4">
          <Panel title="1. Basics">
            <BuilderToolbar
              automaton={automaton}
              onName={(name) => edit({ name })}
              onType={(type) => edit({ type })}
              onNew={newAutomaton}
              onSave={save}
              onExport={exportJson}
              onImportFile={importFile}
              onTest={test}
              canTest={running.valid}
            />
            {notice && (
              <p
                role="status"
                className={`mt-3 rounded-lg border px-3 py-2 text-sm font-medium ${
                  notice.tone === 'ok'
                    ? 'border-ok/40 bg-ok/10 text-ink'
                    : 'border-bad/40 bg-bad/10 text-ink'
                }`}
              >
                {notice.text}
              </p>
            )}
            {!storageOk && (
              <p role="alert" className="mt-3 text-sm font-medium text-warn">
                This browser blocked saving. Use Export JSON to keep a copy.
              </p>
            )}
          </Panel>

          <Panel title="2. Alphabet">
            <AlphabetEditor
              alphabet={automaton.alphabet}
              onChange={(alphabet) => edit({ alphabet })}
            />
          </Panel>

          <Panel title="3. States">
            <StatePropertiesPanel
              states={automaton.states}
              onAdd={addState}
              onRename={renameState}
              onDelete={deleteState}
            />
          </Panel>

          <Panel title="4. Initial and accepting states">
            <div className="space-y-4">
              <InitialStateSelector
                states={automaton.states}
                value={automaton.initialState}
                onChange={(initialState) => edit({ initialState })}
              />
              <AcceptingStatesEditor
                states={automaton.states}
                accepting={automaton.acceptingStates}
                onToggle={toggleAccepting}
              />
            </div>
          </Panel>

          <Panel title="5. Transitions">
            <TransitionEditor
              automaton={automaton}
              onAdd={addTransition}
              onUpdate={updateTransition}
              onDelete={deleteTransition}
            />
          </Panel>
        </div>

        <div className="space-y-4 xl:sticky xl:top-20 xl:self-start">
          <Panel title="6. Validate">
            <div className="space-y-3">
              <ValidationSummary
                errors={editing.errors}
                showValid={editing.valid && !incompleteDfa}
                validMessage="The automaton is valid and ready to run."
              />
              {incompleteDfa && (
                <div
                  role="alert"
                  className="rounded-lg border border-warn/50 bg-warn/10 px-3 py-2.5 text-sm text-ink"
                >
                  <p className="font-bold text-warn">This DFA is incomplete</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-5">
                    {running.errors.slice(0, 5).map((e, i) => (
                      <li key={i}>{e.message}</li>
                    ))}
                    {running.errors.length > 5 && <li>…and {running.errors.length - 5} more.</li>}
                  </ul>
                  <Button
                    icon={Wand2}
                    className="mt-2"
                    onClick={() => edit(completeWithDeadState(automaton))}
                  >
                    Complete with a dead state
                  </Button>
                </div>
              )}
            </div>
          </Panel>

          <Panel
            title="Preview (drag states to arrange)"
            actions={<GraphToolbar graphRef={graphRef} />}
            bodyClassName="p-0"
          >
            <div className="h-[min(52vh,460px)] min-h-[300px] overflow-hidden">
              <AutomatonGraph ref={graphRef} automaton={automaton} onNodeMoved={moveNode} />
            </div>
          </Panel>

          <Panel title="Transition table">
            <TransitionTable automaton={automaton} />
          </Panel>
        </div>
      </div>
    </>
  );
}
