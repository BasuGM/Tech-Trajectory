"use client";

import { formatCompact } from "@/lib/format";

export function DoublingView({
  startValue,
  currentValue,
  unit,
}: {
  startValue: number;
  currentValue: number;
  unit: string;
}) {
  if (startValue <= 0 || currentValue <= 0) {
    return <p className="caption chart-pad">Doubling needs a positive starting value.</p>;
  }
  const doublings = Math.log2(currentValue / startValue);
  const whole = Math.max(0, Math.floor(Math.abs(doublings)));
  const shown = Math.min(whole, 24);
  const growing = doublings >= 0;

  return (
    <div className="chart-pad chart-block">
      <div>
        <div className="readout-value tabular">{doublings.toFixed(2)} doublings</div>
        <p className="caption">
          {growing ? "Growth" : "Decline"} from {formatCompact(startValue)} to {formatCompact(currentValue)} {unit}.
          Each step is a doubling or halving of the starting observation.
        </p>
      </div>
      <div className="doubling-steps">
        {Array.from({ length: shown + 1 }, (_, index) => {
          const size = 14 + index * 6;
          return (
            <div
              key={index}
              title={`${index} doublings`}
              style={{
                width: size,
                height: size,
                borderRadius: 4,
                background: index === shown ? "#E34432" : "#FFB399",
              }}
            />
          );
        })}
      </div>
      {whole > 24 ? <p className="caption">Showing the first 24 doubling steps of {whole}.</p> : null}
    </div>
  );
}
