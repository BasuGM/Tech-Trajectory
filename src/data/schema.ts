import { z } from "zod";

export const CATEGORIES = [
  "computing",
  "storage",
  "internet",
  "ai",
  "mobile",
  "energy",
] as const;

export type CategoryId = (typeof CATEGORIES)[number];

const attributionSchema = z.union([z.string(), z.array(z.string())]);

export const sourceSchema = z.object({
  title: z.string().optional(),
  url: z.string().url(),
  attribution: attributionSchema,
});

export const pointSchema = z.tuple([z.number(), z.number()]);

export const seriesSchema = z.object({
  id: z.string().min(1),
  category: z.enum(CATEGORIES),
  name: z.string().min(1),
  entity: z.string().min(1),
  kind: z.enum(["annual", "samples"]),
  source: z.string().min(1),
  start: z.number(),
  end: z.number(),
  unit: z.string().min(1),
  points: z.array(pointSchema).min(1),
});

export const aiModelSchema = z.object({
  model: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  trainingFlop: z.number().positive().optional(),
  computeBasis: z.string().optional(),
  parameters: z.number().positive().optional(),
  trainingExamples: z.number().positive().optional(),
});

export const displaySchema = z.object({
  year: z.number().int(),
  product: z.string(),
  nominalInches: z.number(),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  pixels: z.number().int().positive(),
  source: z.string(),
});

export const transferExampleSchema = z.object({
  label: z.string(),
  rateMBps: z.number().positive(),
  source: z.string(),
  basis: z.string(),
  rateMTps: z.number().positive().optional(),
});

export const datasetSchema = z.object({
  name: z.string(),
  version: z.string(),
  cutoff: z.string(),
  notes: z.array(z.string()),
  sources: z.record(z.string(), sourceSchema),
  series: z.array(seriesSchema).length(34),
  pointFormat: z.string(),
  aiSources: z.object({
    trainingFlop: z.string(),
    parameters: z.string(),
    trainingExamples: z.string(),
  }),
  aiModels: z.array(aiModelSchema).length(899),
  displays: z.array(displaySchema).length(5),
  transferExamples: z.array(transferExampleSchema).length(13),
  coverage: z.object({
    series: z.literal(34),
    seriesPoints: z.literal(1231),
    models: z.literal(899),
    displays: z.literal(5),
    transferExamples: z.literal(13),
    sources: z.literal(32),
    limitations: z.array(z.string()),
  }),
});

export type SourceRecord = z.infer<typeof sourceSchema>;
export type SeriesRecord = z.infer<typeof seriesSchema>;
export type AiModel = z.infer<typeof aiModelSchema>;
export type DisplayRecord = z.infer<typeof displaySchema>;
export type TransferExample = z.infer<typeof transferExampleSchema>;
export type Dataset = z.infer<typeof datasetSchema>;
export type Point = z.infer<typeof pointSchema>;
