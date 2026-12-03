/**
 * Final result and explanation. Acceptance is shown with an icon AND a word, never color alone.
 * The region is a polite live region so screen readers announce changes.
 */
import { CircleCheck, CircleX, Info, TriangleAlert } from 'lucide-react';
import { titleForError } from '../../utils/errorMessages.js';

export default function ResultBanner({ execution }) {
  const { result, hasTrace, stepIndex, lastIndex } = execution;

  let content;
  if (!result) {
    content = (
      <Banner tone="neutral" icon={Info} title="Ready">
        Enter a string and press Run to see the result, or Step mode to walk through it.
      </Banner>
    );
  } else if (result.status === 'error') {
    content = (
      <Banner tone="warn" icon={TriangleAlert} title="Cannot run">
        <ul className="list-disc space-y-0.5 pl-5">
          {result.errors.slice(0, 5).map((e, i) => (
            <li key={i}>
              <span className="font-semibold">{titleForError(e.code)}:</span> {e.message}
            </li>
          ))}
        </ul>
        {result.errors.length > 5 && <p className="mt-1">…and {result.errors.length - 5} more.</p>}
      </Banner>
    );
  } else if (hasTrace && stepIndex < lastIndex) {
    content = (
      <Banner tone="neutral" icon={Info} title={`Processing: step ${stepIndex} of ${lastIndex}`}>
        The result is decided after the whole input is consumed. Press Next, Play or Run to reach
        it.
      </Banner>
    );
  } else if (result.accepted) {
    content = (
      <Banner tone="ok" icon={CircleCheck} title="ACCEPTED">
        {result.summary}
      </Banner>
    );
  } else {
    content = (
      <Banner tone="bad" icon={CircleX} title="REJECTED">
        {result.summary}
      </Banner>
    );
  }

  return (
    <div role="status" aria-live="polite">
      {content}
    </div>
  );
}

const TONES = {
  neutral: 'border-line bg-muted text-ink',
  ok: 'border-ok/50 bg-ok/10 text-ink',
  bad: 'border-bad/50 bg-bad/10 text-ink',
  warn: 'border-warn/50 bg-warn/10 text-ink',
};
const ICON_TONES = { neutral: 'text-ink-2', ok: 'text-ok', bad: 'text-bad', warn: 'text-warn' };

function Banner({ tone, icon: Icon, title, children }) {
  return (
    <div className={`flex gap-3 rounded-xl border p-4 ${TONES[tone]}`}>
      <Icon size={22} aria-hidden="true" className={`mt-0.5 shrink-0 ${ICON_TONES[tone]}`} />
      <div className="min-w-0 text-sm">
        <p className={`text-base font-extrabold tracking-wide ${ICON_TONES[tone]}`}>{title}</p>
        <div className="mt-1 text-ink">{children}</div>
      </div>
    </div>
  );
}
