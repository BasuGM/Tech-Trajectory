import { notFound } from "next/navigation";
import { EXPERIMENTS } from "@/lib/search";
import { ExperimentPageClient } from "@/components/ExperimentPageClient";

export function generateStaticParams() {
  return EXPERIMENTS.map((experiment) => ({ slug: experiment.slug }));
}

export default async function ExperimentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const experiment = EXPERIMENTS.find((item) => item.slug === slug);
  if (!experiment) notFound();
  return <ExperimentPageClient slug={experiment.slug} title={experiment.title} summary={experiment.summary} />;
}
