import { dataset } from "@/data/load";
import { CATEGORY_META } from "@/data/categories";
import { adapters } from "@/data/adapters";

export type SearchHit = {
  id: string;
  kind: "metric" | "model" | "experiment" | "category";
  title: string;
  subtitle: string;
  href: string;
};

export const EXPERIMENTS = [
  {
    slug: "scale-of-growth",
    title: "Scale of growth",
    summary: "Watch a square grow with area proportional to a positive annual series.",
  },
  {
    slug: "transfer-race",
    title: "Transfer race",
    summary: "Compare ideal transfer times for advertised drive reads and theoretical RAM bandwidth.",
  },
  {
    slug: "resolution-playground",
    title: "Resolution playground",
    summary: "Step through five selected iMac panels and compare pixel dimensions.",
  },
  {
    slug: "ai-model-timeline",
    title: "AI model timeline",
    summary: "Plot dated models by training computation and inspect sparse fields.",
  },
  {
    slug: "storage-affordability",
    title: "Storage affordability",
    summary: "See how many terabytes a constant-dollar budget could buy as prices fell.",
  },
] as const;

const metricHits: SearchHit[] = adapters.map((adapter) => ({
  id: adapter.id,
  kind: "metric",
  title: adapter.title,
  subtitle: `${CATEGORY_META[adapter.category].label} · ${adapter.unit}`,
  href: `/explore/${adapter.category}/${adapter.id}/`,
}));

const categoryHits: SearchHit[] = Object.entries(CATEGORY_META).map(([id, meta]) => ({
  id,
  kind: "category",
  title: meta.label,
  subtitle: meta.description,
  href: `/explore/${id}/`,
}));

const experimentHits: SearchHit[] = EXPERIMENTS.map((experiment) => ({
  id: experiment.slug,
  kind: "experiment",
  title: experiment.title,
  subtitle: experiment.summary,
  href: `/simulations/${experiment.slug}/`,
}));

export function searchAll(query: string, limit = 12): SearchHit[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const models: SearchHit[] = [];
  for (const model of dataset.aiModels) {
    if (model.model.toLowerCase().includes(q) || model.date.includes(q)) {
      models.push({
        id: model.model,
        kind: "model",
        title: model.model,
        subtitle: `AI model · ${model.date}`,
        href: `/simulations/ai-model-timeline/?q=${encodeURIComponent(model.model)}`,
      });
      if (models.length >= 6) break;
    }
  }

  const rest = [...metricHits, ...categoryHits, ...experimentHits].filter(
    (hit) =>
      hit.title.toLowerCase().includes(q) ||
      hit.subtitle.toLowerCase().includes(q) ||
      hit.id.toLowerCase().includes(q),
  );

  return [...rest, ...models].slice(0, limit);
}
