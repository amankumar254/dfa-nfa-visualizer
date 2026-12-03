/**
 * Right-panel inspector for the selected step (plan section 5.4).
 */
import { Activity } from 'lucide-react';
import Chip from '../common/Chip.jsx';
import EmptyState from '../common/EmptyState.jsx';
import { previewNext } from '../../algorithms/index.js';
import { formatInput, formatStateSet, toSymbols } from '../../utils/formatters.js';

function Field({ label, children }) {
  return (
    <div>
      <dt className="text-xs font-bold uppercase tracking-wider text-ink-2">{label}</dt>
      <dd className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-ink">{children}</dd>
    </div>
  );
}

function StateChips({ states, emptyLabel = '∅', tone = 'neutral' }) {
  if (!states || states.length === 0)
    return <span className="font-mono text-ink-2">{emptyLabel}</span>;
  return states.map((id) => (
    <Chip key={id} tone={tone}>
      {id}
    </Chip>
  ));
}

export default function ExecutionInspector({ automaton, execution }) {
  const { hasTrace, result, currentStep, stepIndex, lastIndex } = execution;

  if (!hasTrace) {
    return (
      <EmptyState icon={Activity} title="No execution yet">
        Enter a string and choose Run or Step mode to inspect each step here.
      </EmptyState>
    );
  }

  const symbols = toSymbols(result.input);
  const nextSymbol = symbols[currentStep.consumedCount];
  const isLast = stepIndex === lastIndex;
  const nextStates =
    nextSymbol === undefined ? null : previewNext(automaton, currentStep.activeStates, nextSymbol);

  let status = (
    <Chip tone="brand">
      Step {stepIndex} of {lastIndex}
    </Chip>
  );
  if (isLast) {
    status = result.accepted ? (
      <Chip tone="ok">✓ Accepted</Chip>
    ) : (
      <Chip tone="bad">✗ Rejected</Chip>
    );
  } else if (stepIndex === 0) {
    status = <Chip tone="brand">Ready (start)</Chip>;
  }

  return (
    <dl className="space-y-4">
      <Field label="Status">{status}</Field>
      <Field label="Input">
        <span className="font-mono text-base tracking-widest">{formatInput(result.input)}</span>
      </Field>
      <Field label="Last symbol read">
        {currentStep.consumedSymbol === null ? (
          <span className="text-ink-2">none yet</span>
        ) : (
          <Chip>{currentStep.consumedSymbol}</Chip>
        )}
      </Field>
      <Field label="Next symbol">
        {nextSymbol === undefined ? (
          <span className="text-ink-2">end of input</span>
        ) : (
          <Chip>{nextSymbol}</Chip>
        )}
      </Field>

      <Field label={automaton.type === 'DFA' ? 'Current state' : 'Active states'}>
        <StateChips states={currentStep.activeStates} tone="brand" />
        {currentStep.activeStates.length === 0 && (
          <span className="text-xs text-warn">No branch is alive</span>
        )}
      </Field>

      {automaton.type === 'ENFA' && currentStep.movedStates && (
        <>
          <Field label="After move (before ε-closure)">
            <StateChips states={currentStep.movedStates} />
          </Field>
          <Field label="Added by ε-closure">
            <StateChips states={currentStep.closureAdded} emptyLabel="nothing added" />
          </Field>
        </>
      )}

      {automaton.type !== 'DFA' && currentStep.deadStates?.length > 0 && (
        <Field label="Dead branches">
          <StateChips states={currentStep.deadStates} tone="bad" />
        </Field>
      )}

      {!isLast && (
        <Field label="Next possible states">
          {nextStates === null ? (
            <span className="text-ink-2">none</span>
          ) : (
            <>
              <StateChips states={nextStates} />
              <span className="sr-only">{formatStateSet(nextStates)}</span>
            </>
          )}
        </Field>
      )}

      <Field label="Explanation">
        <span className="leading-relaxed">{currentStep.explanation}</span>
      </Field>
    </dl>
  );
}
