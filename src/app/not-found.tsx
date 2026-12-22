import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap page-hero">
      <h1 className="display">That page is not in the dataset</h1>
      <p className="lead">Return to the catalogue of supported series.</p>
      <Link href="/explore/" className="btn-primary">
        Explore
      </Link>
    </div>
  );
}
