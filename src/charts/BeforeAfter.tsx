"use client";

import { formatCompact, formatYear } from "@/lib/format";
import type { Point } from "@/data/schema";

export function BeforeAfter({
  start,
  current,
  unit,
  kind,
}: {
  start: Point;
  current: Point;
  unit: string;
  kind: "annual" | "samples";
}) {
  const max = Math.max(Math.abs(start[1]), Math.abs(current[1]), 1e-9);
  return (
    <div className="before-after">
      {[
        { title: "Start", point: start, color: "#25221E" },
        { title: "Current", point: current, color: "#E34432" },
      ].map((item) => (
        <div key={item.title} className="before-after-col">
          <div className="caption">{item.title}</div>
          <div className="before-after-track">
            <div
              style={{
                width: "100%",
                height: `${(Math.abs(item.point[1]) / max) * 100}%`,
                background: item.color,
                borderRadius: 6,
                transition: "height 240ms ease",
              }}
            />
          </div>
          <div className="readout-value tabular">{formatCompact(item.point[1])}</div>
          <div className="caption">
            {formatYear(item.point[0], kind)} · {unit}
          </div>
        </div>
      ))}
    </div>
  );
}
