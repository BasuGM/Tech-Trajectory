"use client";

import type { PlaybackSnapshot } from "@/playback/types";

const SPEEDS = [0.25, 0.5, 1, 2, 5];

export function PlayerBar({
  snapshot,
  times,
  onPlay,
  onPause,
  onReplay,
  onStep,
  onSeekIndex,
  onSpeed,
  onRange,
  onCinema,
  compact = false,
}: {
  snapshot: PlaybackSnapshot;
  times: number[];
  onPlay: () => void;
  onPause: () => void;
  onReplay: () => void;
  onStep: (delta: number) => void;
  onSeekIndex: (index: number) => void;
  onSpeed: (speed: number) => void;
  onRange: (start: number, end: number) => void;
  onCinema?: () => void;
  compact?: boolean;
}) {
  return (
    <div className="player-bar">
      <div className="player-row">
        <button className="btn-play" type="button" onClick={snapshot.playing ? onPause : onPlay} aria-label={snapshot.playing ? "Pause" : "Play"}>
          {snapshot.playing ? "Pause" : "Play"}
        </button>
        <button className="btn-secondary" type="button" onClick={onReplay}>
          Replay
        </button>
        <button className="btn-secondary" type="button" onClick={() => onStep(-1)} aria-label="Previous observation">
          Prev
        </button>
        <button className="btn-secondary" type="button" onClick={() => onStep(1)} aria-label="Next observation">
          Next
        </button>
        {onCinema ? (
          <button className="btn-secondary" type="button" onClick={onCinema}>
            Cinema
          </button>
        ) : null}
        <label className="player-speed">
          Speed
          <select value={snapshot.speed} onChange={(event) => onSpeed(Number(event.target.value))}>
            {SPEEDS.map((speed) => (
              <option key={speed} value={speed}>
                {speed}×
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="timeline">
        <label className="sr-only" htmlFor={`playhead-${times[0]}-${times.length}`}>
          Timeline
        </label>
        <input
          id={`playhead-${times[0]}-${times.length}`}
          type="range"
          min={snapshot.rangeStart}
          max={snapshot.rangeEnd}
          step={1}
          value={snapshot.index}
          onChange={(event) => onSeekIndex(Number(event.target.value))}
        />
      </div>
      {!compact ? (
        <div className="player-range">
          <label>
            Range start
            <input
              type="range"
              min={0}
              max={times.length - 1}
              value={snapshot.rangeStart}
              onChange={(event) => onRange(Number(event.target.value), snapshot.rangeEnd)}
            />
          </label>
          <label>
            Range end
            <input
              type="range"
              min={0}
              max={times.length - 1}
              value={snapshot.rangeEnd}
              onChange={(event) => onRange(snapshot.rangeStart, Number(event.target.value))}
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
