import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import Button from '../common/Button.jsx';
import IconButton from '../common/IconButton.jsx';

/**
 * Lists states with rename and delete, and an Add state button.
 * Renaming changes the state id everywhere it is referenced (handled by the parent).
 */
export default function StatePropertiesPanel({ states, onAdd, onRename, onDelete }) {
  return (
    <div>
      <ul className="space-y-2" aria-label="States">
        {states.map((state) => (
          <StateRow
            key={state.id}
            state={state}
            states={states}
            onRename={onRename}
            onDelete={onDelete}
          />
        ))}
      </ul>
      <Button icon={Plus} onClick={onAdd} className="mt-3">
        Add state
      </Button>
    </div>
  );
}

function StateRow({ state, states, onRename, onDelete }) {
  const [draft, setDraft] = useState(state.id);
  const [error, setError] = useState('');

  const commit = () => {
    const next = draft.trim();
    if (next === state.id) return setError('');
    if (!next) return setError('Name cannot be empty.');
    if (states.some((s) => s.id === next)) return setError(`"${next}" is already used.`);
    setError('');
    onRename(state.id, next);
  };

  return (
    <li>
      <div className="flex items-center gap-2">
        <label htmlFor={`state-${state.id}`} className="sr-only">
          Name of state {state.id}
        </label>
        <input
          id={`state-${state.id}`}
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            setError('');
          }}
          onBlur={commit}
          onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), commit())}
          maxLength={20}
          aria-invalid={Boolean(error)}
          className={`min-w-0 flex-1 rounded-lg border bg-surface px-3 py-1.5 font-mono text-sm text-ink ${error ? 'border-bad' : 'border-line'}`}
        />
        <IconButton
          icon={Trash2}
          label={`Delete state ${state.id}`}
          onClick={() => onDelete(state.id)}
        />
      </div>
      {error && (
        <p role="alert" className="mt-1 text-xs font-medium text-bad">
          {error}
        </p>
      )}
    </li>
  );
}
