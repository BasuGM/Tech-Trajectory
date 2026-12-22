"use client";

import { scaleLinear, scaleLog } from "d3-scale";
import { useMemo, useState } from "react";
import { dataset } from "@/data/load";
import { PlayerBar } from "@/components/PlayerBar";
import { svgCoord } from "@/charts/scale";
import { dateToDecimalYear } from "@/lib/stats";
import { formatCompact } from "@/lib/format";
import { sourceTitle } from "@/lib/sources";
import { usePlayback } from "@/playback/usePlayback";
import { AutoplayFrame } from "@/components/AutoplayFrame";

export function AiModelTimeline({ compact = false, initialQuery = "" }: { compact?: boolean; initialQuery?: string }) {
  const plottable = useMemo(
    () =>
      dataset.aiModels
        .filter((model) => model.trainingFlop)
        .map((model) => ({ ...model, t: dateToDecimalYear(model.date) }))
        .sort((a, b) => a.t - b.t),
    [],
  );
  const times = useMemo(() => plottable.map((model) => model.t), [plottable]);
  const playback = usePlayback(times, { durationMs: 24000, stageId: "ai-models" });
  const [query, setQuery] = useState(initialQuery);
  const [encodeParams, setEncodeParams] = useState(true);
  const [pinned, setPinned] = useState<string | null>(null);
  const visible = plottable.filter((model) => model.t <= playback.snapshot.time + 1e-9);
  const excluded = dataset.aiModels.length - plottable.length;
  const width = 800;
  const height = 420;
  const pad = { top: 24, right: 20, bottom: 36, left: 64 };
  const x = scaleLinear().domain([plottable[0].t, plottable[plottable.length - 1].t]).range([pad.left, width - pad.right]);
  const y = scaleLog()
    .domain([Math.min(...plottable.map((model) => model.trainingFlop!)), Math.max(...plottable.map((model) => model.trainingFlop!))])
    .range([height - pad.bottom, pad.top]);
  const maxParams = Math.max(...plottable.map((model) => model.parameters ?? 1));
  const inspected = dataset.aiModels.find((model) => model.model === (pinned ?? query)) ?? visible[visible.length - 1];
  const tableRows = dataset.aiModels.filter((model) => model.model.toLowerCase().includes(query.toLowerCase()) || model.date.includes(query));

  return (
    <div className={compact ? "" : "experiment-layout"}>
      <AutoplayFrame
        className="stage-frame"
        stageId="ai-models"
        playing={playback.snapshot.playing}
        onVisible={playback.markVisibleAutoplay}
        onHidden={() => playback.pause(false)}
      >
        <div className="chart-pad chart-block">
          <p className="caption">
            {plottable.length} models have positive training FLOP. {excluded} records lack training FLOP and stay in the table.
            Parameter area is optional. Missing sizes use a separate marker. Training examples are not tokens.
          </p>
          <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="AI models by training computation">
            {plottable.map((model) => {
              const revealed = model.t <= playback.snapshot.time + 1e-9;
              const r = encodeParams
                ? model.parameters
                  ? 3 + 10 * Math.sqrt(model.parameters / maxParams)
                  : 3
                : 3.5;
              return (
                <circle
                  key={model.model}
                  cx={svgCoord(x(model.t))}
                  cy={svgCoord(y(model.trainingFlop!))}
                  r={svgCoord(r)}
                  fill={model.parameters ? "#E34432" : "#6B9FA0"}
                  opacity={revealed ? 0.8 : 0.12}
                  onClick={() => setPinned(model.model)}
                />
              );
            })}
          </svg>
          {inspected ? (
            <div className="note-panel">
              <strong>{inspected.model}</strong>
              <p className="caption">Published {inspected.date}</p>
              <p className="caption">
                Training FLOP: {inspected.trainingFlop ? formatCompact(inspected.trainingFlop) : "not in file"}
                {inspected.computeBasis ? ` · ${inspected.computeBasis}` : ""}
                {inspected.trainingFlop ? ` · ${sourceTitle("notable")}` : ""}
              </p>
              <p className="caption">
                Parameters: {inspected.parameters ? formatCompact(inspected.parameters) : "not in file"}
                {inspected.parameters ? ` · ${sourceTitle("exponential-growth-of-parameters")}` : ""}
              </p>
              <p className="caption">
                Training examples: {inspected.trainingExamples ? formatCompact(inspected.trainingExamples) : "not in file"}
                {inspected.trainingExamples ? ` · ${sourceTitle("training")}` : ""}
              </p>
            </div>
          ) : null}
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
            <span>Search models</span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
          <label className="check-row">
            <input type="checkbox" checked={encodeParams} onChange={(event) => setEncodeParams(event.target.checked)} />
            Encode parameters by area
          </label>
          <p className="caption">Teal marks a plotted model with no parameter count.</p>
        </aside>
      ) : (
        <label className="field">
          <span>Search models</span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      )}
      {!compact ? (
        <div className="table-wrap experiment-table">
          <table>
            <thead>
              <tr>
                <th>Model</th>
                <th>Date</th>
                <th>Training FLOP</th>
                <th>Basis</th>
                <th>Parameters</th>
                <th>Examples</th>
              </tr>
            </thead>
            <tbody>
              {tableRows.slice(0, 80).map((model) => (
                <tr key={model.model}>
                  <td>{model.model}</td>
                  <td>{model.date}</td>
                  <td>{model.trainingFlop ? formatCompact(model.trainingFlop) : "—"}</td>
                  <td>{model.computeBasis ?? "—"}</td>
                  <td>{model.parameters ? formatCompact(model.parameters) : "—"}</td>
                  <td>{model.trainingExamples ? formatCompact(model.trainingExamples) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
