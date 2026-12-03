/**
 * Text button with an optional leading icon. `variant` controls emphasis:
 * primary (one main action per area), secondary, ghost, danger.
 */
const VARIANTS = {
  primary: 'bg-brand text-brand-contrast hover:opacity-90 border-transparent',
  secondary: 'bg-surface text-ink border-line hover:bg-muted',
  ghost: 'bg-transparent text-ink-2 border-transparent hover:bg-muted hover:text-ink',
  danger: 'bg-surface text-bad border-line hover:bg-muted',
};

export default function Button({
  variant = 'secondary',
  icon: Icon,
  children,
  className = '',
  type = 'button',
  ...rest
}) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-9 items-center justify-center gap-2 rounded-lg border px-3.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}
