"use client";

import { useMemo } from "react";
import type { Point } from "@/data/schema";
import { formatCompact } from "@/lib/format";
import { makeX, makeY, svgCoord } from "./scale";

const PAD = { top: 24, right: 20, bottom: 36, left: 56 };

export function ScatterChart({
  points,
  index,
  log,
  unit,
  height = 420,
}: {
  points: Point[];
  index: number;
  log: boolean;
  unit: string;
  height?: number;
}) {
  const width = 800;
  const x = useMemo(() => makeX(points, width, PAD), [points]);
  const y = useMemo(() => makeY(points, height, PAD, log), [points, height, log]);

  return (
    <svg className="chart-svg" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Scatter plot in ${unit}`}>
      {y.ticks(4).map((tick) => (
        <g key={tick}>
          <line x1={PAD.left} x2={width - PAD.right} y1={svgCoord(y(tick))} y2={svgCoord(y(tick))} stroke="#E4E4E4" />
          <text className="chart-label" x={PAD.left - 8} y={svgCoord(y(tick) + 4)} textAnchor="end">
            {formatCompact(tick)}
          </text>
        </g>
      ))}
      {points.map((point, pointIndex) => (
        <circle
          key={`${point[0]}-${point[1]}-${pointIndex}`}
          cx={svgCoord(x(point[0]))}
          cy={svgCoord(y(point[1]))}
          r={pointIndex === index ? 6 : 3.4}
          fill={pointIndex <= index ? "#E34432" : "#D8D7D6"}
          opacity={pointIndex <= index ? 0.9 : 0.7}
        />
      ))}
      <text className="chart-ink" x={PAD.left} y={16}>
        {points[index][0].toFixed(2)} · {formatCompact(points[index][1])} {unit}
      </text>
    </svg>
  );
}
