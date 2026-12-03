import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../common/Button.jsx';
import IconButton from '../common/IconButton.jsx';
import { EPSILON, EPSILON_LABEL } from '../../utils/constants.js';

const EPS_VALUE = '__eps__';
const toSymbol = (value) => (value === EPS_VALUE ? EPSILON : value);
const toValue = (symbol) => (symbol === EPSILON ? EPS_VALUE : symbol);

const selectClass =
  'w-full min-w-0 rounded-lg border border-line bg-surface px-2 py-1.5 font-mono text-sm text-ink';

/**
 * Form based transition editor: add, edit and delete transitions.
 * ε is offered only for an ε-NFA, as the plan requires.
 */
export default function TransitionEditor({ automaton, onAdd, onUpdate, onDelete }) {
  const { states, alphabet, type, transitions } = automaton;
  const symbols = [...alphabet, ...(type === 'ENFA' ? [EPSILON] : [])];
  const [form, setForm] = useState({ from: '', symbol: '', to: '' });

  const ready = states.length > 0 && symbols.length > 0;
  const from = form.from || states[0]?.id || '';
  const to = form.to || states[0]?.id || '';
  const symbol = form.symbol === '' ? toValue(symbols[0]) : form.symbol;

  const submit = (event) => {
    event.preventDefault();
    if (!ready) return;
    onAdd({ from, to, symbol: toSymbol(symbol) });
  };

  const options = (list) =>
    list.map((s) => (
      <option key={String(toValue(s))} value={toValue(s)}>
        {s === EPSILON ? EPSILON_LABEL : s}
      </option>
    ));
  const stateOptions = states.map((s) => (
    <option key={s.id} value={s.id}>
      {s.id}
    </option>
  ));

  return (
    <div>
      <form onSubmit={submit} className="grid grid-cols-[1fr_1fr_1fr_auto] items-end gap-2">
        <div>
          <label htmlFor="t-from" className="mb-1 block text-xs font-semibold text-ink-2">
            From
          </label>
          <select
            id="t-from"
            value={from}
            onChange={(e) => setForm({ ...form, from: e.target.value })}
            className={selectClass}
          >
            {stateOptions}
          </select>
        </div>
        <div>
          <label htmlFor="t-symbol" className="mb-1 block text-xs font-semibold text-ink-2">
            On
          </label>
          <select
            id="t-symbol"
            value={symbol}
            onChange={(e) => setForm({ ...form, symbol: e.target.value })}
            className={selectClass}
          >
            {options(symbols)}
          </select>
        </div>
        <div>
          <label htmlFor="t-to" className="mb-1 block text-xs font-semibold text-ink-2">
            To
          </label>
          <select
            id="t-to"
            value={to}
            onChange={(e) => setForm({ ...form, to: e.target.value })}
            className={selectClass}
          >
            {stateOptions}
          </select>
        </div>
        <Button type="submit" icon={Plus} disabled={!ready}>
          Add
        </Button>
      </form>
      {!ready && (
        <p className="mt-2 text-xs text-ink-2">
          Add at least one state and one alphabet symbol first.
        </p>
      )}

      <ul className="mt-3 max-h-72 space-y-1.5 overflow-y-auto pr-1" aria-label="Transitions">
        {transitions.length === 0 && <li className="text-sm text-ink-2">No transitions yet.</li>}
        {transitions.map((t) => (
          <li key={t.id} className="grid grid-cols-[1fr_1fr_1fr_auto] items-center gap-2">
            <select
              aria-label={`Source of ${t.id}`}
              value={t.from}
              onChange={(e) => onUpdate(t.id, { from: e.target.value })}
              className={selectClass}
            >
              {stateOptions}
            </select>
            <select
              aria-label={`Symbol of ${t.id}`}
              value={toValue(t.symbol)}
              onChange={(e) => onUpdate(t.id, { symbol: toSymbol(e.target.value) })}
              className={selectClass}
            >
              {/* Keep a symbol that left the alphabet selectable, so the error stays visible. */}
              {symbols.includes(t.symbol) ? null : (
                <option value={toValue(t.symbol)}>
                  {t.symbol === EPSILON ? EPSILON_LABEL : t.symbol} (invalid)
                </option>
              )}
              {options(symbols)}
            </select>
            <select
              aria-label={`Destination of ${t.id}`}
              value={t.to}
              onChange={(e) => onUpdate(t.id, { to: e.target.value })}
              className={selectClass}
            >
              {stateOptions}
            </select>
            <IconButton
              icon={Trash2}
              label={`Delete transition ${t.from} to ${t.to} on ${t.symbol === EPSILON ? EPSILON_LABEL : t.symbol}`}
              onClick={() => onDelete(t.id)}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
