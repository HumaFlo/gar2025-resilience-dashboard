"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import data from "@/lib/atlas-data.json";
import {
  GROUPS,
  GROUP_NAMES,
  INVERTED,
  colorFor,
  domainOf,
  fmtDelta,
  fmtVal,
  gradientFor,
  intensity,
  isInAtlasGroup,
  type AtlasCountry,
  type AtlasGroupId,
  type AtlasMetric,
  type AtlasMetricId,
} from "@/lib/atlas-config";
import AtlasGlobe, { type GlobeGeometry } from "./AtlasGlobe";

const METRIC_IDS: readonly AtlasMetricId[] = ["directLosses", "pctGDP", "mortality", "affected", "mhews", "floodFuture"];
const METRICS: AtlasMetric[] = data.metrics.map((metric) => {
  const id = METRIC_IDS.find((candidate) => candidate === metric.id);
  if (!id) throw new Error(`Unknown atlas metric: ${metric.id}`);
  const colorStops: [number, string][] = metric.colorStops.map(([value, color]) => {
    if (typeof value !== "number" || !Number.isFinite(value) || typeof color !== "string" || !/^#[\da-f]{6}$/i.test(color)) {
      throw new Error(`Invalid color scale for ${metric.id}`);
    }
    return [value, color];
  });
  if (colorStops.length < 2 || colorStops.some(([value], index) => index > 0 && value <= colorStops[index - 1][0])) {
    throw new Error(`Invalid color scale for ${metric.id}`);
  }
  return { ...metric, id, colorStops };
});
const COUNTRIES: AtlasCountry[] = data.countries.map((country) => {
  const group = GROUPS.find((candidate) => candidate.id === country.group)?.id;
  if (!group || group === "all" || country.coords.length !== 2) throw new Error(`Invalid atlas country: ${country.name}`);
  return { ...country, group, coords: [country.coords[0], country.coords[1]] };
});
const DOMAINS = Object.fromEntries(METRICS.map((metric) => [metric.id, domainOf(COUNTRIES, metric.id)])) as Record<AtlasMetricId, [number, number]>;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const METRIC_LABELS: Record<AtlasMetricId, string> = {
  directLosses: "Direct losses",
  pctGDP: "% of GDP",
  mortality: "Mortality / 100k",
  affected: "Affected / 100k",
  mhews: "MHEWS coverage",
  floodFuture: "Flood Δ 2050",
};

type Group = AtlasGroupId;
type Status = "idle" | "loading" | "ready" | "error";
type SortKey = AtlasMetricId | "name" | "group";
type Sort = { key: SortKey; dir: 1 | -1 };

const GROUP_COUNTS = Object.fromEntries(
  GROUPS.map(({ id }) => [id, COUNTRIES.filter((country) => isInAtlasGroup(country, id)).length]),
) as Record<Group, number>;

function isGlobeGeometry(value: unknown): value is GlobeGeometry {
  return Array.isArray(value) && value.length > 0 && value.every((feature) =>
    Array.isArray(feature) && feature.length === 2 && typeof feature[0] === "string" &&
    Array.isArray(feature[1]) && feature[1].every((ring: unknown) =>
      Array.isArray(ring) && ring.length >= 6 && ring.length % 2 === 0 &&
      ring.every((coordinate: unknown) => typeof coordinate === "number" && Number.isFinite(coordinate)),
    ),
  );
}

