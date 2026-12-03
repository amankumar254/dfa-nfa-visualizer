/** Small pill used for state ids, symbols and statuses. */
const TONES = {
  neutral: 'bg-muted text-ink border-line',
  brand: 'bg-brand/15 text-brand border-brand/40',
  ok: 'bg-ok/15 text-ok border-ok/40',
  bad: 'bg-bad/15 text-bad border-bad/40',
  warn: 'bg-warn/15 text-warn border-warn/40',
};

export default function Chip({ tone = 'neutral', children, className = '', ...rest }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-mono text-xs font-semibold ${TONES[tone]} ${className}`}
      {...rest}
    >
      {children}
    </span>
  );
}
