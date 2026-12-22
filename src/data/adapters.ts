import { dataset, getSeries, seriesInCategory } from "./load";
import type { CategoryId, Point, SeriesRecord } from "./schema";
import { firstPositivePoint, gapsInAnnual, isPercentUnit, isPriceUnit } from "@/lib/stats";

export type ViewId =
  | "line"
  | "scatter"
  | "scale"
  | "grid"
  | "doubling"
  | "bars"
  | "beforeAfter"
  | "costCollapse"
  | "table";

export type DatasetAdapter = {
  id: string;
  series: SeriesRecord;
  title: string;
  definition: string;
  unit: string;
  kind: "annual" | "samples";
  category: CategoryId;
  entity: string;
  sourceId: string;
  points: Point[];
  domain: [number, number];
  views: ViewId[];
  defaultView: ViewId;
  gaps: number[];
  partialYear: boolean;
  scaleStart: Point | null;
  canLog: boolean;
  isPercent: boolean;
  isPrice: boolean;
};

function definitionFor(series: SeriesRecord) {
  const entity = series.entity === "World" || series.entity === "India" ? ` for ${series.entity}` : ` (${series.entity})`;
  return `${series.name}${entity}. Unit: ${series.unit}.`;
}

export function viewsFor(series: SeriesRecord): ViewId[] {
  if (series.kind === "samples") return ["scatter", "table"];
  const views: ViewId[] = ["line", "bars", "beforeAfter", "table"];
  const positiveStart = series.points[0][1] > 0;
  const hasPositive = series.points.some((point) => point[1] > 0);
  if (hasPositive) views.splice(1, 0, "scale");
  if (positiveStart) views.splice(2, 0, "doubling");
  if (series.id.startsWith("internet-share-")) views.splice(1, 0, "grid");
  if (isPriceUnit(series.unit) && hasPositive) views.push("costCollapse");
  return views;
}

export function adaptSeries(series: SeriesRecord): DatasetAdapter {
  const views = viewsFor(series);
  return {
    id: series.id,
    series,
    title: series.entity === "World" || series.entity === "India" || series.entity === "Selected processors"
      ? `${series.name} · ${series.entity}`
      : `${series.name} · ${series.entity}`,
    definition: definitionFor(series),
    unit: series.unit,
    kind: series.kind,
    category: series.category,
    entity: series.entity,
    sourceId: series.source,
    points: series.points,
    domain: [series.points[0][0], series.points[series.points.length - 1][0]],
    views,
    defaultView: series.kind === "samples" ? "scatter" : series.id === "fastest-supercomputer-world" ? "scale" : "line",
    gaps: series.kind === "annual" ? gapsInAnnual(series.points) : [],
    partialYear: series.points[series.points.length - 1][0] === 2026,
    scaleStart: firstPositivePoint(series.points),
    canLog: series.points.every((point) => point[1] > 0),
    isPercent: isPercentUnit(series.unit),
    isPrice: isPriceUnit(series.unit),
  };
}

export function getAdapter(id: string) {
  const series = getSeries(id);
  return series ? adaptSeries(series) : undefined;
}

export const adapters = dataset.series.map(adaptSeries);

export function adaptersInCategory(category: string) {
  return seriesInCategory(category).map(adaptSeries);
}

export const POSITIVE_ANNUAL_IDS = adapters
  .filter((adapter) => adapter.kind === "annual" && adapter.scaleStart)
  .map((adapter) => adapter.id);

export const PRICE_STORAGE_IDS = [
  "price-memory-world",
  "price-flash-world",
  "price-disk-world",
  "price-solid-state-world",
] as const;

export const COMPARE_PRESETS = [
  {
    id: "internet-penetration",
    label: "Internet penetration",
    ids: ["internet-share-india", "internet-share-world"],
  },
  {
    id: "internet-users",
    label: "Internet users",
    ids: ["internet-users-india", "internet-users-world"],
  },
  {
    id: "mobile-subscriptions",
    label: "Mobile subscriptions",
    ids: ["mobile-total-india", "mobile-total-world"],
  },
  {
    id: "storage-prices",
    label: "Storage prices",
    ids: ["price-disk-world", "price-memory-world", "price-solid-state-world"],
  },
  {
    id: "solar-capacity",
    label: "Solar capacity",
    ids: ["solar-capacity-india", "solar-capacity-world"],
  },
] as const;
