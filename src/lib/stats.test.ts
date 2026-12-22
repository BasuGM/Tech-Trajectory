import { describe, expect, it } from "vitest";
import { dataset, getSeries } from "@/data/load";
import { analyseCompare } from "@/lib/compare";
import {
  affordableTerabytes,
  firstPositivePoint,
  gapsInAnnual,
  growthStats,
  idealTransferSeconds,
  seriesGrowth,
  sharedYears,
} from "@/lib/stats";

describe("dataset integrity", () => {
  it("loads the declared coverage", () => {
    expect(dataset.series).toHaveLength(34);
    expect(dataset.series.reduce((sum, series) => sum + series.points.length, 0)).toBe(1231);
    expect(dataset.aiModels).toHaveLength(899);
    expect(dataset.displays).toHaveLength(5);
    expect(dataset.transferExamples).toHaveLength(13);
    expect(Object.keys(dataset.sources)).toHaveLength(32);
  });

  it("keeps both 2009 iMac panels", () => {
    const panels = dataset.displays.filter((display) => display.year === 2009);
    expect(panels).toHaveLength(2);
    expect(panels.map((panel) => panel.nominalInches).sort()).toEqual([21.5, 27]);
  });
});

describe("growth calculations", () => {
  it("computes the supercomputer endpoint ratio", () => {
    const series = getSeries("fastest-supercomputer-world")!;
    const stats = seriesGrowth(series);
    expect(stats.start).toEqual([1993, 124]);
    expect(stats.end).toEqual([2026, 2198400000]);
    expect(stats.multiplier).toBeCloseTo(2198400000 / 124, 8);
  });

  it("omits multiplier and CAGR for a zero baseline", () => {
    const stats = growthStats([1990, 0], [2025, 70], "% of population");
    expect(stats.multiplier).toBeNull();
    expect(stats.cagr).toBeNull();
    expect(stats.percentChange).toBeNull();
    expect(stats.percentagePointChange).toBe(70);
    expect(stats.absoluteChange).toBe(70);
  });

  it("uses percentage-point change for percent units", () => {
    const series = getSeries("internet-share-world")!;
    const stats = seriesGrowth(series);
    expect(stats.percentagePointChange).toBeCloseTo(73.6 - 15.6, 8);
  });

  it("finds the first positive India internet observation", () => {
    const series = getSeries("internet-share-india")!;
    expect(firstPositivePoint(series.points)).toEqual([1992, 0.000111]);
  });
});

describe("coverage gaps and overlap", () => {
  it("marks missing annual years without filling them", () => {
    expect(gapsInAnnual(getSeries("internet-share-india")!.points)).toEqual([1991]);
    expect(gapsInAnnual(getSeries("mobile-total-world")!.points)).toEqual([2000, 2001, 2002, 2003, 2004]);
  });

  it("compares India and World internet share on shared years only", () => {
    const years = sharedYears(getSeries("internet-share-india")!, getSeries("internet-share-world")!);
    expect(years[0]).toBe(2005);
    expect(years[years.length - 1]).toBe(2025);
  });

  it("reports empty overlap for incompatible sample series", () => {
    const analysis = analyseCompare([getSeries("frequency")!, getSeries("cores")!]);
    expect(analysis.years).toHaveLength(0);
    expect(analysis.reason).toMatch(/samples/i);
  });

  it("indexes mixed units when a positive shared baseline exists", () => {
    const analysis = analyseCompare([
      getSeries("transistors-world")!,
      getSeries("fastest-supercomputer-world")!,
    ]);
    expect(analysis.mode).toBe("indexed");
    expect(analysis.years[0]).toBe(1993);
  });
});

describe("experiments", () => {
  it("computes ideal transfer seconds", () => {
    expect(idealTransferSeconds(1000, 220)).toBeCloseTo(1000 / 220, 10);
    expect(idealTransferSeconds(1000, 51200)).toBeCloseTo(1000 / 51200, 10);
  });

  it("computes affordable terabytes from constant-dollar prices", () => {
    expect(affordableTerabytes(100, 25)).toBe(4);
    expect(affordableTerabytes(100, 0)).toBeNull();
  });

  it("keeps sparse AI fields optional", () => {
    const missingFlop = dataset.aiModels.filter((model) => model.trainingFlop === undefined);
    const missingParams = dataset.aiModels.filter((model) => model.parameters === undefined);
    expect(missingFlop.length).toBe(349);
    expect(missingParams.length).toBe(156);
    expect(dataset.aiModels.every((model) => !model.trainingFlop || model.computeBasis)).toBe(true);
  });
});
