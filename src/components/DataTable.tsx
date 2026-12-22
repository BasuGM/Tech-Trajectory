"use client";

import { useMemo, useState } from "react";
import type { Point } from "@/data/schema";
import { formatExact, formatYear } from "@/lib/format";

export function DataTable({
  points,
  kind,
  unit,
}: {
  points: Point[];
  kind: "annual" | "samples";
  unit: string;
}) {
  const [sort, setSort] = useState<"year" | "value">("year");
  const [dir, setDir] = useState<1 | -1>(1);
  const rows = useMemo(() => {
    const copy = points.map((point, index) => ({ point, index }));
    copy.sort((a, b) => (sort === "year" ? a.point[0] - b.point[0] : a.point[1] - b.point[1]) * dir);
    return copy;
  }, [dir, points, sort]);

  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            <th>
              <button type="button" onClick={() => { setSort("year"); setDir(sort === "year" ? ((dir * -1) as 1 | -1) : 1); }}>
                {kind === "samples" ? "Decimal year" : "Year"}
              </button>
            </th>
            <th>
              <button type="button" onClick={() => { setSort("value"); setDir(sort === "value" ? ((dir * -1) as 1 | -1) : 1); }}>
                Value ({unit})
              </button>
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={`${row.point[0]}-${row.index}`}>
              <td className="tabular">{formatYear(row.point[0], kind)}</td>
              <td className="tabular">{formatExact(row.point[1])}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
