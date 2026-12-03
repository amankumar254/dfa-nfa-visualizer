/** Friendly placeholder used when there is nothing to show yet. */
export default function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
      {Icon && (
        <span className="mb-1 inline-flex size-11 items-center justify-center rounded-full bg-muted text-brand">
          <Icon size={22} aria-hidden="true" />
        </span>
      )}
      <p className="text-sm font-semibold text-ink">{title}</p>
      {children && <p className="max-w-sm text-sm text-ink-2">{children}</p>}
      {action}
    </div>
  );
}
