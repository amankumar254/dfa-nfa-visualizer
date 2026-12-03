/**
 * Legend for the graph (plan section 5.3). Each item pairs a drawn sample with a text label,
 * so meaning never depends on color alone.
 */
const SAMPLE = { fill: 'none', strokeWidth: 2.5 };

function Item({ children, label }) {
  return (
    <li className="flex items-center gap-2">
      <svg width="34" height="22" viewBox="0 0 34 22" aria-hidden="true">
        {children}
      </svg>
      <span>{label}</span>
    </li>
  );
}

export default function StateLegend() {
  return (
    <ul
      className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-xs text-ink-2 sm:grid-cols-3 lg:grid-cols-6"
      aria-label="Graph legend"
    >
      <Item label="Initial state">
        <path d="M1 11 H10" stroke="var(--graph-node-border)" strokeWidth="2.2" />
        <path d="M8 7 L12 11 L8 15 Z" fill="var(--graph-node-border)" />
        <circle cx="23" cy="11" r="8" stroke="var(--graph-node-border)" {...SAMPLE} />
      </Item>
      <Item label="Accepting (double circle)">
        <circle
          cx="17"
          cy="11"
          r="9"
          stroke="var(--graph-node-border)"
          strokeWidth="1.8"
          fill="none"
        />
        <circle
          cx="17"
          cy="11"
          r="5.5"
          stroke="var(--graph-node-border)"
          strokeWidth="1.8"
          fill="none"
        />
      </Item>
      <Item label="Active state">
        <circle
          cx="17"
          cy="11"
          r="8"
          stroke="var(--graph-active)"
          fill="var(--graph-active)"
          fillOpacity="0.2"
          strokeWidth="2.5"
        />
      </Item>
      <Item label="Visited state">
        <circle
          cx="17"
          cy="11"
          r="8"
          stroke="var(--graph-visited)"
          fill="var(--graph-visited)"
          fillOpacity="0.14"
          strokeWidth="2.5"
        />
      </Item>
      <Item label="Transition used">
        <path d="M2 11 H26" stroke="var(--graph-path)" strokeWidth="4" />
        <path d="M24 5 L32 11 L24 17 Z" fill="var(--graph-path)" />
      </Item>
      <Item label="ε-transition (dashed)">
        <path d="M2 11 H26" stroke="var(--graph-edge)" strokeWidth="2" strokeDasharray="5 4" />
        <path d="M24 6 L32 11 L24 16 Z" fill="var(--graph-edge)" />
      </Item>
    </ul>
  );
}
