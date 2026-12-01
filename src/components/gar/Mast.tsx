"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { REPORT_URL, SECTIONS } from "@/lib/gar-content";

export default function Mast() {
  const pathname = usePathname() ?? "/";
  const onAtlas = pathname.replace(/\/$/, "").endsWith("/atlas");
  const onHome = pathname === "/" || pathname === "";
  const [active, setActive] = useState<string>("");
  const mast = useRef<HTMLElement>(null);
  const index = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const header = mast.current;
    if (!header) return;
    const root = document.documentElement;
    const updateHeight = () => root.style.setProperty("--gar-mast-height", `${header.getBoundingClientRect().height}px`);
    updateHeight();
    const observer = new ResizeObserver(updateHeight);
    observer.observe(header);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--gar-mast-height");
    };
  }, []);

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

  useEffect(() => {
    const rail = index.current;
    const selected = rail?.querySelector<HTMLAnchorElement>('[aria-current="true"]');
    if (!rail || !selected) return;
    const bounds = rail.getBoundingClientRect();
    const item = selected.getBoundingClientRect();
    if (item.left < bounds.left) rail.scrollLeft += item.left - bounds.left;
    else if (item.right > bounds.right) rail.scrollLeft += item.right - bounds.right;
  }, [active, onHome]);

  return (
    <header className="gar-mast" ref={mast}>
      <div className="wrap gar-mast__row">
        <Link href="/" className="gar-brand" aria-label="GAR 2025 Resilience Pays, home">
          <b>GAR 2025</b>
          <span>Resilience Pays</span>
        </Link>
        <nav className="gar-routes" aria-label="Views">
          <Link href="/" aria-current={!onAtlas && onHome ? "page" : undefined}>The Brief</Link>
          <Link href="/atlas/" className="gar-route-atlas" aria-current={onAtlas ? "page" : undefined}>World Risk Atlas</Link>
          <a className="ext" href={REPORT_URL} target="_blank" rel="noopener noreferrer">
            Full report<span className="sr"> (opens undrr.org in a new tab)</span>
          </a>
        </nav>
      </div>
      {onHome && (
        <nav className="gar-index" aria-label="Sections">
          <div className="wrap">
            <ol ref={index}>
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
