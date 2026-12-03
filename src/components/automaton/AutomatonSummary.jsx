import { TYPE_LABELS } from '../../utils/constants.js';
import Chip from '../common/Chip.jsx';

/** Formal 5-tuple summary of the selected automaton (plan section 6). */
export default function AutomatonSummary({ automaton }) {
  const rows = [
    [
      'Type',
      <Chip key="t" tone="brand">
        {TYPE_LABELS[automaton.type] ?? automaton.type}
      </Chip>,
    ],
    ['States Q', `{${automaton.states.map((s) => s.id).join(', ')}}`],
    ['Alphabet Σ', `{${automaton.alphabet.join(', ')}}`],
    ['Initial q₀', automaton.initialState || 'none'],
    [
      'Accepting F',
      automaton.acceptingStates.length ? `{${automaton.acceptingStates.join(', ')}}` : '∅',
    ],
    ['Transitions', String(automaton.transitions.length)],
  ];
  return (
    <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
      {rows.map(([term, value]) => (
        <div key={term} className="contents">
          <dt className="text-ink-2">{term}</dt>
          <dd className="break-words font-mono text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
