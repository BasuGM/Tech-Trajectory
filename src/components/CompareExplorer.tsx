"use client";

import { useEffect, useMemo, useState } from "react";
import { adapters, COMPARE_PRESETS } from "@/data/adapters";
import { CATEGORY_META, CATEGORY_ORDER } from "@/data/categories";
import { getSeries } from "@/data/load";
import { CompareChart } from "@/charts/CompareChart";
import { MultiplierRace } from "@/charts/MultiplierRace";
import { PlayerBar } from "./PlayerBar";
import { analyseCompare } from "@/lib/compare";
import { formatCompact } from "@/lib/format";
import { usePlayback } from "@/playback/usePlayback";
import { AutoplayFrame } from "./AutoplayFrame";

const ANNUAL = adapters.filter((adapter) => adapter.kind === "annual");

function sameIds(left: string[], right: readonly string[]) {
  return left.length === right.length && left.every((id) => right.includes(id));
}

export function CompareExplorer({
  compact = false,
  initialIds = ["internet-share-india", "internet-share-world"],
}: {
  compact?: boolean;
  initialIds?: string[];
}) {
  const [ids, setIds] = useState(initialIds);
  const seriesList = ids.map((id) => getSeries(id)!).filter(Boolean);
  const analysis = useMemo(() => analyseCompare(seriesList), [seriesList]);
  const times = analysis.years.length ? analysis.years : [0, 1];
  const playback = usePlayback(times, { durationMs: 18000, stageId: compact ? "compare-preview" : "compare" });
  const year = times[playback.snapshot.index] ?? times[0];
  const yearIndex = Math.max(0, times.indexOf(year));
  const magnitudeSpread = (() => {
    const peaks = analysis.traces.map((trace) => Math.max(...trace.values.filter((value): value is number => value !== null), 0));
    const hi = Math.max(...peaks, 0);
    const lo = Math.min(...peaks.filter((value) => value > 0), hi || 1);
    return lo > 0 ? hi / lo : 1;
  })();
  const [mode, setMode] = useState<"absolute" | "indexed" | "race">("absolute");

  useEffect(() => {
    setMode(analysis.compatibleIndexed && (analysis.mode !== "absolute" || magnitudeSpread > 20) ? "indexed" : "absolute");
  }, [analysis.compatibleIndexed, analysis.mode, ids, magnitudeSpread]);

  function applyPreset(presetIds: readonly string[]) {
    setIds([...presetIds]);
  }

  function toggle(id: string) {
    setIds((current) => {
      if (current.includes(id)) return current.length > 2 ? current.filter((item) => item !== id) : current;
      return current.length < 4 ? [...current, id] : current;
    });
  }

  const chartMode = analysis.mode === "multiples" ? "multiples" : mode === "indexed" && analysis.compatibleIndexed ? "indexed" : analysis.compatibleAbsolute ? "absolute" : analysis.compatibleIndexed ? "indexed" : "multiples";

  return (
    <div className="stack">
      {!compact ? (
        <div className="tabs">
          {COMPARE_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              className={`tab ${sameIds(ids, preset.ids) ? "is-active" : ""}`}
              onClick={() => applyPreset(preset.ids)}
            >
              {preset.label}
            </button>
          ))}
        </div>
      ) : null}
      <AutoplayFrame
        className="stage-frame"
        stageId={compact ? "compare-preview" : "compare"}
        playing={playback.snapshot.playing}
        onVisible={playback.markVisibleAutoplay}
        onHidden={() => playback.pause(false)}
      >
        {analysis.reason ? <p className="note-panel stage-note">{analysis.reason}</p> : null}
        {!analysis.reason && magnitudeSpread > 20 && chartMode === "indexed" ? (
          <p className="note-panel stage-note">
            These series share a unit but sit on very different scales, so the chart starts in indexed growth.
          </p>
        ) : null}
        {mode === "race" ? (
          <MultiplierRace analysis={analysis} yearIndex={yearIndex} />
        ) : (
          <CompareChart analysis={analysis} year={year} mode={chartMode} />
        )}
        <PlayerBar
          snapshot={playback.snapshot}
          times={times}
          compact={compact}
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
        <>
          <div className="tabs">
            <button type="button" className={`tab ${mode === "absolute" ? "is-active" : ""}`} onClick={() => setMode("absolute")}>
              Absolute
            </button>
            <button type="button" className={`tab ${mode === "indexed" ? "is-active" : ""}`} onClick={() => setMode("indexed")}>
              Indexed
            </button>
            <button type="button" className={`tab ${mode === "race" ? "is-active" : ""}`} onClick={() => setMode("race")}>
              Multiplier race
            </button>
          </div>
          <div className="settings-panel">
            <p className="caption">Choose two to four annual series.</p>
            <div className="picker-grid">
              {CATEGORY_ORDER.map((category) => {
                const items = ANNUAL.filter((adapter) => adapter.category === category);
                if (items.length === 0) return null;
                return (
                  <div key={category} className="picker-group">
                    <h3>{CATEGORY_META[category].label}</h3>
                    <div className="picker-options">
                      {items.map((adapter) => (
                        <label key={adapter.id} className="check-row">
                          <input type="checkbox" checked={ids.includes(adapter.id)} onChange={() => toggle(adapter.id)} />
                          {adapter.title}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Series</th>
                  <th>Unit</th>
                  <th>Value in {year}</th>
                </tr>
              </thead>
              <tbody>
                {analysis.traces.map((trace) => (
                  <tr key={trace.id}>
                    <td>{trace.label}</td>
                    <td>{trace.unit}</td>
                    <td className="tabular">{trace.values[yearIndex] === null ? "—" : formatCompact(trace.values[yearIndex]!)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      ) : null}
    </div>
  );
}
