import { dataset } from "@/data/load";
import type { SourceRecord } from "@/data/schema";

export function getSource(id: string): SourceRecord | undefined {
  return dataset.sources[id];
}

export function sourceTitle(id: string) {
  const source = getSource(id);
  if (!source) return id;
  if (source.title) return source.title;
  return Array.isArray(source.attribution) ? source.attribution[0] : source.attribution;
}

export function sourceAttribution(id: string) {
  const source = getSource(id);
  if (!source) return "";
  return Array.isArray(source.attribution) ? source.attribution.join("; ") : source.attribution;
}

export function aiFieldSource(field: "trainingFlop" | "parameters" | "trainingExamples") {
  return dataset.aiSources[field];
}
