import Link from "next/link";
import { withBasePath } from "@/lib/paths";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-brand">
          <Link href="/" className="brand">
            <Logo />
            <span className="wordmark">TechTrajectory</span>
          </Link>
          <p>Observations, units and citations come from TechTrajectory.json.</p>
        </div>
        <div className="footer-col">
          <strong>Explore</strong>
          <Link href="/explore/">All series</Link>
          <Link href="/compare/">Compare</Link>
          <Link href="/simulations/">Experiments</Link>
        </div>
        <div className="footer-col">
          <strong>Sources</strong>
          <Link href="/methodology/">Methodology</Link>
          <a href={withBasePath("/data/TechTrajectory.json")} download>
            Download JSON
          </a>
        </div>
      </div>
    </footer>
  );
}
