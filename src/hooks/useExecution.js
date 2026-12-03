/**
 * Single source of truth for one visualizer session: the input string, the computed trace
 * and the selected step (plan section 10, module 9).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { simulate } from '../algorithms/index.js';
import { usePlayback } from './usePlayback.js';
import { BASE_STEP_DELAY_MS } from '../utils/constants.js';

/**
 * @param {Object} automaton - The automaton currently shown in the visualizer.
 */
export function useExecution(automaton) {
  const [input, setInputRaw] = useState('');
  const [result, setResult] = useState(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [speed, setSpeed] = useState(1);

  const hasTrace = Boolean(result && result.steps.length > 0 && result.status !== 'error');
  const lastIndex = hasTrace ? result.steps.length - 1 : 0;

  const advance = useCallback(() => setStepIndex((i) => i + 1), []);
  const { playing, start, pause } = usePlayback({
    stepIndex,
    lastIndex,
    delayMs: BASE_STEP_DELAY_MS / speed,
    onAdvance: advance,
  });

  // A different automaton makes the old trace meaningless, so drop it (no stale results).
  useEffect(() => {
    setResult(null);
    setStepIndex(0);
    pause();
  }, [automaton, pause]);

  const setInput = useCallback(
    (value) => {
      setInputRaw(value);
      // Editing the input also invalidates the previous trace.
      setResult(null);
      setStepIndex(0);
      pause();
    },
    [pause]
  );

  /** Computes the trace. Returns it so callers can act on the fresh value immediately. */
  const compute = useCallback(() => {
    const next = simulate(automaton, input);
    setResult(next);
    return next;
  }, [automaton, input]);

  /** Run: calculate the full trace and jump to the final result. */
  const run = useCallback(() => {
    pause();
    const next = compute();
    setStepIndex(next.steps.length > 0 ? next.steps.length - 1 : 0);
  }, [compute, pause]);

  /** Step mode: calculate the trace but stay on the initial step. */
  const startStepMode = useCallback(() => {
    pause();
    compute();
    setStepIndex(0);
  }, [compute, pause]);

  const next = useCallback(() => {
    pause();
    setStepIndex((i) => Math.min(i + 1, lastIndex));
  }, [lastIndex, pause]);

  const previous = useCallback(() => {
    pause();
    setStepIndex((i) => Math.max(i - 1, 0));
  }, [pause]);

  const goTo = useCallback(
    (index) => {
      pause();
      setStepIndex(Math.max(0, Math.min(index, lastIndex)));
    },
    [lastIndex, pause]
  );

  /** Reset: back to the initial step, and cancel any active playback. */
  const reset = useCallback(() => {
    pause();
    setStepIndex(0);
  }, [pause]);

  /** Clear: forget the input and the result. */
  const clear = useCallback(() => {
    pause();
    setInputRaw('');
    setResult(null);
    setStepIndex(0);
  }, [pause]);

  /** Play: compute a trace first if needed, restart from the beginning when at the end. */
  const play = useCallback(() => {
    let active = result;
    if (!hasTrace) {
      active = compute();
      if (active.status === 'error') return;
      setStepIndex(0);
    } else if (stepIndex >= lastIndex) {
      setStepIndex(0);
    }
    if (active && active.steps.length > 1) start();
  }, [result, hasTrace, compute, stepIndex, lastIndex, start]);

  return useMemo(
    () => ({
      input,
      setInput,
      result,
      stepIndex,
      lastIndex,
      hasTrace,
      currentStep: hasTrace ? result.steps[stepIndex] : null,
      atStart: stepIndex <= 0,
      atEnd: stepIndex >= lastIndex,
      speed,
      setSpeed,
      playing,
      run,
      startStepMode,
      next,
      previous,
      goTo,
      reset,
      clear,
      play,
      pause,
    }),
    [
      input,
      setInput,
      result,
      stepIndex,
      lastIndex,
      hasTrace,
      speed,
      playing,
      run,
      startStepMode,
      next,
      previous,
      goTo,
      reset,
      clear,
      play,
      pause,
    ]
  );
}
