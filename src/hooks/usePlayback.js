/**
 * Auto-play timer for the step player (plan section 10, module 9).
 */
import { useCallback, useEffect, useState } from 'react';

/**
 * Advances one step at a time while `playing` is true.
 *
 * Why a self-rescheduling timeout instead of setInterval: each effect run owns exactly one
 * timer, and the cleanup cancels it before the next run or on unmount. So two timers can never
 * run at once, pausing takes effect immediately, and changing speed just reschedules.
 *
 * @param {Object} options
 * @param {number} options.stepIndex - Current step.
 * @param {number} options.lastIndex - Index of the final step.
 * @param {number} options.delayMs - Delay between steps.
 * @param {() => void} options.onAdvance - Called to move to the next step.
 * @returns {{playing: boolean, start: () => void, pause: () => void}}
 */
export function usePlayback({ stepIndex, lastIndex, delayMs, onAdvance }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    if (stepIndex >= lastIndex) {
      // Reached the end: stop automatically.
      setPlaying(false);
      return undefined;
    }
    const timer = setTimeout(onAdvance, delayMs);
    return () => clearTimeout(timer);
  }, [playing, stepIndex, lastIndex, delayMs, onAdvance]);

  const start = useCallback(() => setPlaying(true), []);
  const pause = useCallback(() => setPlaying(false), []);
  return { playing, start, pause };
}
