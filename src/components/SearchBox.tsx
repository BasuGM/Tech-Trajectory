"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { searchAll } from "@/lib/search";

export function SearchBox({ compact = false }: { compact?: boolean }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const hits = useMemo(() => searchAll(query), [query]);

  return (
    <div className="search-wrap">
      <label className="sr-only" htmlFor={compact ? "search-compact" : "search-main"}>
        Search metrics, models and experiments
      </label>
      <input
        id={compact ? "search-compact" : "search-main"}
        className={`search-field${compact ? " search-field-block" : ""}`}
        placeholder="Search"
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
      />
      {open && query.trim() ? (
        <div className="search-pop" role="listbox">
          {hits.length === 0 ? (
            <p className="caption search-empty">No matches in the local dataset.</p>
          ) : (
            hits.map((hit) => (
              <Link key={`${hit.kind}-${hit.id}`} href={hit.href} className="search-hit">
                <strong>{hit.title}</strong>
                <span className="caption">{hit.subtitle}</span>
              </Link>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}
