/**
 * Left-panel control for choosing the automaton type and a predefined or saved automaton.
 */
import { TYPE_LABELS } from '../../utils/constants.js';

const TYPES = ['DFA', 'NFA', 'ENFA'];

export default function AutomatonSelector({ current, allAutomata, onSelect }) {
  const ofType = allAutomata.filter((a) => a.type === current.type);
  const examplesOfType = ofType.filter((a) => a.isExample);
  const mine = ofType.filter((a) => !a.isExample);

  /** Changing the type loads the first automaton of that type. */
  const chooseType = (type) => {
    if (type === current.type) return;
    const first = allAutomata.find((a) => a.type === type);
    if (first) onSelect(first);
  };

  return (
    <div className="space-y-3">
      <div
        role="radiogroup"
        aria-label="Automaton type"
        className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
      >
        {TYPES.map((type) => {
          const selected = type === current.type;
          return (
            <button
              key={type}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => chooseType(type)}
              className={`rounded-md px-2 py-1.5 text-sm font-semibold transition-colors ${
                selected ? 'bg-surface text-brand shadow-sm' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {TYPE_LABELS[type]}
            </button>
          );
        })}
      </div>

      <div>
        <label htmlFor="automaton-select" className="mb-1 block text-xs font-semibold text-ink-2">
          Automaton
        </label>
        <select
          id="automaton-select"
          value={current.id}
          onChange={(e) => onSelect(allAutomata.find((a) => a.id === e.target.value))}
          className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink"
        >
          {examplesOfType.length > 0 && (
            <optgroup label="Examples">
              {examplesOfType.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </optgroup>
          )}
          {mine.length > 0 && (
            <optgroup label="My automata">
              {mine.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </optgroup>
          )}
        </select>
      </div>
      {current.description && <p className="text-sm text-ink-2">{current.description}</p>}
    </div>
  );
}
