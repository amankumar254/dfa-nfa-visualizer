/** Checkbox list for marking accepting (final) states. */
export default function AcceptingStatesEditor({ states, accepting, onToggle }) {
  return (
    <fieldset>
      <legend className="mb-1 text-xs font-semibold text-ink-2">Accepting states</legend>
      <div className="flex flex-wrap gap-2">
        {states.map((s) => (
          <label
            key={s.id}
            className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-line bg-surface px-3 py-1.5 font-mono text-sm text-ink has-[:checked]:border-brand has-[:checked]:bg-brand/10"
          >
            <input
              type="checkbox"
              checked={accepting.includes(s.id)}
              onChange={() => onToggle(s.id)}
              className="size-4 accent-[var(--primary)]"
            />
            {s.id}
          </label>
        ))}
        {states.length === 0 && <p className="text-sm text-ink-2">Add a state first.</p>}
      </div>
    </fieldset>
  );
}
