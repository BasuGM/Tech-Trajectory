import { dataset } from "@/data/load";
import { adapters } from "@/data/adapters";
import { withBasePath } from "@/lib/paths";
import { sourceAttribution, sourceTitle } from "@/lib/sources";

export default function MethodologyPage() {
  return (
    <div className="wrap-read page-shell">
      <header className="page-hero">
        <p className="kicker">Methodology</p>
        <h1 className="display">Coverage, formulas and sources</h1>
        <p className="lead">Every figure on this site is computed from TechTrajectory.json version {dataset.version}. Cutoff {dataset.cutoff}.</p>
      </header>
      <div className="note-panel">
        2026 is partial. Coverage is per series. Missing years are unknown. No interpolation.
      </div>
      <section className="method-block">
        <h2 className="h-md">What the file contains</h2>
        <p className="lead">
          {dataset.coverage.series} series, {dataset.coverage.seriesPoints} points, {dataset.coverage.models} AI models,{" "}
          {dataset.coverage.displays} displays, {dataset.coverage.transferExamples} transfer examples and {dataset.coverage.sources} sources.
        </p>
        <ul>
          {dataset.notes
            .filter((note) => !note.startsWith("2026 is partial"))
            .map((note) => (
              <li key={note}>{note}</li>
            ))}
          {dataset.coverage.limitations.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </section>
      <section className="method-block">
        <h2 className="h-md">Formulas</h2>
        <ul>
          <li>Multiplier = end ÷ start, only when both endpoints are positive.</li>
          <li>Percentage change = (end ÷ start − 1) × 100.</li>
          <li>CAGR = ((end ÷ start) raised to 1 / elapsed years − 1) × 100.</li>
          <li>Percentage series prefer percentage-point change.</li>
          <li>A zero baseline supports absolute change only.</li>
          <li>Ideal transfer seconds = file MB ÷ rate MB/s.</li>
          <li>Affordable TB = budget ÷ positive price per TB.</li>
        </ul>
      </section>
      <section className="method-block">
        <h2 className="h-md">Series coverage</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Series</th>
                <th>Kind</th>
                <th>Coverage</th>
                <th>Unit</th>
                <th>Source</th>
              </tr>
            </thead>
            <tbody>
              {adapters.map((adapter) => (
                <tr key={adapter.id}>
                  <td>{adapter.title}</td>
                  <td>{adapter.kind}</td>
                  <td>
                    {adapter.series.start}–{adapter.series.end}
                  </td>
                  <td>{adapter.unit}</td>
                  <td>{adapter.sourceId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="method-block">
        <h2 className="h-md">Sources</h2>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Title</th>
                <th>Attribution</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(dataset.sources).map(([id, source]) => (
                <tr key={id}>
                  <td>{id}</td>
                  <td>
                    <a href={source.url} target="_blank" rel="noreferrer">
                      {sourceTitle(id)}
                    </a>
                  </td>
                  <td>{sourceAttribution(id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="caption">
          AI fields resolve through aiSources: training FLOP → {dataset.aiSources.trainingFlop}, parameters → {dataset.aiSources.parameters}, training examples → {dataset.aiSources.trainingExamples}.
        </p>
        <p>
          <a href={withBasePath("/data/TechTrajectory.json")} download>
            Download the original JSON
          </a>
        </p>
      </section>
    </div>
  );
}
