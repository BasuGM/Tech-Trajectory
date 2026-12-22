"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { adapters, getAdapter } from "@/data/adapters";
import { CATEGORY_META } from "@/data/categories";
import { DataTable } from "./DataTable";
import { MetricStage } from "./MetricStage";
import { downloadText, seriesToCsv, seriesToJson } from "@/lib/export";
import { formatCagr, formatCompact, formatMultiplier, formatPercent, formatPp } from "@/lib/format";
import { sourceAttribution, sourceTitle } from "@/lib/sources";
import { getSource } from "@/lib/sources";
import { growthStats } from "@/lib/stats";

export function MetricPageClient({ id }: { id: string }) {
  const router = useRouter();
  const adapter = getAdapter(id)!;
  const [from, setFrom] = useState(0);
  const [to, setTo] = useState(adapter.points.length - 1);
  const stats = growthStats(adapter.points[from], adapter.points[to], adapter.unit);
  const related = adapters.filter((item) => item.category === adapter.category && item.id !== adapter.id).slice(0, 4);
  const source = getSource(adapter.sourceId);
  const rangePoints = useMemo(() => adapter.points.slice(from, to + 1), [adapter.points, from, to]);

  return (
    <div className="wrap page-shell stack-lg">
      <header className="page-hero">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link href="/explore/">Explore</Link>
          <span>/</span>
          <Link href={`/explore/${adapter.category}/`}>{CATEGORY_META[adapter.category].label}</Link>
          <span>/</span>
          <span>{adapter.series.name}</span>
        </nav>
        <h1 className="display">{adapter.title}</h1>
        <p className="lead">{adapter.definition}</p>
        <p className="caption">
          Source: {sourceTitle(adapter.sourceId)}. {sourceAttribution(adapter.sourceId)}{" "}
          {source ? (
            <a href={source.url} target="_blank" rel="noreferrer">
              Original source
            </a>
          ) : null}
        </p>
      </header>
      <MetricStage
        adapter={adapter}
        stageId={`metric-${adapter.id}`}
        onAdapterChange={(nextId) => {
          const next = getAdapter(nextId);
          if (next) router.push(`/explore/${next.category}/${next.id}/`);
        }}
      />
      <div className="stats-row">
        <div className="stat-block">
          <span className="caption">Start</span>
          <strong className="tabular">{formatCompact(stats.start[1])}</strong>
        </div>
        <div className="stat-block">
          <span className="caption">End</span>
          <strong className="tabular">{formatCompact(stats.end[1])}</strong>
        </div>
        <div className="stat-block">
          <span className="caption">Change</span>
          <strong className="tabular">
            {stats.percentagePointChange !== null ? formatPp(stats.percentagePointChange) : formatCompact(stats.absoluteChange)}
          </strong>
        </div>
        <div className="stat-block">
          <span className="caption">Multiplier</span>
          <strong className="tabular">{formatMultiplier(stats.multiplier)}</strong>
        </div>
        <div className="stat-block">
          <span className="caption">CAGR</span>
          <strong className="tabular">{formatCagr(stats.cagr)}</strong>
        </div>
      </div>
      {stats.percentChange !== null ? <p className="caption">Percentage change {formatPercent(stats.percentChange)}</p> : null}
      {stats.multiplier === null ? <p className="caption">A zero baseline supports absolute change only.</p> : null}
      <div className="settings-panel">
        <label className="field">
          <span>Start observation</span>
          <input type="range" min={0} max={adapter.points.length - 1} value={from} onChange={(event) => setFrom(Math.min(Number(event.target.value), to))} />
        </label>
        <label className="field">
          <span>End observation</span>
          <input type="range" min={0} max={adapter.points.length - 1} value={to} onChange={(event) => setTo(Math.max(Number(event.target.value), from))} />
        </label>
        <div className="hero-actions">
          <button className="btn-secondary" type="button" onClick={() => downloadText(`${adapter.id}.csv`, seriesToCsv(adapter.series, from, to), "text/csv")}>
            Export CSV
          </button>
          <button className="btn-secondary" type="button" onClick={() => downloadText(`${adapter.id}.json`, seriesToJson(adapter.series, from, to), "application/json")}>
            Export JSON
          </button>
        </div>
      </div>
      <DataTable points={rangePoints} kind={adapter.kind} unit={adapter.unit} />
      <div>
        <h2 className="h-sm">Related metrics</h2>
        <ul className="related-list">
          {related.map((item) => (
            <li key={item.id}>
              <Link href={`/explore/${item.category}/${item.id}/`}>{item.title}</Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
