/** Chooses the single initial state. */
export default function InitialStateSelector({ states, value, onChange }) {
  return (
    <div>
      <label htmlFor="initial-state" className="mb-1 block text-xs font-semibold text-ink-2">
        Initial state
      </label>
      <select
        id="initial-state"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-lg border border-line bg-surface px-3 py-2 font-mono text-sm text-ink"
      >
        {!states.some((s) => s.id === value) && <option value="">Choose a state</option>}
        {states.map((s) => (
          <option key={s.id} value={s.id}>
            {s.id}
          </option>
        ))}
      </select>
    </div>
  );
}
