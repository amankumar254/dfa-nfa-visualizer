/**
 * Horizontal execution trace. Every step is a button, so clicking jumps straight to it.
 * Steps after the current one are dimmed instead of hidden, so the whole path stays visible.
 */
import { formatStateSet } from '../../utils/formatters.js';

export default function ExecutionTrace({ execution }) {
  const { hasTrace, result, stepIndex, goTo } = execution;
  if (!hasTrace) return null;

  // A DFA (or any run with one state per step) reads best as plain state ids, not "{q0}".
  const plain = result.steps.every((s) => s.activeStates.length === 1);

  return (
    <ol aria-label="Execution trace" className="flex items-stretch gap-1 overflow-x-auto pb-2">
      {result.steps.map((step) => {
        const current = step.index === stepIndex;
        const future = step.index > stepIndex;
        return (
          <li key={step.index} className="flex items-center gap-1">
            {step.index > 0 && (
              <span
                aria-hidden="true"
                className={`font-mono text-xs ${future ? 'text-ink-2/50' : 'text-ink-2'}`}
              >
                {step.consumedSymbol} →
              </span>
            )}
            <button
              type="button"
              onClick={() => goTo(step.index)}
              aria-current={current ? 'step' : undefined}
              aria-label={`Step ${step.index}${step.consumedSymbol ? `, read ${step.consumedSymbol}` : ', start'}, active states ${formatStateSet(step.activeStates)}`}
              className={`whitespace-nowrap rounded-lg border px-3 py-1.5 font-mono text-sm font-semibold transition-colors ${
                current
                  ? 'border-brand bg-brand/15 text-brand ring-2 ring-brand/40'
                  : future
                    ? 'border-line bg-surface text-ink-2 opacity-60 hover:opacity-100'
                    : 'border-line bg-muted text-ink hover:border-brand'
              }`}
            >
              {plain ? step.activeStates[0] : formatStateSet(step.activeStates)}
            </button>
          </li>
        );
      })}
    </ol>
  );
}
