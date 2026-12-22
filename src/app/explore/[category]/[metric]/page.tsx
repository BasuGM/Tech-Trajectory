import { notFound } from "next/navigation";
import { dataset, getSeries } from "@/data/load";
import { MetricPageClient } from "@/components/MetricPageClient";

export function generateStaticParams() {
  return dataset.series.map((series) => ({ category: series.category, metric: series.id }));
}

export default async function MetricPage({ params }: { params: Promise<{ category: string; metric: string }> }) {
  const { category, metric } = await params;
  const series = getSeries(metric);
  if (!series || series.category !== category) notFound();
  return <MetricPageClient id={series.id} />;
}
