"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { REPORT_URL, SECTIONS } from "@/lib/gar-content";

export default function Mast() {
  const pathname = usePathname() ?? "/";
  const onAtlas = pathname.replace(/\/$/, "").endsWith("/atlas");
  const onHome = pathname === "/" || pathname === "";
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    if (!onHome) return;
    const sync = () => {
      const id = window.location.hash.replace("#", "");
      setActive(/^area-[1-6]$/.test(id) ? "actions" : SECTIONS.some((s) => s.id === id) ? id : "costs");
    };
    queueMicrotask(sync);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [onHome]);

  return (
    <header className="gar-mast">
      <div className="wrap gar-mast__row">
        <Link href="/" className="gar-brand" aria-label="GAR 2025 Resilience Pays, home">
          <b>GAR 2025</b>
          <span>Resilience Pays</span>
        </Link>
        <nav className="gar-routes" aria-label="Views">
          <Link href="/" aria-current={!onAtlas && onHome ? "page" : undefined}>The Brief</Link>
          <Link href="/atlas/" aria-current={onAtlas ? "page" : undefined}>Risk atlas</Link>
          <a className="ext" href={REPORT_URL} target="_blank" rel="noopener noreferrer">
            Full report<span className="sr"> (opens undrr.org in a new tab)</span>
          </a>
        </nav>
      </div>
      {onHome && (
        <nav className="gar-index" aria-label="Sections">
          <div className="wrap">
            <ol>
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined}>
                    {s.label}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>
      )}
    </header>
  );
}
