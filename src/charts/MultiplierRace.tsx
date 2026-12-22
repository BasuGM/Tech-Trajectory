"use client";

import { formatMultiplier } from "@/lib/format";
import type { CompareAnalysis } from "@/lib/compare";

const COLORS = ["#E34432", "#0F66AE", "#78A271", "#E87600"];

export function MultiplierRace({ analysis, yearIndex }: { analysis: CompareAnalysis; yearIndex: number }) {
  if (!analysis.compatibleIndexed) {
    return <p className="caption chart-pad">Indexed race needs a positive shared baseline.</p>;
  }
  return (
    <div className="race-list">
      {analysis.traces.map((trace, index) => {
        const value = trace.indexed?.[yearIndex] ?? 1;
        const max = Math.max(...analysis.traces.map((item) => item.indexed?.[yearIndex] ?? 1), 1);
        return (
          <div key={trace.id} className="race-row">
            <div className="race-row-head">
              <span>{trace.label}</span>
              <span className="tabular">{formatMultiplier(value)}</span>
            </div>
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  width: `${(value / max) * 100}%`,
                  background: COLORS[index % COLORS.length],
                  transition: "width 200ms linear",
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
