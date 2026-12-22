import type { SeriesRecord } from "@/data/schema";
import { sharedYearsMany, valueAtYear } from "./stats";

export type CompareMode = "absolute" | "indexed" | "multiples";

export type CompareAnalysis = {
  mode: CompareMode;
  years: number[];
  compatibleAbsolute: boolean;
  compatibleIndexed: boolean;
  reason: string | null;
  traces: {
    id: string;
    label: string;
    unit: string;
    values: Array<number | null>;
    indexed: Array<number | null> | null;
  }[];
};

function sameDefinition(seriesList: SeriesRecord[]) {
  const names = new Set(seriesList.map((series) => series.name));
  const units = new Set(seriesList.map((series) => series.unit));
  return names.size === 1 && units.size === 1;
}

function sameUnit(seriesList: SeriesRecord[]) {
  return new Set(seriesList.map((series) => series.unit)).size === 1;
}

export function analyseCompare(seriesList: SeriesRecord[]): CompareAnalysis {
  if (seriesList.some((series) => series.kind !== "annual")) {
    return {
      mode: "multiples",
      years: [],
      compatibleAbsolute: false,
      compatibleIndexed: false,
      reason: "Processor samples are not annual series and cannot join this comparison.",
      traces: [],
    };
  }

  const years = sharedYearsMany(seriesList);
  const traces = seriesList.map((series) => ({
    id: series.id,
    label: `${series.name} · ${series.entity}`,
    unit: series.unit,
    values: years.map((year) => valueAtYear(series, year)),
    indexed: null as Array<number | null> | null,
  }));

  if (years.length === 0) {
    return {
      mode: "multiples",
      years,
      compatibleAbsolute: false,
      compatibleIndexed: false,
      reason: "These series have no shared observed years.",
      traces,
    };
  }

  const compatibleAbsolute = sameDefinition(seriesList) || sameUnit(seriesList);
  const baseYear = years[0];
  const indexed = seriesList.map((series) => {
    const base = valueAtYear(series, baseYear);
    if (base === null || base <= 0) return null;
    return years.map((year) => {
      const value = valueAtYear(series, year);
      return value === null || value <= 0 ? null : value / base;
    });
  });
  const compatibleIndexed = indexed.every((row) => row !== null);

  if (compatibleIndexed) {
    traces.forEach((trace, index) => {
      trace.indexed = indexed[index];
    });
  }

  if (compatibleAbsolute) {
    return {
      mode: "absolute",
      years,
      compatibleAbsolute,
      compatibleIndexed,
      reason: null,
      traces,
    };
  }

  if (compatibleIndexed) {
    return {
      mode: "indexed",
      years,
      compatibleAbsolute,
      compatibleIndexed,
      reason: "Units or definitions differ, so the chart shows indexed growth from the first shared year.",
      traces,
    };
  }

  return {
    mode: "multiples",
    years,
    compatibleAbsolute,
    compatibleIndexed,
    reason: "These series cannot share an axis or a positive indexed baseline. Each series is shown on its own scale.",
    traces,
  };
}
