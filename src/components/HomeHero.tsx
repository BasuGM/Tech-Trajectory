"use client";

import Link from "next/link";
import { useState } from "react";
import { getAdapter } from "@/data/adapters";
import { MetricStage } from "./MetricStage";

const DATASETS = [
  { id: "fastest-supercomputer-world", label: "Supercomputer" },
  { id: "transistors-world", label: "Transistors" },
] as const;

export function HomeHero() {
  const [id, setId] = useState("fastest-supercomputer-world");
  const adapter = getAdapter(id)!;

  return (
    <div className="hero-stage">
      <div className="tabs" role="tablist" aria-label="Hero dataset">
        {DATASETS.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            className={`tab ${id === item.id ? "is-active" : ""}`}
            aria-selected={id === item.id}
            onClick={() => setId(item.id)}
          >
            {item.label}
          </button>
        ))}
        <Link className="btn-secondary" href={`/explore/${adapter.category}/${adapter.id}/`}>
          Inspect the data
        </Link>
      </div>
      <MetricStage
        adapter={adapter}
        stageId="home-hero"
        durationMs={20000}
        compact
        allowedViews={["scale", "line"]}
        initialView="scale"
        onAdapterChange={setId}
      />
    </div>
  );
}
