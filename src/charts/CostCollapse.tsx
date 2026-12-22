"use client";

import { formatCompact, formatMultiplier } from "@/lib/format";

export function CostCollapse({
  startValue,
  currentValue,
  unit,
}: {
  startValue: number;
  currentValue: number;
  unit: string;
}) {
  const factor = currentValue > 0 ? startValue / currentValue : null;
  const width = factor ? Math.max(8, 100 / Math.sqrt(factor)) : 100;
  return (
    <div className="chart-pad chart-block">
      <div>
        <div className="readout-value tabular">{factor ? `${formatMultiplier(factor)} cheaper` : "—"}</div>
        <p className="caption">
          Start {formatCompact(startValue)} {unit}. Current {formatCompact(currentValue)} {unit}.
        </p>
      </div>
      <div className="cost-bars">
        <div className="caption">Starting cost</div>
        <div className="cost-bar" style={{ width: "100%", background: "#25221E" }} />
        <div className="caption">Current cost, same unit</div>
        <div
          className="cost-bar"
          style={{
            width: `${width}%`,
            background: "#E34432",
            transition: "width 240ms ease",
          }}
        />
      </div>
    </div>
  );
}
