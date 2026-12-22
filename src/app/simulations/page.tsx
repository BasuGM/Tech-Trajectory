import Link from "next/link";
import { EXPERIMENTS } from "@/lib/search";

export default function SimulationsPage() {
  return (
    <div className="wrap page-shell">
      <header className="page-hero">
        <p className="kicker sage">Experiments</p>
        <h1 className="display">Five working experiments</h1>
        <p className="lead">Each one uses only records already in the file.</p>
      </header>
      <div className="tile-grid tile-grid-2">
        {EXPERIMENTS.map((experiment, index) => (
          <Link key={experiment.slug} href={`/simulations/${experiment.slug}/`} className={`tile ${["peach", "mint", "butter", "sage", "idle"][index]}`}>
            <p className="caption">Experiment {index + 1}</p>
            <h3>{experiment.title}</h3>
            <p className="caption">{experiment.summary}</p>
          </Link>
        ))}
      </div>
      <p className="caption" style={{ marginTop: 32 }}>
        Displays are an experiment, not a seventh historical category.{" "}
        <Link href="/simulations/resolution-playground/">Open the resolution playground</Link>.
      </p>
    </div>
  );
}
