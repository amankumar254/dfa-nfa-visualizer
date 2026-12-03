import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { act, fireEvent, render, renderHook, screen } from '@testing-library/react';
import PlaybackControls from '../../src/components/visualizer/PlaybackControls.jsx';
import { useExecution } from '../../src/hooks/useExecution.js';
import { examples } from '../../src/data/exampleIndex.js';

const dfa = examples.find((e) => e.id === 'dfa-ending-01');

describe('useExecution', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const setup = (input = '101') => {
    const hook = renderHook(() => useExecution(dfa));
    act(() => hook.result.current.setInput(input));
    return hook;
  };

  it('Run jumps to the final step with the correct result', () => {
    const { result } = setup('101');
    act(() => result.current.run());
    expect(result.current.stepIndex).toBe(3);
    expect(result.current.result.accepted).toBe(true);
    expect(result.current.atEnd).toBe(true);
  });

  it('Step mode stays on the first step; Next and Previous move deterministically', () => {
    const { result } = setup('101');
    act(() => result.current.startStepMode());
    expect(result.current.stepIndex).toBe(0);
    expect(result.current.atStart).toBe(true);
    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.stepIndex).toBe(2);
    act(() => result.current.previous());
    expect(result.current.stepIndex).toBe(1);
  });

  it('never moves outside the trace', () => {
    const { result } = setup('1');
    act(() => result.current.startStepMode());
    act(() => result.current.previous());
    expect(result.current.stepIndex).toBe(0);
    act(() => result.current.next());
    act(() => result.current.next());
    act(() => result.current.next());
    expect(result.current.stepIndex).toBe(1);
  });

  it('Play advances on a timer and stops at the end', () => {
    const { result } = setup('101');
    act(() => result.current.startStepMode());
    act(() => result.current.play());
    expect(result.current.playing).toBe(true);
    act(() => vi.advanceTimersByTime(1100));
    expect(result.current.stepIndex).toBe(1);
    // One tick per act(): React must re-render between ticks, as it does in a real browser.
    for (let i = 0; i < 5; i += 1) act(() => vi.advanceTimersByTime(1100));
    expect(result.current.stepIndex).toBe(3);
    expect(result.current.playing).toBe(false);
  });

  it('Pause stops future steps immediately', () => {
    const { result } = setup('101');
    act(() => result.current.startStepMode());
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(1100));
    act(() => result.current.pause());
    act(() => vi.advanceTimersByTime(10000));
    expect(result.current.stepIndex).toBe(1);
  });

  it('a manual step pauses playback', () => {
    const { result } = setup('101');
    act(() => result.current.startStepMode());
    act(() => result.current.play());
    act(() => result.current.next());
    expect(result.current.playing).toBe(false);
  });

  it('Reset returns to the first step and cancels playback', () => {
    const { result } = setup('101');
    act(() => result.current.startStepMode());
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(1100));
    act(() => vi.advanceTimersByTime(1100));
    act(() => result.current.reset());
    expect(result.current.stepIndex).toBe(0);
    expect(result.current.playing).toBe(false);
  });

  it('editing the input invalidates the old trace', () => {
    const { result } = setup('101');
    act(() => result.current.run());
    expect(result.current.result).not.toBeNull();
    act(() => result.current.setInput('1011'));
    expect(result.current.result).toBeNull();
    expect(result.current.stepIndex).toBe(0);
  });

  it('reports an invalid symbol instead of running', () => {
    const { result } = setup('10x');
    act(() => result.current.run());
    expect(result.current.result.status).toBe('error');
    expect(result.current.hasTrace).toBe(false);
  });

  it('Speed changes the delay between steps', () => {
    const { result } = setup('101');
    act(() => result.current.startStepMode());
    act(() => result.current.setSpeed(2));
    act(() => result.current.play());
    act(() => vi.advanceTimersByTime(560));
    expect(result.current.stepIndex).toBe(1);
  });
});

describe('PlaybackControls', () => {
  const base = {
    hasTrace: true,
    atStart: true,
    atEnd: false,
    playing: false,
    speed: 1,
    setSpeed: () => {},
    reset: vi.fn(),
    previous: vi.fn(),
    next: vi.fn(),
    play: vi.fn(),
    pause: vi.fn(),
  };

  it('disables Previous at the first step and Next at the last', () => {
    const { rerender } = render(<PlaybackControls execution={base} canRun />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled();
    rerender(<PlaybackControls execution={{ ...base, atStart: false, atEnd: true }} canRun />);
    expect(screen.getByRole('button', { name: 'Previous' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled();
  });

  it('shows Pause while playing and calls the handlers', () => {
    const { rerender } = render(<PlaybackControls execution={base} canRun />);
    fireEvent.click(screen.getByRole('button', { name: 'Play steps automatically' }));
    expect(base.play).toHaveBeenCalled();
    rerender(<PlaybackControls execution={{ ...base, playing: true }} canRun />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause playback' }));
    expect(base.pause).toHaveBeenCalled();
  });
});