function CountryTable({ rows, selectedName, sort, onSort, onSelect }: {
  rows: readonly AtlasCountry[];
  selectedName?: string;
  sort?: Sort;
  onSort?: (key: SortKey) => void;
  onSelect?: (country: AtlasCountry) => void;
}) {
  const ariaSort = (key: SortKey) => {
    if (sort?.key !== key) return undefined;
    return sort.dir === 1 ? "ascending" as const : "descending" as const;
  };
  const heatStyle = (country: AtlasCountry, key: AtlasMetricId) =>
    ({ "--heat": `${4 + Math.round(intensity(country[key], key, DOMAINS[key]) * 24)}%` } as CSSProperties);
  const columns: [SortKey, string][] = [
    ["name", "Country"], ["group", "Group"], ["directLosses", "Direct losses ($B/yr)"],
    ["pctGDP", "% of GDP"], ["mortality", "Mortality /100k"], ["affected", "Affected /100k"],
    ["mhews", "MHEWS %"], ["floodFuture", "Flood Δ 2050"],
  ];

  return (
    <div className="gar-tablewrap" tabIndex={0} role="region" aria-label="Country data table, scrollable">
      <table>
        <caption className="sr">Country-level resilience indicators</caption>
        <thead><tr>{columns.map(([key, label]) => (
          <th key={key} scope="col" aria-sort={ariaSort(key)} className={key === "name" || key === "group" ? undefined : "r"}>
            {onSort ? <button type="button" className="gar-sortbtn" onClick={() => onSort(key)}>{label}{ariaSort(key) ? ariaSort(key) === "ascending" ? " ↑" : " ↓" : ""}</button> : label}
          </th>
        ))}</tr></thead>
        <tbody>{rows.map((item) => (
          <tr key={item.name} className={selectedName === item.name ? "is-selected" : undefined}>
            <th scope="row">{onSelect ? <button type="button" className="gar-countrylink" onClick={() => onSelect(item)}>{item.name}</button> : item.name}</th>
            <td>{item.group}</td>
            <td className="num r" data-heat style={heatStyle(item, "directLosses")}>{fmtVal(item.directLosses, "$B / yr")}</td>
            <td className="num r" data-heat style={heatStyle(item, "pctGDP")}>{fmtVal(item.pctGDP, "%")}</td>
            <td className="num r" data-heat style={heatStyle(item, "mortality")}>{item.mortality.toFixed(2)}</td>
            <td className="num r" data-heat style={heatStyle(item, "affected")}>{item.affected.toLocaleString("en-US")}</td>
            <td className="num r" data-heat style={heatStyle(item, "mhews")}>{item.mhews}%</td>
            <td className="num r" data-heat style={heatStyle(item, "floodFuture")}>{fmtDelta(item.floodFuture)}</td>
          </tr>
        ))}</tbody>
      </table>
    </div>
  );
}

