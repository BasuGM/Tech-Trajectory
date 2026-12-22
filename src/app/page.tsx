import Link from "next/link";
import { adaptersInCategory, getAdapter } from "@/data/adapters";
import { CATEGORY_META, CATEGORY_ORDER } from "@/data/categories";
import { dataset } from "@/data/load";
import { CategoryArt } from "@/components/CategoryArt";
import { MiniChart } from "@/charts/MiniChart";
import { HomeHero } from "@/components/HomeHero";
import { TransferRace } from "@/experiments/TransferRace";
import { AiModelTimeline } from "@/experiments/AiModelTimeline";
import { ComparePreview } from "@/components/ComparePreview";
import { formatCompact, formatMultiplier } from "@/lib/format";
import { seriesGrowth } from "@/lib/stats";

export default function HomePage() {
  const transistors = getAdapter("transistors-world")!;
  const users = getAdapter("internet-users-world")!;
  const disk = getAdapter("price-disk-world")!;
  const highlights = [
    { adapter: transistors, label: "Transistor growth", href: "/explore/computing/transistors-world/" },
    { adapter: users, label: "Worldwide connectivity", href: "/explore/internet/internet-users-world/" },
    { adapter: disk, label: "Storage price decline", href: "/explore/storage/price-disk-world/" },
  ];

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <p className="kicker">Watch technology evolve</p>
            <h1 className="display">How much faster did the fastest supercomputer get?</h1>
            <p className="lead">
              From 1993 to 2026 the world&apos;s fastest machine moves from 124 GFLOP/s to 2,198,400,000 GFLOP/s.
              The story plays on its own. Drag the year if a moment surprises you.
            </p>
            <div className="hero-actions">
              <Link href="/explore/" className="btn-primary">
                Explore
              </Link>
            </div>
          </div>
          <HomeHero />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker sage">Three source-backed changes</p>
            <h2 className="h-md">The size of the change, with both endpoint years</h2>
          </div>
          <div className="highlights">
            {highlights.map((item) => {
              const stats = seriesGrowth(item.adapter.series);
              const headline = item.adapter.isPrice && stats.declineFactor
                ? `${formatMultiplier(stats.declineFactor)} cheaper`
                : formatMultiplier(stats.multiplier);
              return (
                <Link key={item.adapter.id} href={item.href} className="highlight">
                  <span className="caption">{item.label}</span>
                  <strong className="tabular">{headline}</strong>
                  <span className="caption">
                    {item.adapter.series.start}–{item.adapter.series.end}: {formatCompact(stats.start[1])} → {formatCompact(stats.end[1])} {item.adapter.unit}
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker teal">Six historical categories</p>
            <h2 className="h-md">Every series in the file, grouped by subject</h2>
          </div>
          <div className="tile-grid">
            {CATEGORY_ORDER.map((category) => {
              const meta = CATEGORY_META[category];
              const items = adaptersInCategory(category);
              const preview = items[0];
              return (
                <Link key={category} href={`/explore/${category}/`} className={`tile ${meta.tint}`}>
                  <CategoryArt category={category} />
                  <h3>{meta.label}</h3>
                  <p className="caption">{meta.description}</p>
                  <p className="caption">{items.length} metrics</p>
                  <div className="mini-chart">
                    <MiniChart points={preview.points} scatter={preview.kind === "samples"} />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section band-mint">
        <div className="wrap feature-row">
          <div className="section-head">
            <p className="kicker">Transfer race</p>
            <h2 className="h-md">Ideal times for the same file</h2>
            <p className="lead">Advertised drive reads and theoretical RAM bandwidth, using only the transfer examples in the file.</p>
            <Link href="/simulations/transfer-race/" className="text-link">Open the full experiment</Link>
          </div>
          <TransferRace compact />
        </div>
      </section>

      <section className="section">
        <div className="wrap feature-row reverse">
          <ComparePreview />
          <div className="section-head">
            <p className="kicker teal">India and World</p>
            <h2 className="h-md">Internet penetration on shared years</h2>
            <p className="lead">The comparison uses observed years both series share. Missing years stay missing.</p>
            <Link href="/compare/?preset=internet-penetration" className="text-link">Open Compare</Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <p className="kicker sage">AI model timeline</p>
            <h2 className="h-md">Dated models, plotted only where training computation is present</h2>
          </div>
          <AiModelTimeline compact />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="caption">
            {dataset.coverage.series} series, {dataset.coverage.seriesPoints} points, {dataset.coverage.models} model records,{" "}
            {dataset.coverage.displays} displays, {dataset.coverage.transferExamples} transfer examples and {dataset.coverage.sources} sources.
            2026 is partial wherever it appears.
          </p>
        </div>
      </section>

      <section className="closing">
        <div className="wrap closing-inner">
          <h2 className="h-md">Compare two series on the years they share</h2>
          <p className="lead">Absolute values when the units match. Indexed growth when they do not.</p>
          <Link href="/compare/" className="btn-secondary">
            Compare
          </Link>
        </div>
      </section>
    </>
  );
}
