"use client";

import { useEffect, useState } from "react";
import { formatCompact, formatDateLabel, formatMultiplier } from "@/lib/format";
import type { DatasetAdapter } from "@/data/adapters";
import type { PlaybackSnapshot } from "@/playback/types";

export function CinemaMode({
  adapter,
  snapshot,
  nextLabel,
  onClose,
  onReplay,
  onNext,
  onPlay,
  onPause,
  children,
}: {
  adapter: DatasetAdapter;
  snapshot: PlaybackSnapshot;
  nextLabel?: string;
  onClose: () => void;
  onReplay: () => void;
  onNext?: () => void;
  onPlay: () => void;
  onPause: () => void;
  children: React.ReactNode;
}) {
  const [idle, setIdle] = useState(false);
  const point = adapter.points[snapshot.index];
  const start = adapter.scaleStart ?? adapter.points[0];
  const multiplier = start[1] > 0 && point[1] > 0 ? point[1] / start[1] : null;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    let timer = window.setTimeout(() => setIdle(true), 2400);
    const wake = () => {
      setIdle(false);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setIdle(true), 2400);
    };
    window.addEventListener("mousemove", wake);
    window.addEventListener("keydown", wake);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("mousemove", wake);
      window.removeEventListener("keydown", wake);
      window.clearTimeout(timer);
      previous?.focus();
    };
  }, [onClose]);

  return (
    <div className={`cinema ${idle ? "is-idle" : ""}`} role="dialog" aria-modal="true" aria-label="Cinema view">
      <div className="cinema-top">
        <div>
          <div className="caption">{adapter.title}</div>
          <div className="cinema-year tabular">{formatDateLabel(point[0], adapter.kind)}</div>
        </div>
        <div className="cinema-readout">
          <div className="readout-value tabular">{formatCompact(point[1])}</div>
          <div className="caption">{adapter.unit}</div>
          <div className="caption">{formatMultiplier(multiplier)} from start</div>
        </div>
      </div>
      <div className="cinema-stage">
        <div className="cinema-panel">{children}</div>
      </div>
      <div className="cinema-bottom">
        <div className="cinema-actions">
          <button className="btn-play" type="button" onClick={snapshot.playing ? onPause : onPlay}>
            {snapshot.playing ? "Pause" : "Play"}
          </button>
          <button className="btn-secondary" type="button" onClick={onReplay}>
            Replay
          </button>
          {onNext ? (
            <button className="btn-secondary" type="button" onClick={onNext}>
              Next dataset{nextLabel ? `: ${nextLabel}` : ""}
            </button>
          ) : null}
        </div>
        <button className="btn-secondary" type="button" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
