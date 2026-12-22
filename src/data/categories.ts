import type { CategoryId } from "./schema";

export const CATEGORY_META: Record<
  CategoryId,
  { label: string; kicker: string; description: string; leadMetric: string; tint: "mint" | "butter" | "peach" | "sage" | "idle" | "coral" }
> = {
  computing: {
    label: "Computing",
    kicker: "Processors and machines",
    description: "Transistors, the fastest supercomputer, and sampled processor measurements.",
    leadMetric: "fastest-supercomputer-world",
    tint: "peach",
  },
  storage: {
    label: "Memory and storage",
    kicker: "Price of a terabyte",
    description: "RAM, flash, magnetic disk and SSD prices in constant dollars.",
    leadMetric: "price-disk-world",
    tint: "butter",
  },
  internet: {
    label: "Internet",
    kicker: "India and World",
    description: "Users, penetration, broadband and landline subscriptions.",
    leadMetric: "internet-share-world",
    tint: "mint",
  },
  ai: {
    label: "Artificial intelligence",
    kicker: "Research and investment",
    description: "Publications, investment, survey adoption and dated model records.",
    leadMetric: "publications-world",
    tint: "sage",
  },
  mobile: {
    label: "Mobile",
    kicker: "Subscriptions",
    description: "Total subscriptions and subscriptions per 100 people. Rates can exceed 100.",
    leadMetric: "mobile-total-world",
    tint: "idle",
  },
  energy: {
    label: "Energy",
    kicker: "Solar",
    description: "Installed solar capacity and module prices. No battery series.",
    leadMetric: "solar-capacity-world",
    tint: "coral",
  },
};

export const CATEGORY_ORDER: CategoryId[] = [
  "computing",
  "storage",
  "internet",
  "ai",
  "mobile",
  "energy",
];
