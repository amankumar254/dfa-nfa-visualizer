/**
 * Transition table: the text equivalent of the state diagram (plan section 17).
 * Textbook notation: "→" marks the initial state and "*" marks accepting states, and both are
 * also announced to screen readers.
 */
import { EPSILON, EPSILON_LABEL } from '../../utils/constants.js';
import { formatStateSet } from '../../utils/formatters.js';

export default function TransitionTable({ automaton, activeStates = [] }) {
  const accepting = new Set(automaton.acceptingStates);
  const active = new Set(activeStates);
  const columns = [...automaton.alphabet, ...(automaton.type === 'ENFA' ? [EPSILON] : [])];

  const targets = (stateId, symbol) =>
    automaton.transitions.filter((t) => t.from === stateId && t.symbol === symbol).map((t) => t.to);

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[16rem] border-collapse text-sm">
        <caption className="sr-only">Transition table of {automaton.name}</caption>
        <thead>
          <tr className="text-left text-xs uppercase tracking-wider text-ink-2">
            <th scope="col" className="border-b border-line px-3 py-2">
              δ
            </th>
            {columns.map((symbol) => (
              <th
                key={String(symbol)}
                scope="col"
                className="border-b border-line px-3 py-2 font-mono"
              >
                {symbol === EPSILON ? EPSILON_LABEL : symbol}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {automaton.states.map((state) => (
            <tr key={state.id} className={active.has(state.id) ? 'bg-brand/10' : ''}>
              <th
                scope="row"
                className="border-b border-line px-3 py-2 text-left font-mono font-semibold"
              >
                {state.id === automaton.initialState && (
                  <>
                    <span aria-hidden="true">→ </span>
                    <span className="sr-only">start state </span>
                  </>
                )}
                {accepting.has(state.id) && (
                  <>
                    <span aria-hidden="true">* </span>
                    <span className="sr-only">accepting state </span>
                  </>
                )}
                {state.id}
              </th>
              {columns.map((symbol) => {
                const to = targets(state.id, symbol);
                const missing = to.length === 0 && automaton.type === 'DFA';
                return (
                  <td key={String(symbol)} className="border-b border-line px-3 py-2 font-mono">
                    {to.length === 0 ? (
                      <span
                        className={missing ? 'text-warn' : 'text-ink-2'}
                        title={missing ? 'Missing DFA transition' : 'No transition'}
                      >
                        {missing ? 'missing' : '∅'}
                      </span>
                    ) : automaton.type === 'DFA' ? (
                      to[0]
                    ) : (
                      formatStateSet(to)
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
