/**
 * Holds the automaton shared between the Visualizer, Builder and Examples pages.
 */
import { useCallback, useMemo, useState } from 'react';
import { AutomatonContext } from './automatonContext.js';
import { cloneAutomaton, defaultExample, examples } from '../../data/exampleIndex.js';
import { loadUserAutomata, saveUserAutomata } from '../../services/automatonStorage.js';

export default function AutomatonProvider({ children }) {
  const [current, setCurrent] = useState(defaultExample);
  const [userAutomata, setUserAutomata] = useState(loadUserAutomata);
  const [draft, setDraft] = useState(null);
  const [storageOk, setStorageOk] = useState(true);

  const persist = useCallback((list) => {
    setUserAutomata(list);
    setStorageOk(saveUserAutomata(list));
  }, []);

  const saveUser = useCallback(
    (automaton) => {
      const saved = { ...cloneAutomaton(automaton), isExample: undefined };
      const exists = userAutomata.some((a) => a.id === saved.id);
      persist(
        exists ? userAutomata.map((a) => (a.id === saved.id ? saved : a)) : [...userAutomata, saved]
      );
      return saved;
    },
    [userAutomata, persist]
  );

  const deleteUser = useCallback(
    (id) => {
      persist(userAutomata.filter((a) => a.id !== id));
      setCurrent((c) => (c.id === id ? defaultExample : c));
    },
    [userAutomata, persist]
  );

  const value = useMemo(
    () => ({
      current,
      setCurrent,
      userAutomata,
      saveUser,
      deleteUser,
      allAutomata: [...examples, ...userAutomata],
      draft,
      setDraft,
      storageOk,
    }),
    [current, userAutomata, saveUser, deleteUser, draft, storageOk]
  );

  return <AutomatonContext.Provider value={value}>{children}</AutomatonContext.Provider>;
}
