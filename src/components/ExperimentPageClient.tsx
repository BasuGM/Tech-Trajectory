"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AiModelTimeline } from "@/experiments/AiModelTimeline";
import { ResolutionPlayground } from "@/experiments/ResolutionPlayground";
import { ScaleOfGrowth } from "@/experiments/ScaleOfGrowth";
import { StorageAffordability } from "@/experiments/StorageAffordability";
import { TransferRace } from "@/experiments/TransferRace";

function ExperimentBody({ slug }: { slug: string }) {
  const params = useSearchParams();
  if (slug === "scale-of-growth") return <ScaleOfGrowth />;
  if (slug === "transfer-race") return <TransferRace />;
  if (slug === "resolution-playground") return <ResolutionPlayground />;
  if (slug === "ai-model-timeline") return <AiModelTimeline initialQuery={params.get("q") ?? ""} />;
  return <StorageAffordability />;
}

export function ExperimentPageClient({ slug, title, summary }: { slug: string; title: string; summary: string }) {
  return (
    <div className="wrap page-shell">
      <header className="page-hero">
        <p className="kicker sage">Experiment</p>
        <h1 className="display">{title}</h1>
        <p className="lead">{summary}</p>
      </header>
      <Suspense fallback={<p className="caption">Loading experiment…</p>}>
        <ExperimentBody slug={slug} />
      </Suspense>
    </div>
  );
}