export default function Atlas() {
  const [metricId, setMetricId] = useState<AtlasMetricId>("directLosses");
  const [group, setGroup] = useState<Group>("all");
  const [expandedGroup, setExpandedGroup] = useState<Group | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [attempt, setAttempt] = useState(0);
  const [geometry, setGeometry] = useState<GlobeGeometry>([]);
  const [rotating, setRotating] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [target, setTarget] = useState<{ country: AtlasCountry } | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const metric = METRICS.find((item) => item.id === metricId)!;
  const list = useMemo(() => COUNTRIES.filter((country) => isInAtlasGroup(country, group)), [group]);
  const inverted = INVERTED.has(metricId);
  const ranked = useMemo(() => [...list]
    .sort((a, b) => inverted ? a[metricId] - b[metricId] : b[metricId] - a[metricId])
    .slice(0, 5), [list, metricId, inverted]);
  const stats = useMemo(() => ({
    mapped: list.length,
    vulnerable: list.filter((country) => ["LDC", "LLDC", "SIDS"].includes(country.group)).length,
    lowMhews: list.filter((country) => country.mhews < 50).length,
    flood: list.filter((country) => country.floodFuture > 30).length,
  }), [list]);
  const rows = useMemo(() => {
    const search = query.trim().toLowerCase();
    const searched = search
      ? list.filter((country) => `${country.name} ${country.region} ${country.group}`.toLowerCase().includes(search))
      : list;
    const key: SortKey = sort?.key ?? metricId;
    const direction = sort?.dir ?? (inverted ? 1 : -1);
    return [...searched].sort((a, b) => {
      const x = a[key];
      const y = b[key];
      if (typeof x === "string" && typeof y === "string") return x.localeCompare(y) * direction;
      if (typeof x === "number" && typeof y === "number") return (x - y) * direction;
      throw new Error(`Cannot sort atlas data by ${key}`);
    });
  }, [list, query, sort, metricId, inverted]);
  const countryNames = useMemo(() => [...rows].sort((a, b) => a.name.localeCompare(b.name)), [rows]);

  useEffect(() => {
    const controller = new AbortController();
    queueMicrotask(() => { if (!controller.signal.aborted) setStatus("loading"); });
    fetch(`${BASE}/geo/atlas-globe.json`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Globe data returned ${response.status}`);
        return response.json() as Promise<unknown>;
      })
      .then((value) => {
        if (!isGlobeGeometry(value)) throw new Error("Globe data has an invalid format");
        if (!controller.signal.aborted) { setGeometry(value); setStatus("ready"); }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("World Risk Atlas geometry failed to load", error);
        setStatus("error");
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setRotating(!media.matches);
    queueMicrotask(sync);
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (profileOpen && !dialog.open) dialog.showModal();
    else if (!profileOpen && dialog.open) dialog.close();
  }, [profileOpen]);

  const selectCountry = useCallback((country: AtlasCountry) => {
    setTarget({ country });
    setProfileOpen(true);
  }, []);
  const selectGroup = (next: Group) => {
    setGroup(next);
    if (expandedGroup !== null) {
      setExpandedGroup(next);
      if (next !== group) setQuery("");
    }
  };
  const toggleGroup = (next: Group) => {
    if (expandedGroup === next) {
      setExpandedGroup(null);
      return;
    }
    setGroup(next);
    setExpandedGroup(next);
    setQuery("");
    setSort(null);
  };
  const sortBy = (key: SortKey) => setSort((current) => {
    const currentKey = current?.key ?? metricId;
    const currentDirection = current?.dir ?? (inverted ? 1 : -1);
    return currentKey === key
      ? { key, dir: currentDirection === 1 ? -1 : 1 }
      : { key, dir: key === "name" || key === "group" ? 1 : -1 };
  });
  const firstStop = metric.colorStops[0][0];
  const lastStop = metric.colorStops[metric.colorStops.length - 1][0];
  const rankedMaximum = Math.max(...ranked.map((country) => country[metricId]), 0.001);
  const country = target?.country;

  return (
    <div className="gar-atlas">
      <div className="wrap">
        <header className="gar-atlas__intro">
          <div className="gar-atlas__chapter"><b>08</b><span>World Risk Atlas</span></div>
          <h1>Explore risk and resilience across 62 countries</h1>
          <p>Country color shows the selected indicator; spike height shows its magnitude. Hover a country or spike for a preview, or select it to open the full profile. Drag the globe to rotate it; the ranking lists the same data.</p>
        </header>

        <section className="gar-atlas__frame" aria-label="World Risk Atlas">
          <div className="gar-atlas__toolbar">
            <div className="gar-atlas__filter">
              <span className="gar-atlas__tool-label">Metric</span>
              <div className="gar-atlas__chips" role="group" aria-label="Atlas metric">
                {METRICS.map((item) => <button key={item.id} type="button" className="gar-atlas__chip" aria-pressed={metricId === item.id} onClick={() => { setMetricId(item.id); setSort(null); }}><span aria-hidden="true" />{METRIC_LABELS[item.id]}</button>)}
              </div>
            </div>
            <div className="gar-atlas__filter">
              <span className="gar-atlas__tool-label">Group</span>
              <div className="gar-atlas__chips" role="group" aria-label="Country group filter">
                {GROUPS.map((item) => <button key={item.id} type="button" className="gar-atlas__chip" aria-pressed={group === item.id} onClick={() => selectGroup(item.id)}><span aria-hidden="true" />{item.label}</button>)}
              </div>
            </div>
            <div className="gar-atlas__view-controls">
              <button type="button" className="gar-atlas__view-button" aria-pressed={rotating} onClick={() => setRotating((value) => !value)}>{rotating ? "Rotating" : "Rotate"}</button>
              <button type="button" className="gar-atlas__view-button gar-atlas__reset" onClick={() => setResetToken((value) => value + 1)} aria-label="Reset globe view" title="Reset globe view">↺</button>
            </div>
          </div>

          <div className="gar-atlas__grid">
            <div className="gar-atlas__stage">
              {status === "loading" && <div className="gar-map__state" role="status"><span className="gar-spin" aria-hidden="true" /><p>Loading the world globe.</p></div>}
              {status === "error" && <div className="gar-map__state" role="alert"><strong>The globe did not load</strong><p>Country groups and the data table remain available below.</p><button type="button" className="gar-btn" onClick={() => setAttempt((value) => value + 1)}>Try again</button></div>}
              {status === "ready" && <AtlasGlobe geometry={geometry} countries={COUNTRIES} list={list} metric={metric} metrics={METRICS} rotating={rotating} paused={profileOpen} target={target} resetToken={resetToken} onSelect={selectCountry} />}
              <noscript><p className="gar-atlas__no-script">The interactive globe needs JavaScript. The country data table below remains available.</p></noscript>
            </div>

            <aside className="gar-atlas__side" aria-label="Legend, ranking and summary">
              <section className="gar-atlas__side-card" aria-labelledby="gar-legend-title">
                <h2 className="gar-atlas__side-title" id="gar-legend-title">{metric.shortLabel} · {metric.unit}</h2>
                <div className="gar-atlas__gradient" style={{ background: gradientFor(metric) }} aria-hidden="true" />
                <div className="gar-atlas__ticks num" aria-label="Color scale">
                  {[0, 0.25, 0.5, 0.75, 1].map((fraction) => <span key={fraction}>{fmtVal(firstStop + (lastStop - firstStop) * fraction, metric.unit)}</span>)}
                </div>
                <p className="gar-atlas__description">{metric.description}</p>
                <p className="gar-atlas__source">{metric.source}</p>
              </section>
              <section className="gar-atlas__side-card" aria-labelledby="gar-ranking-title">
                <h2 className="gar-atlas__side-title" id="gar-ranking-title">{inverted ? "Least protected · 5" : "Highest · 5"}</h2>
                <ol className="gar-atlas__ranking">
                  {ranked.map((item, index) => <li key={item.name}>
                    <button type="button" onClick={() => selectCountry(item)} aria-label={`Open ${item.name} profile, ${fmtVal(item[metricId], metric.unit)}`}>
                      <span className="gar-atlas__rank-line"><span className="gar-atlas__rank-number">{index + 1}</span><span className="gar-atlas__rank-name">{item.name}</span><span className="gar-atlas__rank-group">{item.group}</span><b className="num">{fmtVal(item[metricId], metric.unit)}</b></span>
                      <span className="gar-atlas__rank-track" aria-hidden="true"><span style={{ width: `${Math.max(0, item[metricId] / rankedMaximum * 100)}%`, background: colorFor(item[metricId], metric) }} /></span>
                    </button>
                  </li>)}
                </ol>
              </section>
              <section className="gar-atlas__side-card" aria-label="Country summary">
                <dl className="gar-atlas__stats">
                  <div><dt>Countries mapped</dt><dd className="num">{stats.mapped}</dd></div>
                  <div><dt>Vulnerable groups</dt><dd className="num">{stats.vulnerable}</dd></div>
                  <div><dt>MHEWS below 50%</dt><dd className="num">{stats.lowMhews}</dd></div>
                  <div><dt>Flood risk over +30% by 2050</dt><dd className="num">{stats.flood}</dd></div>
                </dl>
              </section>
            </aside>
          </div>
          <p className="gar-atlas__method"><strong>Methodology:</strong> country fills use the indicated metric scale; spike heights are scaled within the selected group and foreshortened by the globe projection. Grey countries carry no country-level data (subregional averages are not imputed here). <strong>Sources:</strong> GAR 2025 Ch.1 (Sendai progress, vulnerable countries), Ch.4 (subregional direct losses 2000–2023, % of GDP), Ch.5 (future flood risk, RCP8.5), Ch.6 (sovereign credit impacts).</p>
        </section>

        <section className="gar-datasec" id="country-data" aria-labelledby="gar-table-title">
          <div className="gar-datasec__head">
            <div><h2 id="gar-table-title">Countries by group</h2><p className="gar-country-groups__hint">Select a group to explore its countries.</p></div>
          </div>
          <ul className="gar-country-groups">
            {GROUPS.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  className="gar-country-group"
                  aria-label={`${GROUP_NAMES[item.id]}: ${GROUP_COUNTS[item.id]} ${GROUP_COUNTS[item.id] === 1 ? "country" : "countries"}`}
                  aria-expanded={expandedGroup === item.id}
                  aria-controls="gar-country-browser"
                  onClick={() => toggleGroup(item.id)}
                >
                  <span className="gar-country-group__label">{item.id === "all" ? "All countries" : item.label}</span>
                  <strong className="gar-country-group__count num">{GROUP_COUNTS[item.id]}</strong>
                  <span className="gar-country-group__description">{item.id === "all" ? "Full atlas dataset" : GROUP_NAMES[item.id]}</span>
                  <span className="gar-country-group__toggle" aria-hidden="true">{expandedGroup === item.id ? "−" : "+"}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="gar-country-groups__note gar-country-groups__classification">Groups follow the atlas&apos;s assigned classification. <a href="https://www.oecd.org/en/about/members-partners.html">OECD membership</a> can overlap other groups.</p>

          <div className="gar-country-browser" id="gar-country-browser" hidden={expandedGroup === null}>
            <div className="gar-datasec__head gar-country-browser__head">
              <div>
                <h3>{expandedGroup && GROUP_NAMES[expandedGroup]}</h3>
                <p aria-live="polite">{rows.length} {rows.length === 1 ? "country" : "countries"}{query.trim() ? " found" : ""}</p>
              </div>
              <label className="gar-search"><span>Find a country</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search countries or regions" /></label>
            </div>
            {rows.length === 0 ? (
              <div className="gar-empty"><p>No countries match “{query}”.</p><button type="button" className="gar-link" onClick={() => setQuery("")}>Clear search</button></div>
            ) : (
              <>
                <ul className="gar-country-list">
                  {countryNames.map((item) => (
                    <li key={item.name}>
                      <button type="button" onClick={() => selectCountry(item)} aria-label={`Open ${item.name} profile`}>
                        <span><strong>{item.name}</strong><small>{item.region}</small></span>
                        <span aria-hidden="true">→</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <details className="gar-country-table">
                  <summary>Compare all indicators in a table</summary>
                  <CountryTable rows={rows} selectedName={country?.name} sort={sort ?? { key: metricId, dir: inverted ? 1 : -1 }} onSort={sortBy} onSelect={selectCountry} />
                </details>
              </>
            )}
          </div>
          <noscript>
            <style>{".gar-country-groups, .gar-country-groups__hint, .gar-country-groups__classification { display: none; }"}</style>
            <p className="gar-country-groups__note">Group cards need JavaScript. The complete country table is available here.</p>
            <details className="gar-country-table">
              <summary>View all country data</summary>
              <CountryTable rows={COUNTRIES} />
            </details>
          </noscript>
        </section>
      </div>

      <dialog ref={dialogRef} className="gar-profile" aria-labelledby="gar-profile-name" onClose={() => setProfileOpen(false)} onClick={(event) => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) setProfileOpen(false);
      }}>
        {country && <>
          <header className="gar-profile__head">
            <button type="button" className="gar-profile__close" onClick={() => setProfileOpen(false)} aria-label="Close country profile">×</button>
            <p className="gar-profile__tag">Country profile · {country.region}</p>
            <h2 id="gar-profile-name">{country.name}</h2>
            <p className="gar-profile__sub">{country.group} · {GROUP_NAMES[country.group]}{country.group !== "OECD" && isInAtlasGroup(country, "OECD") ? " · OECD member" : ""}</p>
          </header>
          <div className="gar-profile__body">
            <h3>The six indicators</h3>
            <dl>{METRICS.map((item) => {
              const [min, max] = DOMAINS[item.id];
              const width = Math.max(2, (country[item.id] - min) / (max - min || 1) * 100);
              return <div key={item.id} className="gar-profile__metric"><dt>{item.shortLabel}</dt><dd className="num">{item.id === "floodFuture" ? fmtDelta(country[item.id]) : fmtVal(country[item.id], item.unit)}</dd><span className="gar-profile__track" aria-hidden="true"><span style={{ width: `${width}%`, background: colorFor(country[item.id], item) }} /></span></div>;
            })}</dl>
            <p className="gar-atlas__source">Values as reported in GAR 2025; bars are scaled to each indicator’s country domain in this dataset.</p>
          </div>
        </>}
      </dialog>
    </div>
  );
}
