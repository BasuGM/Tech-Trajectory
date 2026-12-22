"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { DatasetAdapter, ViewId } from "@/data/adapters";
import { adapters } from "@/data/adapters";
import { BarCompare } from "@/charts/BarCompare";
import { BeforeAfter } from "@/charts/BeforeAfter";
import { CostCollapse } from "@/charts/CostCollapse";
import { DoublingView } from "@/charts/DoublingView";
import { LineChart } from "@/charts/LineChart";
import { PenetrationGrid } from "@/charts/PenetrationGrid";
import { ScaleSquares } from "@/charts/ScaleSquares";
import { ScatterChart } from "@/charts/ScatterChart";
import { interpolateValue } from "@/charts/scale";
import { formatCompact, formatDateLabel, formatMultiplier } from "@/lib/format";
import { growthStats } from "@/lib/stats";
import { useAutoplayStage } from "@/playback/useAutoplayStage";
import { usePlayback } from "@/playback/usePlayback";
import { AnimatedCounter } from "./AnimatedCounter";
import { CinemaMode } from "./CinemaMode";
import { DataTable } from "./DataTable";
import { PlayerBar } from "./PlayerBar";

const VIEW_LABELS: Record<ViewId, string> = {
  line: "Line",
  scatter: "Scatter",
  scale: "Scale",
  grid: "Grid",
  doubling: "Doubling",
  bars: "Bars",
  beforeAfter: "Before / after",
  costCollapse: "Cost collapse",
  table: "Table",
};

