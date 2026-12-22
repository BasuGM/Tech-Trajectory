import { scaleLinear, scaleLog, scaleSymlog } from "d3-scale";
import { extent, max, min } from "d3-array";
import type { Point } from "@/data/schema";

export function timeExtent(points: Point[]): [number, number] {
  const values = points.map((point) => point[0]);
  return [min(values) ?? 0, max(values) ?? 1];
}

export function valueExtent(points: Point[], log: boolean): [number, number] {
  const values = points.map((point) => point[1]);
  const lo = min(values) ?? 0;
  const hi = max(values) ?? 1;
  if (log) return [Math.max(lo, 1e-12), Math.max(hi, lo * 1.01)];
  const pad = (hi - lo) * 0.08 || Math.abs(hi) * 0.08 || 1;
  return [Math.min(0, lo), hi + pad];
}

export function makeX(points: Point[], width: number, pad: { left: number; right: number }) {
  const [x0, x1] = timeExtent(points);
  return scaleLinear().domain([x0, x1]).range([pad.left, width - pad.right]);
}

export function makeY(points: Point[], height: number, pad: { top: number; bottom: number }, log: boolean) {
  const [y0, y1] = valueExtent(points, log);
  if (log) {
    return scaleLog().domain([y0, y1]).range([height - pad.bottom, pad.top]).nice();
  }
  if (y0 < 0) {
    return scaleSymlog().domain([y0, y1]).range([height - pad.bottom, pad.top]);
  }
  return scaleLinear().domain([y0, y1]).range([height - pad.bottom, pad.top]).nice();
}

export function svgCoord(value: number) {
  return Number(value.toFixed(2));
}

export function linePath(points: Point[], x: (value: number) => number, y: (value: number) => number) {
  return points
    .map((point, index) => `${index === 0 ? "M" : "L"}${svgCoord(x(point[0]))},${svgCoord(y(point[1]))}`)
    .join(" ");
}

export function areaPath(
  points: Point[],
  x: (value: number) => number,
  y: (value: number) => number,
  baseline: number,
) {
  if (points.length === 0) return "";
  const line = linePath(points, x, y);
  const last = points[points.length - 1];
  const first = points[0];
  return `${line} L${svgCoord(x(last[0]))},${svgCoord(baseline)} L${svgCoord(x(first[0]))},${svgCoord(baseline)} Z`;
}

export function ticks(count: number, domain: [number, number]) {
  return scaleLinear().domain(domain).ticks(count);
}

export function visiblePoints(points: Point[], endIndex: number, startIndex = 0) {
  return points.slice(startIndex, endIndex + 1);
}

export function interpolateValue(points: Point[], time: number) {
  if (time <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (time >= last[0]) return last[1];
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1];
    const next = points[i];
    if (time <= next[0]) {
      const span = next[0] - prev[0] || 1;
      const t = (time - prev[0]) / span;
      return prev[1] + (next[1] - prev[1]) * t;
    }
  }
  return last[1];
}

export { extent };
