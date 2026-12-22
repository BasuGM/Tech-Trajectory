"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { adapters } from "@/data/adapters";
import { CATEGORY_META, CATEGORY_ORDER } from "@/data/categories";
import { MiniChart } from "@/charts/MiniChart";
import type { CategoryId } from "@/data/schema";

export function ExploreCatalogue({ category }: { category?: CategoryId }) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<CategoryId | "all">(category ?? "all");
  const filtered = useMemo(() => {
    return adapters.filter((adapter) => {
      const categoryOk = active === "all" || adapter.category === active;
      const q = query.trim().toLowerCase();
      const textOk = !q || adapter.title.toLowerCase().includes(q) || adapter.id.includes(q) || adapter.unit.toLowerCase().includes(q);
      return categoryOk && textOk;
    });
  }, [active, query]);

  return (
    <div className="stack">
      <div className="tabs">
        <button type="button" className={`tab ${active === "all" ? "is-active" : ""}`} onClick={() => setActive("all")}>
          All
        </button>
        {CATEGORY_ORDER.map((id) => (
          <button key={id} type="button" className={`tab ${active === id ? "is-active" : ""}`} onClick={() => setActive(id)}>
            {CATEGORY_META[id].label}
          </button>
        ))}
      </div>
      <label className="field">
        <span>Filter metrics</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, unit or id" />
      </label>
      {filtered.length === 0 ? (
        <div className="note-panel stack">
          <p>No metrics match that search.</p>
          <button
            className="btn-secondary"
            type="button"
            onClick={() => {
              setQuery("");
              setActive(category ?? "all");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="catalogue">
          {filtered.map((adapter) => (
            <article key={adapter.id} className="metric-card">
              <Link href={`/explore/${adapter.category}/${adapter.id}/`} className="metric-card-link">
                <h3>{adapter.title}</h3>
                <p className="caption">
                  {adapter.series.start}–{adapter.series.end} · {adapter.unit}
                </p>
                <MiniChart points={adapter.points} scatter={adapter.kind === "samples"} />
              </Link>
              <div className="metric-card-actions">
                <Link href={`/explore/${adapter.category}/${adapter.id}/`} className="text-link">
                  Open series
                </Link>
                {adapter.kind === "annual" ? (
                  <Link href={`/compare/?ids=${adapter.id}`} className="text-link">
                    Compare
                  </Link>
                ) : null}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
