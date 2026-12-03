/**
 * Progress bar and input "tape". Consumed symbols are filled, the latest one is outlined, and
 * the rest are plain, so progress is readable without relying on color alone.
 */
import { toSymbols } from '../../utils/formatters.js';
import { EPSILON_LABEL } from '../../utils/constants.js';

export default function ProgressIndicator({ execution }) {
  const { result, hasTrace, stepIndex, lastIndex, currentStep } = execution;
  if (!hasTrace) return null;

  const symbols = toSymbols(result.input);
  const consumed = currentStep.consumedCount;
  const percent = lastIndex === 0 ? 100 : Math.round((stepIndex / lastIndex) * 100);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-semibold text-ink">
          Step {stepIndex} / {lastIndex}
        </span>
        <span className="text-ink-2">
          {consumed} of {symbols.length} symbols read
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Execution progress"
        aria-valuemin={0}
        aria-valuemax={lastIndex}
        aria-valuenow={stepIndex}
        aria-valuetext={`Step ${stepIndex} of ${lastIndex}`}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div
          className="h-full rounded-full bg-brand transition-[width] duration-200"
          style={{ width: `${percent}%` }}
        />
      </div>
      <ol aria-label="Input tape" className="flex flex-wrap gap-1.5">
        {symbols.length === 0 && (
          <li className="rounded-md border border-dashed border-line px-2.5 py-1 font-mono text-sm text-ink-2">
            {EPSILON_LABEL} (empty input)
          </li>
        )}
        {symbols.map((symbol, i) => {
          const done = i < consumed;
          const latest = i === consumed - 1;
          const upcoming = i === consumed;
          return (
            <li
              key={i}
              aria-label={`${symbol}, ${done ? 'read' : 'not read yet'}`}
              className={`min-w-8 rounded-md border px-2.5 py-1 text-center font-mono text-base font-bold ${
                done ? 'border-brand/50 bg-brand/15 text-brand' : 'border-line bg-surface text-ink'
              } ${latest ? 'ring-2 ring-brand' : ''} ${upcoming ? 'border-dashed border-ink-2' : ''}`}
            >
              {symbol}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
