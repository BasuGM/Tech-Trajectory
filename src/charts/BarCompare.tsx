"use client";

import { formatCompact } from "@/lib/format";

export function BarCompare({
  items,
}: {
  items: { label: string; value: number; unit: string; color?: string }[];
}) {
  const max = Math.max(...items.map((item) => Math.abs(item.value)), 1e-9);
  return (
    <div className="bar-list">
      {items.map((item) => (
        <div key={item.label} className="bar-row">
          <div className="bar-row-head">
            <span>{item.label}</span>
            <span className="tabular">
              {formatCompact(item.value)} {item.unit}
            </span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{
                width: `${(Math.abs(item.value) / max) * 100}%`,
                background: item.color ?? "#E34432",
                transition: "width 240ms ease",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
