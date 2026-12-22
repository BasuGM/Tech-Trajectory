import type { Point, SeriesRecord } from "@/data/schema";

export type GrowthStats = {
  start: Point;
  end: Point;
  elapsedYears: number;
  absoluteChange: number;
  multiplier: number | null;
  percentChange: number | null;
  percentagePointChange: number | null;
  cagr: number | null;
  doublings: number | null;
  declineFactor: number | null;
};

export function isPercentUnit(unit: string) {
  return unit.includes("%") || unit.startsWith("%");
}

export function isPriceUnit(unit: string) {
  const lower = unit.toLowerCase();
  return lower.includes("per terabyte") || lower.includes("per watt") || lower.includes("price") || lower.includes("cost");
}

export function elapsedYears(start: number, end: number) {
  return end - start;
}

export function growthStats(
  start: Point,
  end: Point,
  unit: string,
): GrowthStats {
  const absoluteChange = end[1] - start[1];
  const years = elapsedYears(start[0], end[0]);
  const positiveEndpoints = start[1] > 0 && end[1] > 0;
  const multiplier = positiveEndpoints ? end[1] / start[1] : null;
  const percentChange = positiveEndpoints ? (end[1] / start[1] - 1) * 100 : null;
  const percentagePointChange = isPercentUnit(unit) ? absoluteChange : null;
  const cagr =
    positiveEndpoints && years > 0
      ? (Math.pow(end[1] / start[1], 1 / years) - 1) * 100
      : null;
  const doublings = multiplier && multiplier > 0 ? Math.log2(multiplier) : null;
  const declineFactor =
    positiveEndpoints && end[1] < start[1] ? start[1] / end[1] : null;

  return {
    start,
    end,
    elapsedYears: years,
    absoluteChange,
    multiplier,
    percentChange,
    percentagePointChange,
    cagr,
    doublings,
    declineFactor,
  };
}

export function seriesGrowth(series: SeriesRecord) {
  return growthStats(series.points[0], series.points[series.points.length - 1], series.unit);
}

export function firstPositivePoint(points: Point[]) {
  return points.find((point) => point[1] > 0) ?? null;
}

export function observationAtOrBefore(points: Point[], time: number) {
  let chosen = points[0];
  let index = 0;
  for (let i = 0; i < points.length; i += 1) {
    if (points[i][0] <= time + 1e-9) {
      chosen = points[i];
      index = i;
    } else {
      break;
    }
  }
  return { point: chosen, index };
}

export function nearestObservation(points: Point[], time: number) {
  let best = 0;
  let bestDist = Math.abs(points[0][0] - time);
  for (let i = 1; i < points.length; i += 1) {
    const dist = Math.abs(points[i][0] - time);
    if (dist < bestDist) {
      best = i;
      bestDist = dist;
    }
  }
  return best;
}

export function gapsInAnnual(points: Point[]) {
  const years = points.map((point) => point[0]);
  const missing: number[] = [];
  for (let year = years[0] + 1; year < years[years.length - 1]; year += 1) {
    if (!years.includes(year)) missing.push(year);
  }
  return missing;
}

export function sharedYears(a: SeriesRecord, b: SeriesRecord) {
  if (a.kind !== "annual" || b.kind !== "annual") return [];
  const setB = new Set(b.points.map((point) => point[0]));
  return a.points.map((point) => point[0]).filter((year) => setB.has(year));
}

export function sharedYearsMany(seriesList: SeriesRecord[]) {
  if (seriesList.length === 0) return [];
  return seriesList
    .slice(1)
    .reduce((years, series) => {
      const set = new Set(series.points.map((point) => point[0]));
      return years.filter((year) => set.has(year));
    }, seriesList[0].points.map((point) => point[0]));
}

export function valueAtYear(series: SeriesRecord, year: number) {
  const point = series.points.find((item) => item[0] === year);
  return point ? point[1] : null;
}

export function indexSeries(series: SeriesRecord, years: number[], baseYear: number) {
  const base = valueAtYear(series, baseYear);
  if (base === null || base <= 0) return null;
  return years.map((year) => {
    const value = valueAtYear(series, year);
    return value === null ? null : value / base;
  });
}

export function idealTransferSeconds(fileMB: number, rateMBps: number) {
  return fileMB / rateMBps;
}

export function affordableTerabytes(budget: number, pricePerTb: number) {
  if (pricePerTb <= 0) return null;
  return budget / pricePerTb;
}

export function dateToDecimalYear(isoDate: string) {
  const [year, month, day] = isoDate.split("-").map(Number);
  const start = Date.UTC(year, 0, 1);
  const current = Date.UTC(year, month - 1, day);
  const end = Date.UTC(year + 1, 0, 1);
  return year + (current - start) / (end - start);
}
