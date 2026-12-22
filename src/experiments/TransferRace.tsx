"use client";

import { useMemo, useState } from "react";
import { dataset } from "@/data/load";
import { PlayerBar } from "@/components/PlayerBar";
import { formatDuration } from "@/lib/format";
import { idealTransferSeconds } from "@/lib/stats";
import { sourceTitle } from "@/lib/sources";
import { usePlayback } from "@/playback/usePlayback";
import { AutoplayFrame } from "@/components/AutoplayFrame";

const DEFAULT = [
  "BarraCuda ST2000DM008 HDD",
  "Samsung 870 EVO SATA SSD",
  "Samsung 990 PRO NVMe SSD",
  "DDR5-6400",
];

export function TransferRace({ compact = false }: { compact?: boolean }) {
  const [selected, setSelected] = useState(DEFAULT);
  const [fileMB, setFileMB] = useState(1000);
  const examples = dataset.transferExamples.filter((example) => selected.includes(example.label));
  const times = useMemo(() => {
    const max = Math.max(...examples.map((example) => idealTransferSeconds(fileMB, example.rateMBps)), 0.001);
    return Array.from({ length: 80 }, (_, index) => (index / 79) * max);
  }, [examples, fileMB]);
  const watchSeconds = 10;
  const playback = usePlayback(times, { durationMs: watchSeconds * 1000, stageId: "transfer-race" });
  const elapsed = playback.snapshot.time;
  const maxTime = times[times.length - 1] ?? 1;
  const acceleration = maxTime / watchSeconds;

  function toggle(label: string) {
    setSelected((current) => {
      if (current.includes(label)) {
        return current.length > 2 ? current.filter((item) => item !== label) : current;
      }
      return current.length < 6 ? [...current, label] : current;
    });
  }

  return (
    <div className={compact ? "" : "experiment-layout"}>
      <AutoplayFrame
        className="stage-frame"
        stageId="transfer-race"
        playing={playback.snapshot.playing}
        onVisible={playback.markVisibleAutoplay}
        onHidden={() => playback.pause(false)}
      >
        <div className="chart-pad chart-block">
          <p className="caption">
            Ideal seconds = file MB ÷ rate MB/s. Playback runs the longest transfer in {watchSeconds} seconds
            ({acceleration >= 1 ? `accelerated ${acceleration.toFixed(1)}×` : `slowed to ${acceleration.toFixed(2)}×`} so the finish can be watched).
            These are independent idealised comparisons.
          </p>
          {examples.map((example) => {
            const finish = idealTransferSeconds(fileMB, example.rateMBps);
            const progress = Math.min(1, elapsed / finish);
            const theoretical = Boolean(example.rateMTps);
            return (
              <div key={example.label} className="bar-row">
                <div className="bar-row-head">
                  <strong>{example.label}</strong>
                  <span className="tabular">{formatDuration(finish)}</span>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${progress * 100}%`, background: theoretical ? "#6B9FA0" : "#E34432" }} />
                </div>
                <p className="caption">
                  {example.basis}. {theoretical ? "Theoretical 64-bit RAM bandwidth." : "Advertised drive read."} Source: {sourceTitle(example.source)}.
                </p>
              </div>
            );
          })}
        </div>
        <PlayerBar
          snapshot={playback.snapshot}
          times={times}
          compact
          onPlay={playback.play}
          onPause={() => playback.pause(true)}
          onReplay={playback.replay}
          onStep={playback.step}
          onSeekIndex={playback.seekIndex}
          onSpeed={playback.setSpeed}
          onRange={playback.setRange}
        />
      </AutoplayFrame>
      {!compact ? (
        <aside className="settings-panel">
          <label className="field">
            <span>File size, decimal MB</span>
            <input type="number" min={1} value={fileMB} onChange={(event) => setFileMB(Math.max(1, Number(event.target.value) || 1))} />
          </label>
          <label className="field">
            <span>Log file-size slider</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round((Math.log10(fileMB) / 5) * 100)}
              onChange={(event) => setFileMB(Math.max(1, Math.round(10 ** ((Number(event.target.value) / 100) * 5))))}
            />
          </label>
          <div className="field">
            <span>Entries, two to six</span>
            {dataset.transferExamples.map((example) => (
              <label key={example.label} className="check-row">
                <input type="checkbox" checked={selected.includes(example.label)} onChange={() => toggle(example.label)} />
                {example.label}
              </label>
            ))}
          </div>
        </aside>
      ) : null}
    </div>
  );
}
