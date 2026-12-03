/**
 * Icon-only button. `label` becomes the accessible name and the tooltip text.
 */
import Tooltip from './Tooltip.jsx';

export default function IconButton({ icon: Icon, label, active = false, className = '', ...rest }) {
  return (
    <Tooltip text={label}>
      <button
        type="button"
        aria-label={label}
        className={`inline-flex size-9 items-center justify-center rounded-lg border border-line transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-45 ${
          active ? 'bg-muted text-brand' : 'bg-surface text-ink'
        } ${className}`}
        {...rest}
      >
        <Icon size={18} aria-hidden="true" />
      </button>
    </Tooltip>
  );
}
