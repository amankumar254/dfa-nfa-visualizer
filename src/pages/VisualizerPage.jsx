/**
 * String processing workspace (plan section 5.4).
 * Desktop: left controls, central graph, right inspector, bottom input and playback bar.
 */
import { useEffect, useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Wrench } from 'lucide-react';
import { useAutomata } from '../app/providers/automatonContext.js';
import { useExecution } from '../hooks/useExecution.js';
import { validateAutomaton } from '../algorithms/index.js';
import { cloneAutomaton } from '../data/exampleIndex.js';
import PageHeader from '../components/layout/PageHeader.jsx';
import Panel from '../components/common/Panel.jsx';
import Button from '../components/common/Button.jsx';
import CollapsiblePanel from '../components/common/CollapsiblePanel.jsx';
import AutomatonGraph from '../components/automaton/AutomatonGraph.jsx';
import GraphToolbar from '../components/automaton/GraphToolbar.jsx';
import StateLegend from '../components/automaton/StateLegend.jsx';
import TransitionTable from '../components/automaton/TransitionTable.jsx';
import AutomatonSummary from '../components/automaton/AutomatonSummary.jsx';
import AutomatonSelector from '../components/visualizer/AutomatonSelector.jsx';
import InputStringForm from '../components/visualizer/InputStringForm.jsx';
import PlaybackControls from '../components/visualizer/PlaybackControls.jsx';
import ProgressIndicator from '../components/visualizer/ProgressIndicator.jsx';
import ExecutionInspector from '../components/visualizer/ExecutionInspector.jsx';
import ExecutionTrace from '../components/visualizer/ExecutionTrace.jsx';
import ResultBanner from '../components/visualizer/ResultBanner.jsx';
import ValidationSummary from '../components/builder/ValidationSummary.jsx';

export default function VisualizerPage() {
  const { current, setCurrent, allAutomata, setDraft } = useAutomata();
  const navigate = useNavigate();
  const graphRef = useRef(null);
  const execution = useExecution(current);

  const validation = useMemo(() => validateAutomaton(current), [current]);

  // Keyboard shortcuts (listed on the Help page). Ignored while typing in a field.
  const { next, previous, reset, play, pause, playing } = execution;
  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const tag = event.target.tagName;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || event.target.isContentEditable) return;
      if (event.key === 'ArrowRight') {
        event.preventDefault();
        next();
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        previous();
      } else if (event.key === ' ' && tag !== 'BUTTON') {
        event.preventDefault();
        if (playing) pause();
        else play();
      } else if (event.key.toLowerCase() === 'r') {
        reset();
      } else if (event.key === '/') {
        event.preventDefault();
        document.getElementById('input-string')?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [next, previous, reset, play, pause, playing]);

  const editInBuilder = () => {
    setDraft(cloneAutomaton(current));
    navigate('/builder');
  };

  const canRun = validation.valid;

  return (
    <>
      <PageHeader
        title="Visualizer"
        description="Run a string through a DFA, NFA or ε-NFA and watch every transition."
        actions={
          <Button icon={Wrench} onClick={editInBuilder}>
            Edit in Builder
          </Button>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[18rem_minmax(0,1fr)_20rem]">
        {/* Left: automaton controls */}
        <div className="order-3 space-y-4 lg:order-none lg:col-start-1 lg:row-start-1">
          <CollapsiblePanel title="Automaton" defaultOpen={false}>
            <div className="space-y-4">
              <AutomatonSelector
                current={current}
                allAutomata={allAutomata}
                onSelect={setCurrent}
              />
              <AutomatonSummary automaton={current} />
              <ValidationSummary errors={validation.errors} />
              <TransitionTable
                automaton={current}
                activeStates={execution.currentStep?.activeStates}
              />
            </div>
          </CollapsiblePanel>
        </div>

        {/* Center: graph */}
        <Panel
          title="State diagram"
          actions={<GraphToolbar graphRef={graphRef} />}
          bodyClassName="p-0"
          className="order-1 min-w-0 lg:col-start-2 lg:row-start-1"
        >
          <div className="h-[min(58vh,520px)] min-h-[320px] overflow-hidden">
            <AutomatonGraph
              ref={graphRef}
              automaton={current}
              result={execution.result}
              stepIndex={execution.stepIndex}
            />
          </div>
          <div className="border-t border-line px-4 py-3">
            <StateLegend />
          </div>
        </Panel>

        {/* Right: inspector */}
        <div className="order-4 lg:order-none lg:col-start-3 lg:row-start-1">
          <CollapsiblePanel title="Execution details" defaultOpen>
            <ExecutionInspector automaton={current} execution={execution} />
          </CollapsiblePanel>
        </div>

        {/* Bottom: input, playback, trace, result */}
        <Panel title="Input and playback" className="order-2 lg:col-span-3 lg:row-start-2">
          <div className="space-y-5">
            <InputStringForm automaton={current} automatonValid={canRun} execution={execution} />
            <hr className="border-line" />
            <PlaybackControls
              execution={execution}
              canRun={canRun && execution.input !== undefined}
            />
            <ProgressIndicator execution={execution} />
            <ExecutionTrace execution={execution} />
            <ResultBanner execution={execution} />
          </div>
        </Panel>
      </div>
    </>
  );
}
