"use client";

import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import data from "@/lib/atlas-data.json";
import {
  GEO_ALIAS,
  GROUPS,
  GROUP_NAMES,
  INVERTED,
  MAP_BORDER,
  MAP_INK,
  MAP_LAND,
  RAMP,
  domainOf,
  fmtDelta,
  fmtVal,
  intensity,
  rampAt,
  type AtlasCountry,
  type AtlasMetric,
  type AtlasMetricId,
} from "@/lib/atlas-config";

const METRICS = data.metrics as unknown as AtlasMetric[];
const COUNTRIES = data.countries as unknown as AtlasCountry[];
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const DOMAINS = Object.fromEntries(METRICS.map((metric) => [metric.id, domainOf(COUNTRIES, metric.id)])) as Record<AtlasMetricId, [number, number]>;
type Status = "loading" | "ready" | "error";
type SortKey = AtlasMetricId | "name" | "group";
type Position = [number, number];
type Polygon = Position[];
type GeoFeature = {
  type: "Feature";
  properties: { name: string };
  geometry: { type: "Polygon"; coordinates: Polygon[] } | { type: "MultiPolygon"; coordinates: Polygon[][] };
};
type MapCallout = { country: AtlasCountry; x: number; y: number; bx: number; by: number };

const CALLOUT_WIDTH = 146;
const CALLOUT_HEIGHT = 24;
const CALLOUT_GAP = 4;

function polygons(f: GeoFeature): Polygon[][] {
  return f.geometry.type === "Polygon" ? [f.geometry.coordinates] : f.geometry.coordinates;
}

function project([lon, lat]: Position): Position {
  return [((lon + 180) / 360) * 1000, ((90 - lat) / 180) * 500];
}

function placeCallouts(countries: readonly AtlasCountry[]): MapCallout[] {
  const placed: MapCallout[] = [];
  countries.forEach((country, i) => {
    const [x, y] = project(country.coords);
    const bx = Math.min(840, Math.max(14, x - 68));
    const preferred = Math.min(464, Math.max(12, y - 39 - (i % 2) * 9));
    const candidates = [
      preferred, 12, 464, y - CALLOUT_HEIGHT - CALLOUT_GAP, y + CALLOUT_GAP,
      ...placed.flatMap((p) => [p.by - CALLOUT_HEIGHT - CALLOUT_GAP, p.by + CALLOUT_HEIGHT + CALLOUT_GAP]),
    ].sort((a, b) => Math.abs(a - preferred) - Math.abs(b - preferred));
    const by = candidates.find((candidate) =>
      candidate >= 12 && candidate <= 464 &&
      (candidate + CALLOUT_HEIGHT + CALLOUT_GAP <= y || candidate >= y + CALLOUT_GAP) &&
      placed.every((p) =>
        bx + CALLOUT_WIDTH + CALLOUT_GAP <= p.bx || p.bx + CALLOUT_WIDTH + CALLOUT_GAP <= bx ||
        candidate + CALLOUT_HEIGHT + CALLOUT_GAP <= p.by || p.by + CALLOUT_HEIGHT + CALLOUT_GAP <= candidate));
    if (by === undefined) throw new Error(`Could not place map label for ${country.name}`);
    placed.push({ country, x, y, bx, by });
  });
  return placed;
}

