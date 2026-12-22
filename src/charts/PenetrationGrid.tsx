"use client";

export function PenetrationGrid({ value, label }: { value: number; label: string }) {
  const clamped = Math.max(0, Math.min(100, value));
  const full = Math.floor(clamped);
  const fraction = clamped - full;

  return (
    <div className="chart-pad chart-block" style={{ justifyItems: "center" }}>
      <div
        className="penetration-grid"
        role="img"
        aria-label={`${label}: ${clamped.toFixed(2)} percent`}
      >
        {Array.from({ length: 100 }, (_, index) => {
          const fill = index < full ? 1 : index === full ? fraction : 0;
          return (
            <div
              key={index}
              className="penetration-cell"
              style={{
                background: `linear-gradient(90deg, #E34432 ${fill * 100}%, #F0EFEF ${fill * 100}%)`,
              }}
            />
          );
        })}
      </div>
      <p className="caption">
        {label}: {clamped.toFixed(2)} of 100 cells filled. Each cell is one percentage point.
      </p>
    </div>
  );
}
