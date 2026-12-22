"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Logo } from "./Logo";
import { SearchBox } from "./SearchBox";

const LINKS = [
  { href: "/explore/", label: "Explore" },
  { href: "/compare/", label: "Compare" },
  { href: "/simulations/", label: "Experiments" },
  { href: "/methodology/", label: "Methodology" },
];

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand">
          <Logo />
          <span className="wordmark">TechTrajectory</span>
        </Link>
        <nav className="nav-links" aria-label="Primary">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href || pathname.startsWith(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="header-tools">
          <SearchBox />
          <button className="icon-btn" type="button" onClick={() => setSearchOpen((value) => !value)} aria-expanded={searchOpen}>
            Search
          </button>
          <button className="menu-btn" type="button" onClick={() => setMenuOpen((value) => !value)} aria-expanded={menuOpen}>
            Menu
          </button>
        </div>
      </div>
      <div className={`mobile-panel ${menuOpen || searchOpen ? "open" : ""}`}>
        {searchOpen ? <SearchBox compact /> : null}
        {menuOpen
          ? LINKS.map((link) => (
              <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)}>
                {link.label}
              </Link>
            ))
          : null}
      </div>
    </header>
  );
}
