import { createContext, useContext } from 'react';

/**
 * Shape:
 * {
 *   current,            automaton shown in the visualizer
 *   setCurrent(a),
 *   userAutomata,       saved custom automata
 *   saveUser(a), deleteUser(id),
 *   allAutomata,        examples + user automata
 *   draft, setDraft(a), automaton being edited in the builder (kept across page changes)
 *   storageOk           false when LocalStorage rejected the last save
 * }
 */
export const AutomatonContext = createContext(null);

export function useAutomata() {
  const ctx = useContext(AutomatonContext);
  if (!ctx) throw new Error('useAutomata must be used inside AutomatonProvider');
  return ctx;
}
