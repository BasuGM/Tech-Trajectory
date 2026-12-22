import { notFound } from "next/navigation";
import { adaptersInCategory, getAdapter } from "@/data/adapters";
import { CATEGORY_META, CATEGORY_ORDER } from "@/data/categories";
import { CATEGORIES, type CategoryId } from "@/data/schema";
import { ExploreCatalogue } from "@/components/ExploreCatalogue";
import { MetricStage } from "@/components/MetricStage";
import { EXPERIMENTS } from "@/lib/search";
import Link from "next/link";

export function generateStaticParams() {
  return CATEGORY_ORDER.map((category) => ({ category }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!CATEGORIES.includes(category as CategoryId)) notFound();
  const id = category as CategoryId;
  const meta = CATEGORY_META[id];
  const lead = getAdapter(meta.leadMetric)!;
  const related = EXPERIMENTS.filter((experiment) => {
    if (id === "storage") return experiment.slug === "storage-affordability" || experiment.slug === "transfer-race";
    if (id === "ai") return experiment.slug === "ai-model-timeline";
    if (id === "computing") return experiment.slug === "scale-of-growth";
    if (id === "internet") return false;
    return false;
  });

  return (
    <div className="wrap page-shell stack-lg">
      <header className="page-hero">
        <p className={`kicker ${meta.kickerTone}`}>{meta.kicker}</p>
        <h1 className="display">{meta.label}</h1>
        <p className="lead">{meta.description}</p>
      </header>
      <MetricStage adapter={lead} stageId={`category-${id}`} />
      <ExploreCatalogue category={id} />
      {related.length ? (
        <div className="stack">
          <h2 className="h-sm">Related experiments</h2>
          <ul className="related-list">
            {related.map((experiment) => (
              <li key={experiment.slug}>
                <Link href={`/simulations/${experiment.slug}/`}>{experiment.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="caption">{adaptersInCategory(id).length} metrics in this category.</p>
    </div>
  );
}
