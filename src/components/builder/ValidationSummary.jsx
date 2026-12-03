/**
 * Summary of validation errors (plan section 6.5): shown near the controls that caused them
 * and as one list, so invalid automata are never silently ignored.
 */
import { CircleCheck, TriangleAlert } from 'lucide-react';
import { titleForError } from '../../utils/errorMessages.js';

export default function ValidationSummary({
  errors,
  showValid = false,
  validMessage = 'The automaton is valid.',
}) {
  if (errors.length === 0) {
    return showValid ? (
      <p
        role="status"
        className="flex items-center gap-2 rounded-lg border border-ok/40 bg-ok/10 px-3 py-2 text-sm font-medium text-ink"
      >
        <CircleCheck size={18} aria-hidden="true" className="shrink-0 text-ok" />
        {validMessage}
      </p>
    ) : null;
  }

  return (
    <div
      role="alert"
      className="rounded-lg border border-bad/50 bg-bad/10 px-3 py-2.5 text-sm text-ink"
    >
      <p className="flex items-center gap-2 font-bold text-bad">
        <TriangleAlert size={18} aria-hidden="true" />
        {errors.length} {errors.length === 1 ? 'problem' : 'problems'} to fix
      </p>
      <ul className="mt-1.5 list-disc space-y-1 pl-6">
        {errors.slice(0, 8).map((error, i) => (
          <li key={`${error.code}-${i}`}>
            <span className="font-semibold">{titleForError(error.code)}:</span> {error.message}
          </li>
        ))}
      </ul>
      {errors.length > 8 && <p className="mt-1 pl-1">…and {errors.length - 8} more.</p>}
    </div>
  );
}
