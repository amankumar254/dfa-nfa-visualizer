/**
 * Panel that is always open on desktop and becomes a collapsible drawer on smaller screens
 * (plan section 5.4, responsive behavior).
 */
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import Panel from './Panel.jsx';

export default function CollapsiblePanel({ title, children, defaultOpen = false, className = '' }) {
  const isDesktop = useMediaQuery('(min-width: 1024px)');
  const [open, setOpen] = useState(defaultOpen);

  if (isDesktop) {
    return (
      <Panel title={title} className={className}>
        {children}
      </Panel>
    );
  }

  const id = `drawer-${title.replace(/\s+/g, '-').toLowerCase()}`;
  return (
    <section className={`themed rounded-xl border border-line bg-surface ${className}`}>
      <h2>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left text-xs font-bold uppercase tracking-wider text-ink-2"
        >
          {title}
          <ChevronDown
            size={18}
            aria-hidden="true"
            className={`transition-transform ${open ? 'rotate-180' : ''}`}
          />
        </button>
      </h2>
      {open && (
        <div id={id} className="border-t border-line p-4">
          {children}
        </div>
      )}
    </section>
  );
}
