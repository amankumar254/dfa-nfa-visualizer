/**
 * Input string field plus Run, Step mode and Clear (plan section 5.4, bottom panel).
 */
import { Eraser, Play, StepForward } from 'lucide-react';
import Button from '../common/Button.jsx';
import Chip from '../common/Chip.jsx';
import { validateInput } from '../../algorithms/index.js';
import { EPSILON_LABEL } from '../../utils/constants.js';

export default function InputStringForm({ automaton, automatonValid, execution }) {
  const { input, setInput, run, startStepMode, clear } = execution;
  const check = validateInput(automaton, input);
  const blocked = !automatonValid || !check.valid;
  const hintId = 'input-hint';

  const submit = (event) => {
    event.preventDefault();
    if (!blocked) run();
  };

  return (
    <form onSubmit={submit} className="space-y-3">
      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-[14rem] flex-1">
          <label
            htmlFor="input-string"
            className="mb-1 block text-xs font-bold uppercase tracking-wider text-ink-2"
          >
            Input string
          </label>
          <input
            id="input-string"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Type a string, or leave empty for ${EPSILON_LABEL}`}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!check.valid}
            aria-describedby={hintId}
            className={`w-full rounded-lg border bg-surface px-3 py-2 font-mono text-base tracking-widest text-ink placeholder:font-sans placeholder:tracking-normal placeholder:text-ink-2 ${
              check.valid ? 'border-line' : 'border-bad'
            }`}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="submit" variant="primary" icon={Play} disabled={blocked}>
            Run
          </Button>
          <Button icon={StepForward} onClick={startStepMode} disabled={blocked}>
            Step mode
          </Button>
          <Button variant="ghost" icon={Eraser} onClick={clear}>
            Clear
          </Button>
        </div>
      </div>

      <div id={hintId} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
        {!check.valid ? (
          <p role="alert" className="font-medium text-bad">
            {check.errors[0].message}
            {check.errors.length > 1 && ` (${check.errors.length - 1} more)`}
          </p>
        ) : !automatonValid ? (
          <p className="font-medium text-warn">Fix the automaton errors above before running.</p>
        ) : (
          <p className="text-ink-2">
            Alphabet:{' '}
            <span className="inline-flex flex-wrap items-center gap-1 align-middle">
              {automaton.alphabet.map((symbol) => (
                <button
                  key={symbol}
                  type="button"
                  onClick={() => setInput(input + symbol)}
                  aria-label={`Append symbol ${symbol}`}
                  className="rounded-md border border-line bg-muted px-2 py-0.5 font-mono text-xs font-semibold text-ink hover:border-brand"
                >
                  {symbol}
                </button>
              ))}
            </span>
          </p>
        )}
      </div>

      {(automaton.accepts?.length > 0 || automaton.rejects?.length > 0) && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-2">
          <span className="font-semibold">Try:</span>
          {(automaton.accepts ?? []).slice(0, 3).map((s) => (
            <button
              key={`a${s}`}
              type="button"
              onClick={() => setInput(s)}
              aria-label={`Use test string ${s || 'empty'}, expected accepted`}
            >
              <Chip tone="ok" className="cursor-pointer hover:opacity-80">
                ✓ {s === '' ? EPSILON_LABEL : s}
              </Chip>
            </button>
          ))}
          {(automaton.rejects ?? []).slice(0, 3).map((s) => (
            <button
              key={`r${s}`}
              type="button"
              onClick={() => setInput(s)}
              aria-label={`Use test string ${s || 'empty'}, expected rejected`}
            >
              <Chip tone="bad" className="cursor-pointer hover:opacity-80">
                ✗ {s === '' ? EPSILON_LABEL : s}
              </Chip>
            </button>
          ))}
        </div>
      )}
    </form>
  );
}