function pathFor(rings: Polygon[]): string {
  return rings.map((ring) => ring.map((point, i) => {
    const [x, y] = project(point);
    return `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ") + "Z").join(" ");
}

function countryForFeature(name: string): AtlasCountry | undefined {
  return COUNTRIES.find((c) => (GEO_ALIAS[c.name] ?? c.name) === name);
}

export default function Atlas() {
  const [metricId, setMetricId] = useState<AtlasMetricId>("directLosses");
  const [group, setGroup] = useState("all");
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const [features, setFeatures] = useState<GeoFeature[]>([]);
  const [selectedName, setSelectedName] = useState("United States of America");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);

  const metric = METRICS.find((m) => m.id === metricId) ?? METRICS[0];
  const list = useMemo(() => group === "all" ? COUNTRIES : COUNTRIES.filter((c) => c.group === group), [group]);
  const selected = COUNTRIES.find((c) => c.name === selectedName) ?? list[0] ?? COUNTRIES[0];
  const domain = useMemo(() => domainOf(COUNTRIES, metricId), [metricId]);
  const inverted = INVERTED.has(metricId);

  const counts = useMemo(() => {
    const out: Record<string, number> = { all: COUNTRIES.length };
    for (const c of COUNTRIES) out[c.group] = (out[c.group] ?? 0) + 1;
    return out;
  }, []);

  const stats = useMemo(() => ({
    mapped: list.length,
    vulnerable: list.filter((c) => ["LDC", "LLDC", "SIDS"].includes(c.group)).length,
    lowMhews: list.filter((c) => c.mhews < 50).length,
    flood: list.filter((c) => c.floodFuture > 30).length,
  }), [list]);

  const ranked = useMemo(() => [...list]
    .sort((a, b) => inverted ? a[metricId] - b[metricId] : b[metricId] - a[metricId])
    .slice(0, 5), [list, metricId, inverted]);
  const callouts = useMemo(() => placeCallouts(ranked), [ranked]);

  const rows = useMemo(() => {
    const searched = query.trim()
      ? list.filter((c) => `${c.name} ${c.region} ${c.group}`.toLowerCase().includes(query.toLowerCase()))
      : list;
    const key: SortKey = sort?.key ?? metricId;
    const dir = sort?.dir ?? (inverted ? 1 : -1);
    return [...searched].sort((a, b) => {
      const x = a[key]; const y = b[key];
      return (typeof x === "string" ? x.localeCompare(y as string) : (x as number) - (y as number)) * dir;
    });
  }, [list, query, sort, metricId, inverted]);

  useEffect(() => {
    let live = true;
    queueMicrotask(() => { if (live) setStatus("loading"); });
    fetch(`${BASE}/geo/world.json`)
      .then((res) => { if (!res.ok) throw new Error(`Map data returned ${res.status}`); return res.json(); })
      .then((geo: { features: GeoFeature[] }) => { if (live) { setFeatures(geo.features); setStatus("ready"); } })
      .catch((err) => { console.error("Risk atlas geometry failed to load", err); if (live) setStatus("error"); });
    return () => { live = false; };
  }, [attempt]);

  const sortBy = (key: SortKey) => setSort((s) =>
    s?.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === "name" || key === "group" ? 1 : -1 });
  const ariaSort = (key: SortKey) => {
    const k = sort?.key ?? metricId;
    if (k !== key) return undefined;
    return (sort?.dir ?? (inverted ? 1 : -1)) === 1 ? "ascending" as const : "descending" as const;
  };
  const heatStyle = (country: AtlasCountry, key: AtlasMetricId) =>
    ({ "--heat": `${4 + Math.round(intensity(country[key], key, DOMAINS[key]) * 24)}%` } as CSSProperties);
  const selectedColor = rampAt(intensity(selected[metricId], metricId, domain));
  const gradient = `linear-gradient(to right, ${(inverted ? [...RAMP].reverse() : RAMP).join(", ")})`;

  return (
    <div className="gar-atlas">
      <div className="wrap">
        <div className="gar-atlas__intro">
          <div>
            <h1>Where losses and protection gaps concentrate</h1>
          </div>
          <p className="gar-atlas__lede">Sixty-two countries, one comparable view. Choose a measure, narrow the country group, then select a country to inspect its complete profile.</p>
        </div>

        <div className="gar-controls">
          <div className="gar-controls__sets">
            <fieldset><legend>Measure</legend><div className="gar-seg">
              {METRICS.map((m) => <label key={m.id}><input type="radio" name="metric" value={m.id} checked={metricId === m.id} onChange={() => { setMetricId(m.id); setSort(null); }} /><span>{m.shortLabel}</span></label>)}
            </div></fieldset>
            <fieldset><legend>Country group</legend><div className="gar-seg">
              {GROUPS.map((g) => <label key={g.id}><input type="radio" name="group" value={g.id} checked={group === g.id} onChange={() => {
                setGroup(g.id);
                if (g.id !== "all" && selected.group !== g.id) setSelectedName(COUNTRIES.find((c) => c.group === g.id)?.name ?? selectedName);
              }} /><span>{g.label}<small>{counts[g.id] ?? 0}</small></span></label>)}
            </div></fieldset>
          </div>
          <label className="gar-search"><span>Find a country</span><input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search 62 countries" /></label>
        </div>

        <ul className="gar-stats" aria-label={`Summary for ${group === "all" ? "all countries" : GROUP_NAMES[group]}`}>
          <li><span className="label">Countries shown</span><span className="v num">{stats.mapped}</span></li>
          <li><span className="label">LDC, LLDC or SIDS</span><span className="v num">{stats.vulnerable}</span></li>
          <li><span className="label">Early warning below 50%</span><span className="v num">{stats.lowMhews}</span></li>
          <li><span className="label">Flood risk up over 30%</span><span className="v num">{stats.flood}</span></li>
        </ul>

        <div className="gar-atlas__main">
          <section className="gar-map" aria-labelledby="map-title">
            <header className="gar-map__head"><h2 id="map-title">{metric.shortLabel}</h2><span>{list.length} of 62 mapped</span></header>
            <div className="gar-map__stage">
              {status === "loading" && <div className="gar-map__state" role="status"><span className="gar-spin" aria-hidden="true" /><p>Loading world geometry.</p></div>}
              {status === "error" && <div className="gar-map__state" role="alert"><strong>The map did not load</strong><p>The complete country table remains available below.</p><button type="button" className="gar-btn" onClick={() => setAttempt((a) => a + 1)}>Try again</button></div>}
              {status === "ready" && <svg className="gar-map__svg" viewBox="0 0 1000 500" role="img" aria-label={`Flat world map of ${metric.shortLabel}. Select countries from the ranked list or table for details.`}>
                <defs><filter id="gar-map-halo" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="0" stdDeviation="3" floodColor={MAP_INK} floodOpacity="0.7" /></filter></defs>
                <rect width="1000" height="500" fill="transparent" />
                {features.map((f, index) => {
                  const country = countryForFeature(f.properties.name);
                  const active = country && list.some((c) => c.name === country.name);
                  const isSelected = active && country.name === selected.name;
                  return <path key={f.properties.name || `feature-${index}`} d={polygons(f).map(pathFor).join(" ")} fill={active ? rampAt(intensity(country[metricId], metricId, domain)) : MAP_LAND} stroke={isSelected ? MAP_INK : MAP_BORDER} strokeWidth={isSelected ? 2.5 : 0.55} className={`${active ? "is-mapped" : ""}${isSelected ? " is-selected-country" : ""}`} onClick={active ? () => setSelectedName(country.name) : undefined}><title>{country ? `${country.name}: ${fmtVal(country[metricId], metric.unit)}` : f.properties.name}</title></path>;
                })}
                <g className="gar-map__overlay" aria-hidden="true">
                  {list.map((c) => {
                    const [x, y] = project(c.coords);
                    const h = 5 + intensity(c[metricId], metricId, domain) * 34;
                    return <g key={c.name} className="is-marker" onClick={() => setSelectedName(c.name)}>
                      <line x1={x} y1={y + 1} x2={x} y2={y - h} stroke={c.name === selected.name ? MAP_INK : MAP_BORDER} strokeWidth={c.name === selected.name ? 2 : 1} />
                      <rect x={x - 1.6} y={y - h} width={3.2} height={h} fill={c.name === selected.name ? MAP_INK : rampAt(intensity(c[metricId], metricId, domain))} stroke={MAP_INK} strokeWidth={0.45} />
                    </g>;
                  })}
                  {callouts.map(({ country: c, x, y, bx, by }) =>
                    <line key={`${c.name}-leader`} className="gar-map__callout" x1={x} y1={y} x2={Math.min(bx + CALLOUT_WIDTH - 4, Math.max(bx + 4, x))} y2={by > y ? by : by + CALLOUT_HEIGHT} stroke={MAP_INK} strokeWidth={0.75} />)}
                  {callouts.map(({ country: c, bx, by }, i) => {
                    const label = c.name === "United States of America" ? "US" :
                      c.name === "Democratic Republic of the Congo" ? "DR Congo" :
                      c.name === "Papua New Guinea" ? "Papua N.G." : c.name;
                    return <g key={`${c.name}-label`} className={`gar-map__callout is-rank-${i + 1}${c.name === selected.name ? " is-active" : ""}`}>
                      <rect x={bx} y={by} width={CALLOUT_WIDTH} height={CALLOUT_HEIGHT} fill={c.name === selected.name ? MAP_INK : "var(--gar-sheet)"} stroke={MAP_INK} strokeWidth={0.75} />
                      <text x={bx + 7} y={by + 16}>{label} · {fmtVal(c[metricId], metric.unit)}</text>
                    </g>;
                  })}
                </g>
              </svg>}
              {status === "ready" && <div className="gar-map__mobilevalues" aria-label={`Leading countries by ${metric.shortLabel}`}>
                {ranked.slice(0, 3).map((c) => <span key={c.name}><b>{c.name === "United States of America" ? "US" : c.name}</b><strong className="num">{fmtVal(c[metricId], metric.unit)}</strong></span>)}
              </div>}
            </div>
            <div className="gar-legend"><div><b>{metric.shortLabel}</b><span>{inverted ? "Lower coverage is stronger" : "Higher value is stronger"}</span></div><div className="gar-legend__bar" style={{ background: gradient }} /><div className="gar-legend__ends num"><span>{inverted ? fmtVal(domain[1], metric.unit) : fmtVal(domain[0], metric.unit)}</span><span>{inverted ? fmtVal(domain[0], metric.unit) : fmtVal(domain[1], metric.unit)}</span></div><p>{metric.description} Source: {metric.source}.</p></div>
          </section>

          <aside className="gar-country" aria-labelledby="country-h" style={{ borderTopColor: selectedColor }}>
            <h2 id="country-h">{selected.name}</h2><p className="gar-country__meta">{selected.region} · {GROUP_NAMES[selected.group]}</p>
            <div className="gar-country__value"><strong className="num">{fmtVal(selected[metricId], metric.unit)}</strong><span>{metric.shortLabel}</span></div>
            <dl>{METRICS.map((m) => <div key={m.id} className={m.id === metricId ? "is-current" : ""}><dt>{m.shortLabel}</dt><dd className="num">{m.id === "floodFuture" ? fmtDelta(selected[m.id]) : fmtVal(selected[m.id], m.unit)}</dd></div>)}</dl>
            <p className="gar-country__hint">Select another country on the map, in the ranking, or in the data table.</p>
          </aside>
        </div>

        <div className="gar-rank"><h2 className="sub">{inverted ? "Five least protected" : `Five highest: ${metric.shortLabel}`}</h2>{ranked.length === 0 ? <p className="gar-empty">No countries in this group.</p> : <ol>{ranked.map((c) => <li key={c.name}><button type="button" onClick={() => setSelectedName(c.name)} aria-label={`Select ${c.name}`} aria-current={selected.name === c.name ? "true" : undefined}><span>{c.name === "United States of America" ? "United States" : c.name}<small>{GROUP_NAMES[c.group]}</small></span><b className="num">{fmtVal(c[metricId], metric.unit)}</b></button></li>)}</ol>}</div>

        <section className="gar-datasec" aria-labelledby="tbl-h"><div className="gar-datasec__head"><h2 id="tbl-h">Country data</h2><span>{rows.length} {rows.length === 1 ? "country" : "countries"}</span></div>
          {rows.length === 0 ? <p className="gar-empty">No countries match “{query}”. Clear the search to restore the register.</p> : <div className="gar-tablewrap" tabIndex={0} role="region" aria-label="Country data table, scrollable"><table><caption className="sr">Sortable country-level resilience indicators</caption><thead><tr>{([["name", "Country"], ["group", "Group"], ["directLosses", "Direct losses ($B/yr)"], ["pctGDP", "% of GDP"], ["mortality", "Mortality /100k"], ["affected", "Affected /100k"], ["mhews", "MHEWS %"], ["floodFuture", "Flood Δ 2050"]] as [SortKey, string][]).map(([k, label]) => <th key={k} scope="col" aria-sort={ariaSort(k)} className={k === "name" || k === "group" ? undefined : "r"}><button type="button" className="gar-sortbtn" onClick={() => sortBy(k)}>{label}{ariaSort(k) ? ariaSort(k) === "ascending" ? " ↑" : " ↓" : ""}</button></th>)}</tr></thead><tbody>{rows.map((c) => <tr key={c.name} className={selected.name === c.name ? "is-selected" : undefined}><th scope="row"><button type="button" className="gar-countrylink" onClick={() => setSelectedName(c.name)}>{c.name}</button></th><td>{c.group}</td><td className="num r" data-heat style={heatStyle(c, "directLosses")}>{fmtVal(c.directLosses, "$B / yr")}</td><td className="num r" data-heat style={heatStyle(c, "pctGDP")}>{fmtVal(c.pctGDP, "%")}</td><td className="num r" data-heat style={heatStyle(c, "mortality")}>{c.mortality.toFixed(2)}</td><td className="num r" data-heat style={heatStyle(c, "affected")}>{c.affected.toLocaleString("en-US")}</td><td className="num r" data-heat style={heatStyle(c, "mhews")}>{c.mhews}%</td><td className="num r" data-heat style={heatStyle(c, "floodFuture")}>{fmtDelta(c.floodFuture)}</td></tr>)}</tbody></table></div>}
        </section>
        <p className="gar-method"><strong>Method.</strong> Values come from the GAR 2025 chapters named under each measure: Chapter 1 (targets A, B and G), Chapter 4 (losses) and Chapter 5 (future flood risk). Direct losses and affected people use the same square-root warning scale as the former atlas; groups are LDC, LLDC, SIDS, G20 and other.</p>
      </div>
    </div>
  );
}
