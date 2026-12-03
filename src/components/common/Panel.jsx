/** Standard bordered surface used for every workspace section. */
export default function Panel({
  title,
  actions,
  children,
  className = '',
  bodyClassName = 'p-4',
  as: Tag = 'section',
  ...rest
}) {
  return (
    <Tag className={`themed rounded-xl border border-line bg-surface ${className}`} {...rest}>
      {(title || actions) && (
        <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
          {title && (
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-2">{title}</h2>
          )}
          {actions}
        </header>
      )}
      <div className={bodyClassName}>{children}</div>
    </Tag>
  );
}
