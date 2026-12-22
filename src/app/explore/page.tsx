import { ExploreCatalogue } from "@/components/ExploreCatalogue";
import { dataset } from "@/data/load";

export default function ExplorePage() {
  return (
    <div className="wrap page-shell">
      <header className="page-hero">
        <p className="kicker">Explore</p>
        <h1 className="display">All {dataset.coverage.series} series</h1>
        <p className="lead">Each card uses the observations in the file. Processor samples use a scatter preview.</p>
      </header>
      <ExploreCatalogue />
    </div>
  );
}