export function MetricStage({
  adapter,
  stageId,
  durationMs = 22000,
  compact = false,
  allowedViews,
  initialView,
  autoplay = true,
  onAdapterChange,
}: {
  adapter: DatasetAdapter;
  stageId: string;
  durationMs?: number;
  compact?: boolean;
  allowedViews?: ViewId[];
  initialView?: ViewId;
  autoplay?: boolean;
  onAdapterChange?: (id: string) => void;
}) {
  const times = useMemo(() => adapter.points.map((point) => point[0]), [adapter.points]);
  const playback = usePlayback(times, { durationMs, stageId, autoplay });
  const views = allowedViews ?? adapter.views;
  const [view, setView] = useState<ViewId>(initialView ?? adapter.defaultView);
  const [log, setLog] = useState(adapter.canLog);
  const [cinema, setCinema] = useState(false);

  useEffect(() => {
    setView(initialView ?? adapter.defaultView);
    setLog(adapter.canLog);
  }, [adapter.id, adapter.canLog, adapter.defaultView, initialView]);
  const point = adapter.points[playback.snapshot.index];
  const start = adapter.points[playback.snapshot.rangeStart];
  const visualValue = interpolateValue(adapter.points, playback.snapshot.time);
  const scaleStart = adapter.scaleStart;
  const stats = growthStats(start, point, adapter.unit);

  const onVisible = useCallback(() => {
    if (autoplay) playback.markVisibleAutoplay();
  }, [autoplay, playback]);
  const onHidden = useCallback(() => {
    if (playback.snapshot.playing) playback.pause(false);
  }, [playback]);
  const stageRef = useAutoplayStage(stageId, autoplay, onVisible, onHidden);

  const nextAdapter = adapters[(adapters.findIndex((item) => item.id === adapter.id) + 1) % adapters.length];

  const chart = (() => {
    if (view === "scatter") {
      return <ScatterChart points={adapter.points} index={playback.snapshot.index} log={log && adapter.canLog} unit={adapter.unit} />;
    }
    if (view === "scale" && scaleStart) {
      const current = point[1] > 0 ? visualValue : scaleStart[1];
      return (
        <ScaleSquares
          startValue={scaleStart[1]}
          currentValue={Math.max(current, scaleStart[1] * 0.0000001)}
          displayValue={Math.max(point[1], scaleStart[1] * 0.0000001)}
          startLabel={formatDateLabel(scaleStart[0], adapter.kind)}
          currentLabel={formatDateLabel(point[0], adapter.kind)}
          unit={adapter.unit}
        />
      );
    }
    if (view === "grid") {
      return <PenetrationGrid value={point[1]} label={formatDateLabel(point[0], adapter.kind)} />;
    }
    if (view === "doubling" && scaleStart) {
      return <DoublingView startValue={scaleStart[1]} currentValue={Math.max(point[1], 0)} unit={adapter.unit} />;
    }
    if (view === "bars") {
      return (
        <BarCompare
          items={[
            { label: `Start ${formatDateLabel(start[0], adapter.kind)}`, value: start[1], unit: adapter.unit, color: "#25221E" },
            { label: `Current ${formatDateLabel(point[0], adapter.kind)}`, value: point[1], unit: adapter.unit },
          ]}
        />
      );
    }
    if (view === "beforeAfter") {
      return <BeforeAfter start={start} current={point} unit={adapter.unit} kind={adapter.kind} />;
    }
    if (view === "costCollapse") {
      return <CostCollapse startValue={start[1]} currentValue={point[1]} unit={adapter.unit} />;
    }
    if (view === "table") {
      return <DataTable points={adapter.points} kind={adapter.kind} unit={adapter.unit} />;
    }
    return (
      <LineChart
        points={adapter.points}
        index={playback.snapshot.index}
        log={log && adapter.canLog}
        kind={adapter.kind}
        unit={adapter.unit}
        gaps={adapter.gaps}
        height={compact ? 280 : 420}
      />
    );
  })();

  return (
    <div ref={stageRef} className={`stage-frame${compact ? " is-compact" : ""}`}>
      <div className="stage-head">
        <div className="stage-toolbar">
          {views.filter((item) => item !== "table" || !compact).map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              className={`tab ${view === item ? "is-active" : ""}`}
              aria-selected={view === item}
              onClick={() => setView(item)}
            >
              {VIEW_LABELS[item]}
            </button>
          ))}
          {!compact && adapter.canLog ? (
            <button className="btn-secondary" type="button" onClick={() => setLog((value) => !value)}>
              {log ? "Log scale" : "Linear scale"}
            </button>
          ) : null}
        </div>
        <div className="readout">
          <div className="readout-item">
            <span className="caption">Observation</span>
            <strong className="readout-value tabular">{formatDateLabel(point[0], adapter.kind)}</strong>
          </div>
          <div className="readout-item">
            <span className="caption">{adapter.unit}</span>
            <strong className="readout-value">
              <AnimatedCounter value={point[1]} />
            </strong>
          </div>
          <div className="readout-item">
            <span className="caption">From start</span>
            <strong className="readout-value tabular">{formatMultiplier(stats.multiplier)}</strong>
          </div>
        </div>
        {adapter.partialYear ? <p className="caption">2026 is a partial year.</p> : null}
        {adapter.gaps.length > 0 ? (
          <p className="caption">Missing years are unknown and are not filled: {adapter.gaps.join(", ")}.</p>
        ) : null}
        {scaleStart && scaleStart[0] !== adapter.points[0][0] ? (
          <p className="caption">Scale and doubling views begin at the first positive observation in {scaleStart[0]}.</p>
        ) : null}
      </div>
      <div className="stage-body">{chart}</div>
      {playback.snapshot.status === "complete" ? (
        <div className="note-panel stage-note">
          Complete. {formatDateLabel(adapter.points[0][0], adapter.kind)} to {formatDateLabel(point[0], adapter.kind)}:{" "}
          {formatCompact(adapter.points[0][1])} → {formatCompact(point[1])} {adapter.unit}
          {stats.multiplier ? ` · ${formatMultiplier(stats.multiplier)}` : ""}.
        </div>
      ) : null}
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
        onCinema={() => setCinema(true)}
      />
      {cinema ? (
        <CinemaMode
          adapter={adapter}
          snapshot={playback.snapshot}
          nextLabel={nextAdapter.title}
          onClose={() => setCinema(false)}
          onReplay={playback.replay}
          onNext={onAdapterChange ? () => onAdapterChange(nextAdapter.id) : undefined}
          onPlay={playback.play}
          onPause={() => playback.pause(true)}
        >
          {chart}
        </CinemaMode>
      ) : null}
      <div className="sr-only" aria-live="polite">
        {playback.snapshot.status === "complete" ? "Playback complete" : ""}
      </div>
    </div>
  );
}
