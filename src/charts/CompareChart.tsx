"use client";

import { scaleLinear } from "d3-scale";
import { formatCompact, formatYear } from "@/lib/format";
import type { CompareAnalysis } from "@/lib/compare";
import { svgCoord } from "./scale";

const COLORS = ["#E34432", "#0F66AE", "#78A271", "#E87600"];

function tracePath(
  years: number[],
  values: Array<number | null>,
  x: (value: number) => number,
  y: (value: number) => number,
  endIndex: number,
) {
  let started = false;
  return values.slice(0, endIndex + 1).reduce((path, value, index) => {
    if (value === null) {
      started = false;
      return path;
    }
    const command = started ? "L" : "M";
    started = true;
    return `${path} ${command}${x(years[index]).toFixed(2)},${y(value).toFixed(2)}`;
  }, "");
}

export function CompareChart({
  analysis,
  year,
  mode,
}: {
  analysis: CompareAnalysis;
  year: number;
  mode: "absolute" | "indexed" | "multiples";
}) {
  const years = analysis.years;
  if (years.length === 0) {
    return <p className="caption chart-pad">{analysis.reason}</p>;
  }
  const width = 800;
  const height = 420;
  const pad = { top: 28, right: 28, bottom: 40, left: 56 };
  const x = scaleLinear().domain([years[0], years[years.length - 1]]).range([pad.left, width - pad.right]);
  const found = years.findIndex((item) => item >= year);
  const yearIndex = found === -1 ? years.length - 1 : found;

  if (mode === "multiples") {
    return (
      <div className="chart-pad chart-block">
        {analysis.traces.map((trace, traceIndex) => {
          const values = trace.values.filter((value): value is number => value !== null);
          const y = scaleLinear()
            .domain([Math.min(...values, 0), Math.max(...values, 1)])
            .range([90, 10]);
          return (
            <div key={trace.id}>
              <div className="caption">{trace.label} · {trace.unit}</div>
              <svg viewBox={`0 0 ${width} 110`} className="chart-svg">
                <path d={tracePath(years, trace.values, x, y, years.length - 1)} fill="none" stroke="#E4E4E4" strokeWidth="2" />
                <path d={tracePath(years, trace.values, x, y, yearIndex)} fill="none" stroke={COLORS[traceIndex % COLORS.length]} strokeWidth="2.2" />
              </svg>
            </div>
          );
        })}
      </div>
    );
  }

  const seriesValues = analysis.traces.flatMap((trace) =>
    (mode === "indexed" ? trace.indexed ?? [] : trace.values).filter((value): value is number => value !== null),
  );
  const yMax = mode === "absolute" && analysis.traces.every((trace) => trace.unit.includes("%"))
    ? 100
    : Math.max(...seriesValues, 1);
  const y = scaleLinear()
    .domain([0, yMax])
    .range([height - pad.bottom, pad.top])
    .nice();

  return (
    <div>
      <div className="compare-legend">
        {analysis.traces.map((trace, traceIndex) => (
          <span key={trace.id}>
            <i style={{ background: COLORS[traceIndex % COLORS.length] }} />
            {trace.label}
          </span>
        ))}
      </div>
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Comparison chart">
      {y.ticks(4).map((tick) => (
        <g key={tick}>
          <line x1={pad.left} x2={width - pad.right} y1={svgCoord(y(tick))} y2={svgCoord(y(tick))} stroke="#E4E4E4" />
          <text className="chart-label" x={pad.left - 8} y={svgCoord(y(tick) + 4)} textAnchor="end">
            {mode === "indexed" ? `${tick.toFixed(1)}×` : formatCompact(tick)}
          </text>
        </g>
      ))}
      {analysis.traces.map((trace, traceIndex) => {
        const values = mode === "indexed" ? trace.indexed ?? [] : trace.values;
        const last = values[yearIndex];
        return (
          <g key={trace.id}>
            <path d={tracePath(years, values, x, y, years.length - 1)} fill="none" stroke="#E4E4E4" strokeWidth="2" />
            <path d={tracePath(years, values, x, y, yearIndex)} fill="none" stroke={COLORS[traceIndex % COLORS.length]} strokeWidth="2.6" />
            {last !== null && last !== undefined ? (
              <circle cx={svgCoord(x(years[yearIndex]))} cy={svgCoord(y(last))} r="4.5" fill={COLORS[traceIndex % COLORS.length]} />
            ) : null}
          </g>
        );
      })}
      <text className="chart-label" x={pad.left} y={height - 12}>
        {formatYear(years[0])}
      </text>
      <text className="chart-label" x={width - pad.right} y={height - 12} textAnchor="end">
        {formatYear(years[years.length - 1])}
      </text>
    </svg>
    </div>
  );
}
