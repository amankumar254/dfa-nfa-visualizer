import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import Button from '../common/Button.jsx';

/** Adds and removes alphabet symbols. Each symbol must be exactly one character. */
export default function AlphabetEditor({ alphabet, onChange }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const add = (event) => {
    event.preventDefault();
    const symbol = value;
    if (Array.from(symbol).length !== 1 || /\s/.test(symbol)) {
      setError('Enter exactly one non-space character.');
      return;
    }
    if (alphabet.includes(symbol)) {
      setError(`"${symbol}" is already in the alphabet.`);
      return;
    }
    onChange([...alphabet, symbol]);
    setValue('');
    setError('');
  };

  return (
    <div>
      <form onSubmit={add} className="flex items-start gap-2">
        <div className="flex-1">
          <label htmlFor="alphabet-input" className="sr-only">
            New alphabet symbol
          </label>
          <input
            id="alphabet-input"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError('');
            }}
            maxLength={2}
            placeholder="Symbol, e.g. 0"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'alphabet-error' : undefined}
            className={`w-full rounded-lg border bg-surface px-3 py-2 font-mono text-sm text-ink ${error ? 'border-bad' : 'border-line'}`}
          />
          {error && (
            <p id="alphabet-error" role="alert" className="mt-1 text-xs font-medium text-bad">
              {error}
            </p>
          )}
        </div>
        <Button type="submit" icon={Plus}>
          Add
        </Button>
      </form>
      <ul className="mt-2 flex flex-wrap gap-1.5" aria-label="Alphabet">
        {alphabet.length === 0 && <li className="text-sm text-ink-2">No symbols yet.</li>}
        {alphabet.map((symbol) => (
          <li
            key={symbol}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-muted py-0.5 pl-2.5 pr-1 font-mono text-sm font-semibold text-ink"
          >
            {symbol}
            <button
              type="button"
              onClick={() => onChange(alphabet.filter((s) => s !== symbol))}
              aria-label={`Remove symbol ${symbol}`}
              className="inline-flex size-5 items-center justify-center rounded text-ink-2 hover:bg-line hover:text-bad"
            >
              <X size={13} aria-hidden="true" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
