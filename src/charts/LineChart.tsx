"use client";

import { useMemo, useState } from "react";
import type { Point } from "@/data/schema";
import { formatCompact, formatYear } from "@/lib/format";
import { areaPath, linePath, makeX, makeY, svgCoord, ticks, visiblePoints } from "./scale";

const PAD = { top: 24, right: 20, bottom: 36, left: 56 };

export function LineChart({
  points,
  index,
  log,
  kind,
  unit,
  gaps = [],
  height = 420,
}: {
  points: Point[];
  index: number;
  log: boolean;
  kind: "annual" | "samples";
  unit: string;
  gaps?: number[];
  height?: number;
}) {
  const width = 800;
  const [hover, setHover] = useState<number | null>(null);
  const x = useMemo(() => makeX(points, width, PAD), [points]);
  const y = useMemo(() => makeY(points, height, PAD, log), [points, height, log]);
  const shown = visiblePoints(points, index);
  const current = points[index];
  const inspect = hover ?? index;
  const inspectPoint = points[inspect];

  return (
    <svg
      className="chart-svg"
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Line chart in ${unit}`}
      onMouseLeave={() => setHover(null)}
    >
      {ticks(5, [points[0][0], points[points.length - 1][0]]).map((tick) => (
        <g key={`x-${tick}`}>
          <line x1={svgCoord(x(tick))} x2={svgCoord(x(tick))} y1={PAD.top} y2={height - PAD.bottom} stroke="#E4E4E4" />
          <text className="chart-label" x={svgCoord(x(tick))} y={height - 12} textAnchor="middle">
            {formatYear(tick, kind)}
          </text>
        </g>
      ))}
      {y.ticks(4).map((tick) => (
        <g key={`y-${tick}`}>
          <line x1={PAD.left} x2={width - PAD.right} y1={svgCoord(y(tick))} y2={svgCoord(y(tick))} stroke="#E4E4E4" />
          <text className="chart-label" x={PAD.left - 8} y={svgCoord(y(tick) + 4)} textAnchor="end">
            {formatCompact(tick)}
          </text>
        </g>
      ))}
      {gaps.map((gap) => (
        <rect
          key={gap}
          x={svgCoord(x(gap) - 3)}
          y={PAD.top}
          width={6}
          height={height - PAD.top - PAD.bottom}
          fill="#F0EFEF"
        />
      ))}
      <path d={linePath(points, x, y)} fill="none" stroke="#E8D5D1" strokeWidth="2" />
      <path d={areaPath(shown, x, y, height - PAD.bottom)} fill="rgba(227,68,50,0.08)" />
      <path d={linePath(shown, x, y)} fill="none" stroke="#E34432" strokeWidth="2.4" />
      {points.map((point, pointIndex) => (
        <circle
          key={`${point[0]}-${pointIndex}`}
          cx={svgCoord(x(point[0]))}
          cy={svgCoord(y(point[1]))}
          r={pointIndex === index ? 5 : 8}
          fill={pointIndex === index ? "#E34432" : "transparent"}
          onMouseEnter={() => setHover(pointIndex)}
        />
      ))}
      {current ? (
        <g>
          <circle cx={svgCoord(x(current[0]))} cy={svgCoord(y(current[1]))} r="5.5" fill="#E34432" />
          <text className="chart-ink" x={svgCoord(Math.min(width - 120, x(current[0]) + 10))} y={svgCoord(Math.max(18, y(current[1]) - 10))}>
            {formatYear(current[0], kind)} · {formatCompact(current[1])}
          </text>
        </g>
      ) : null}
      {inspectPoint && hover !== null ? (
        <text className="chart-label" x={PAD.left} y={16}>
          Inspect {formatYear(inspectPoint[0], kind)}: {formatCompact(inspectPoint[1])} {unit}
        </text>
      ) : null}
    </svg>
  );
}
