import type { Point } from "@/data/schema";
import { linePath, makeX, makeY, svgCoord } from "./scale";

export function MiniChart({ points, scatter = false }: { points: Point[]; scatter?: boolean }) {
  const width = 320;
  const height = 88;
  const pad = { top: 8, right: 6, bottom: 8, left: 6 };
  const x = makeX(points, width, pad);
  const y = makeY(points, height, pad, points.every((point) => point[1] > 0));
  return (
    <svg className="mini-chart-svg" viewBox={`0 0 ${width} ${height}`} width="100%" height="88" aria-hidden="true">
      {scatter
        ? points.map((point, index) => (
            <circle key={index} cx={svgCoord(x(point[0]))} cy={svgCoord(y(Math.max(point[1], 1e-9)))} r="1.8" fill="#E34432" />
          ))
        : (
          <path d={linePath(points, x, (value) => y(Math.max(value, points.every((p) => p[1] > 0) ? 1e-9 : value)))} fill="none" stroke="#E34432" strokeWidth="2" />
        )}
    </svg>
  );
}
