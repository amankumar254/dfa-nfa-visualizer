/**
 * Reset, Previous, Play/Pause, Next and speed (plan section 10, module 9).
 * Button disabling follows the plan: Previous is off at the first step, Next at the last.
 */
import { Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import Button from '../common/Button.jsx';
import { SPEED_OPTIONS } from '../../utils/constants.js';

export default function PlaybackControls({ execution, canRun }) {
  const { hasTrace, atStart, atEnd, playing, speed, setSpeed, reset, previous, next, play, pause } =
    execution;

  return (
    <div role="group" aria-label="Playback controls" className="flex flex-wrap items-center gap-2">
      <Button icon={RotateCcw} onClick={reset} disabled={!hasTrace || (atStart && !playing)}>
        Reset
      </Button>
      <Button icon={SkipBack} onClick={previous} disabled={!hasTrace || atStart}>
        Previous
      </Button>
      {playing ? (
        <Button variant="primary" icon={Pause} onClick={pause} aria-label="Pause playback">
          Pause
        </Button>
      ) : (
        <Button
          variant="primary"
          icon={Play}
          onClick={play}
          disabled={!canRun && !hasTrace}
          aria-label="Play steps automatically"
        >
          Play
        </Button>
      )}
      <Button icon={SkipForward} onClick={next} disabled={!hasTrace || atEnd}>
        Next
      </Button>
      <div className="ml-auto flex items-center gap-2">
        <label htmlFor="speed" className="text-sm font-semibold text-ink-2">
          Speed
        </label>
        <select
          id="speed"
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
          className="rounded-lg border border-line bg-surface px-2 py-1.5 text-sm text-ink"
        >
          {SPEED_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}x
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
