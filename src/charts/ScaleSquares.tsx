"use client";

import { formatCompact } from "@/lib/format";

export function ScaleSquares({
  startValue,
  currentValue,
  displayValue,
  startLabel,
  currentLabel,
  unit,
}: {
  startValue: number;
  currentValue: number;
  displayValue: number;
  startLabel: string;
  currentLabel: string;
  unit: string;
}) {
  const visualRatio = startValue > 0 ? currentValue / startValue : 1;
  const startSide = 88;
  const rawSide = startSide * Math.sqrt(Math.max(visualRatio, 0));
  const maxSide = 280;
  const zoom = rawSide > maxSide ? maxSide / rawSide : 1;
  const currentSide = Math.max(12, rawSide * zoom);
  const startShown = Math.max(4, startSide * zoom);
  const showInset = startShown < 22;

  return (
    <div className="scale-stage">
      <div className="scale-copy">
        <p className="caption">Area is proportional to the observation. The dark square is the start.</p>
        <p className="caption">
          {formatCompact(displayValue)} {unit} in {currentLabel}
        </p>
      </div>
      <div className="scale-canvas">
        <div className="scale-squares" style={{ width: Math.max(currentSide, 88), height: Math.max(currentSide, 88) }}>
          <div className="scale-current" style={{ width: currentSide, height: currentSide }} />
          <div className="scale-start" style={{ width: Math.max(startShown, showInset ? 0 : 12), height: Math.max(startShown, showInset ? 0 : 12) }} />
        </div>
        {showInset ? (
          <div className="scale-inset">
            <div className="scale-start" style={{ width: 28, height: 28 }} />
            <p className="caption">
              Original {startLabel}
              <br />
              {formatCompact(startValue)} {unit}
            </p>
          </div>
        ) : currentLabel !== startLabel ? (
          <p className="caption">
            Start {startLabel}: {formatCompact(startValue)} {unit}
          </p>
        ) : null}
      </div>
    </div>
  );
}
