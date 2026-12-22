"use client";

import { useState } from "react";
import { PRICE_STORAGE_IDS, getAdapter } from "@/data/adapters";
import { CostCollapse } from "@/charts/CostCollapse";
import { PlayerBar } from "@/components/PlayerBar";
import { AnimatedCounter } from "@/components/AnimatedCounter";
import { formatCompact } from "@/lib/format";
import { affordableTerabytes } from "@/lib/stats";
import { sourceTitle } from "@/lib/sources";
import { usePlayback } from "@/playback/usePlayback";
import { AutoplayFrame } from "@/components/AutoplayFrame";

export function StorageAffordability({ compact = false }: { compact?: boolean }) {
  const [id, setId] = useState<(typeof PRICE_STORAGE_IDS)[number]>("price-disk-world");
  const [budget, setBudget] = useState(100);
  const adapter = getAdapter(id)!;
  const times = adapter.points.map((point) => point[0]);
  const playback = usePlayback(times, { durationMs: 18000, stageId: `afford-${id}` });
  const point = adapter.points[playback.snapshot.index];
  const tb = affordableTerabytes(budget, point[1]);

  return (
    <div className={compact ? "" : "experiment-layout"}>
      <AutoplayFrame
        className="stage-frame"
        stageId={`afford-${id}`}
        playing={playback.snapshot.playing}
        onVisible={playback.markVisibleAutoplay}
        onHidden={() => playback.pause(false)}
      >
        <div className="chart-pad chart-block">
          <div className="readout">
            <div>
              <div className="caption">Year</div>
              <div className="readout-value tabular">{point[0]}</div>
            </div>
            <div>
              <div className="caption">{adapter.unit}</div>
              <div className="readout-value">
                <AnimatedCounter value={point[1]} />
              </div>
            </div>
            <div>
              <div className="caption">Affordable TB</div>
              <div className="readout-value tabular">{tb === null ? "—" : formatCompact(tb)}</div>
            </div>
          </div>
          <p className="caption">
            Assumed budget {budget} constant 2020 US dollars. Price year {point[0]}. Affordable TB = budget ÷ price per TB.
          </p>
          <CostCollapse startValue={adapter.points[0][1]} currentValue={point[1]} unit={adapter.unit} />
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
            <span>Storage series</span>
            <select value={id} onChange={(event) => setId(event.target.value as typeof id)}>
              {PRICE_STORAGE_IDS.map((seriesId) => (
                <option key={seriesId} value={seriesId}>
                  {getAdapter(seriesId)!.title}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>Budget in constant 2020 US$</span>
            <input type="range" min={10} max={2000} value={budget} onChange={(event) => setBudget(Number(event.target.value))} />
          </label>
          <p className="caption">Source: {sourceTitle(adapter.sourceId)}</p>
        </aside>
      ) : null}
    </div>
  );
}
