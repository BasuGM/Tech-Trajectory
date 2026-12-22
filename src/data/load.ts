import raw from "./TechTrajectory.json";
import { datasetSchema, type Dataset } from "./schema";

function assertReferences(data: Dataset) {
  const sourceIds = new Set(Object.keys(data.sources));
  const seriesIds = new Set<string>();
  let pointCount = 0;

  for (const series of data.series) {
    if (seriesIds.has(series.id)) {
      throw new Error(`Duplicate series id: ${series.id}`);
    }
    seriesIds.add(series.id);
    if (!sourceIds.has(series.source)) {
      throw new Error(`Unknown source ${series.source} on ${series.id}`);
    }
    pointCount += series.points.length;
    const first = series.points[0][0];
    const last = series.points[series.points.length - 1][0];
    if (series.kind === "annual") {
      if (series.start !== first || series.end !== last) {
        throw new Error(`Start/end mismatch on ${series.id}`);
      }
    }
  }

  if (pointCount !== data.coverage.seriesPoints) {
    throw new Error(`Expected ${data.coverage.seriesPoints} points, found ${pointCount}`);
  }

  for (const display of data.displays) {
    if (!sourceIds.has(display.source)) {
      throw new Error(`Unknown display source ${display.source}`);
    }
    if (display.pixels !== display.width * display.height) {
      throw new Error(`Pixel count mismatch on ${display.year} ${display.nominalInches}`);
    }
  }

  for (const example of data.transferExamples) {
    if (!sourceIds.has(example.source)) {
      throw new Error(`Unknown transfer source ${example.source}`);
    }
  }

  for (const key of Object.values(data.aiSources)) {
    if (!sourceIds.has(key)) {
      throw new Error(`Unknown AI source ${key}`);
    }
  }

  if (Object.keys(data.sources).length !== data.coverage.sources) {
    throw new Error("Source count does not match coverage");
  }
}

const parsed = datasetSchema.parse(raw);
assertReferences(parsed);

export const dataset: Dataset = parsed;

export const seriesById = new Map(dataset.series.map((series) => [series.id, series]));

export function getSeries(id: string) {
  return seriesById.get(id);
}

export function seriesInCategory(category: string) {
  return dataset.series.filter((series) => series.category === category);
}
