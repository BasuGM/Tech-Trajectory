"use client";

import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { COMPARE_PRESETS } from "@/data/adapters";
import { CompareExplorer } from "./CompareExplorer";

function CompareInner() {
  const params = useSearchParams();
  const preset = COMPARE_PRESETS.find((item) => item.id === params.get("preset"));
  const ids = params.get("ids")?.split(",").filter(Boolean);
  const initial = preset ? [...preset.ids] : ids && ids.length >= 1 ? [...ids, "internet-share-world"].slice(0, 4) : ["internet-share-india", "internet-share-world"];
  return <CompareExplorer initialIds={initial} />;
}

export function ComparePageClient() {
  return (
    <div className="wrap page-shell">
      <header className="page-hero">
        <p className="kicker teal">Compare</p>
        <h1 className="display">Two to four annual series</h1>
        <p className="lead">Shared observed years only. Incompatible units switch to indexed growth or separate scales.</p>
      </header>
      <Suspense fallback={<p className="caption">Loading comparison…</p>}>
        <CompareInner />
      </Suspense>
    </div>
  );
}
