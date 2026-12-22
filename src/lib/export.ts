import type { SeriesRecord } from "@/data/schema";

export function seriesToCsv(series: SeriesRecord, fromIndex = 0, toIndex = series.points.length - 1) {
  const rows = [["year", "value", "unit", "sourceId", "seriesId"]];
  for (let i = fromIndex; i <= toIndex; i += 1) {
    const [year, value] = series.points[i];
    rows.push([String(year), String(value), series.unit, series.source, series.id]);
  }
  return rows.map((row) => row.map(csvEscape).join(",")).join("\n");
}

export function seriesToJson(series: SeriesRecord, fromIndex = 0, toIndex = series.points.length - 1) {
  return JSON.stringify(
    {
      seriesId: series.id,
      name: series.name,
      entity: series.entity,
      unit: series.unit,
      sourceId: series.source,
      points: series.points.slice(fromIndex, toIndex + 1),
    },
    null,
    2,
  );
}

function csvEscape(value: string) {
  if (/[",\n]/.test(value)) return `"${value.replaceAll('"', '""')}"`;
  return value;
}

export function downloadText(filename: string, text: string, type: string) {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
