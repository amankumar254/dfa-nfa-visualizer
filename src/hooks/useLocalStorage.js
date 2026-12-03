/**
 * useState that is mirrored to LocalStorage. Reads and writes never throw, so private
 * browsing, a full quota or malformed stored JSON cannot crash the application.
 */
import { useCallback, useState } from 'react';

/**
 * @template T
 * @param {string} key - Versioned storage key.
 * @param {T} initialValue - Used when nothing valid is stored.
 * @param {(value: unknown) => boolean} [isValid] - Optional guard for stored values.
 * @returns {[T, (value: T) => void]}
 */
export function useLocalStorage(key, initialValue, isValid = () => true) {
  const [value, setValue] = useState(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored === null) return initialValue;
      const parsed = JSON.parse(stored);
      return isValid(parsed) ? parsed : initialValue;
    } catch {
      return initialValue;
    }
  });

  const update = useCallback(
    (next) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage unavailable: keep working with the in-memory value.
      }
    },
    [key]
  );

  return [value, update];
}
