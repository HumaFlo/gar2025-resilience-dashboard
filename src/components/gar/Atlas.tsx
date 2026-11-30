"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import data from "@/lib/atlas-data.json";
import {
  GEO_ALIAS,
  GROUPS,
  GROUP_NAMES,
  INVERTED,
  MAP_BORDER,
  MAP_INK,
  MAP_LAND,
  MAP_SHEET,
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

type Status = "loading" | "ready" | "error" | "nowebgl";
type SortKey = AtlasMetricId | "name" | "group";

function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Atlas() {
  const [metricId, setMetricId] = useState<AtlasMetricId>("directLosses");
  const [group, setGroup] = useState<string>("all");
  const [status, setStatus] = useState<Status>("loading");
  const [attempt, setAttempt] = useState(0);
  const [rotating, setRotating] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [sort, setSort] = useState<{ key: SortKey; dir: 1 | -1 } | null>(null);

  const el = useRef<HTMLDivElement>(null);
  const chart = useRef<any>(null);

  const metric = METRICS.find((m) => m.id === metricId) ?? METRICS[0];
  const list = useMemo(
    () => (group === "all" ? COUNTRIES : COUNTRIES.filter((c) => c.group === group)),
    [group]
  );
  const domain = useMemo(() => domainOf(COUNTRIES, metricId), [metricId]);
  const inverted = INVERTED.has(metricId);

  const counts = useMemo(() => {
    const out: Record<string, number> = { all: COUNTRIES.length };
    for (const c of COUNTRIES) out[c.group] = (out[c.group] ?? 0) + 1;
    return out;
  }, []);

  const stats = useMemo(
    () => ({
      mapped: list.length,
      vulnerable: list.filter((c) => c.group === "LDC" || c.group === "LLDC" || c.group === "SIDS").length,
      lowMhews: list.filter((c) => c.mhews < 50).length,
      flood: list.filter((c) => c.floodFuture > 30).length,
    }),
    [list]
  );

  const ranked = useMemo(
    () =>
      [...list]
        .sort((a, b) => (inverted ? a[metricId] - b[metricId] : b[metricId] - a[metricId]))
        .slice(0, 5),
    [list, metricId, inverted]
  );

  const rows = useMemo(() => {
    const key: SortKey = sort?.key ?? metricId;
    const dir = sort?.dir ?? (inverted ? 1 : -1);
    return [...list].sort((a, b) => {
      const x = a[key];
      const y = b[key];
      return (typeof x === "string" ? x.localeCompare(y as string) : (x as number) - (y as number)) * dir;
    });
  }, [list, sort, metricId, inverted]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  const buildOption = useCallback(() => {
    const colorOf = (c: AtlasCountry) => rampAt(intensity(c[metricId], metricId, domain));
    const bars = list
      .map((c) => ({
        name: c.name,
        value: [c.coords[0], c.coords[1], intensity(c[metricId], metricId, domain) * 30 + 2],
        itemStyle: { color: colorOf(c) },
      }))
      .sort((a, b) => a.value[2] - b.value[2]);
    const regions = list.map((c) => ({
      name: GEO_ALIAS[c.name] ?? c.name,
      itemStyle: { color: colorOf(c), opacity: 0.95 },
    }));
    return { bars, regions };
  }, [list, metricId, domain]);

  // Create the chart once the libraries and geometry are in.
  useEffect(() => {
    let disposed = false;
    let onResize: (() => void) | null = null;
    setStatus("loading");

    if (!webglAvailable()) {
      setStatus("nowebgl");
      return;
    }

    (async () => {
      try {
        const [echarts, , geoRes] = await Promise.all([
          import("echarts"),
          import("echarts-gl"),
          fetch(`${BASE}/geo/world.json`),
        ]);
        if (!geoRes.ok) throw new Error(`Map data returned ${geoRes.status}`);
        const geo = await geoRes.json();
        if (disposed || !el.current) return;
        echarts.registerMap("world", geo);
        const inst = echarts.init(el.current, undefined, { renderer: "canvas" });
        chart.current = inst;
        inst.setOption({
          backgroundColor: "transparent",
          tooltip: {
            backgroundColor: MAP_INK,
            borderWidth: 0,
            borderRadius: 0,
            textStyle: { fontFamily: "IBM Plex Mono, monospace", fontSize: 12, color: MAP_SHEET },
          },
          geo3D: {
            map: "world",
            roam: true,
            viewControl: {
              center: [0, 0, 0],
              alpha: 45,
              beta: 0,
              distance: window.innerWidth < 640 ? 190 : 110,
              panMouseButton: "left",
              rotateMouseButton: "right",
              autoRotate: false,
              autoRotateSpeed: 3,
            },
            light: { main: { intensity: 1, shadow: false, alpha: 40, beta: 30 }, ambient: { intensity: 0.9 } },
            postEffect: { enable: false },
            shading: "lambert",
            itemStyle: { color: MAP_LAND, opacity: 1, borderWidth: 0.4, borderColor: MAP_BORDER },
            label: { show: false },
          },
          series: [],
        });
        onResize = () => inst.resize();
        window.addEventListener("resize", onResize);
        setStatus("ready");
      } catch (err) {
        console.error("Risk atlas failed to load", err);
        if (!disposed) setStatus("error");
      }
    })();

    return () => {
      disposed = true;
      if (onResize) window.removeEventListener("resize", onResize);
      chart.current?.dispose();
      chart.current = null;
    };
  }, [attempt]);

  // Push data into the chart whenever the metric or group changes.
  useEffect(() => {
    const inst = chart.current;
    if (!inst || status !== "ready") return;
    const { bars, regions } = buildOption();
    inst.setOption(
      {
        tooltip: {
          formatter: (p: { name: string }) => {
            const c = COUNTRIES.find((k) => k.name === p.name || (GEO_ALIAS[k.name] ?? k.name) === p.name);
            if (!c) return p.name;
            return (
              `<strong>${c.name}</strong><br/>${c.region}, ${c.group}<br/>` +
              `${metric.shortLabel}: <strong>${fmtVal(c[metricId], metric.unit)}</strong><br/>` +
              `Direct losses ${fmtVal(c.directLosses, "$B / yr")} a year<br/>` +
              `${fmtVal(c.pctGDP, "%")} of GDP, mortality ${c.mortality.toFixed(2)} per 100k<br/>` +
              `MHEWS ${c.mhews}%, flood change by 2050 ${fmtDelta(c.floodFuture)}`
            );
          },
        },
        geo3D: { regions },
        series: [
          {
            type: "bar3D",
            coordinateSystem: "geo3D",
            shading: "lambert",
            barSize: 2.2,
            bevelSize: 0,
            label: { show: false },
            data: bars,
            emphasis: { itemStyle: { color: MAP_INK } },
          },
        ],
      },
      { replaceMerge: ["series"] }
    );
  }, [status, buildOption, metric, metricId]);

  useEffect(() => {
    chart.current?.setOption({ geo3D: { viewControl: { autoRotate: rotating && !reduced } } });
  }, [rotating, reduced, status]);

  const resetView = () => {
    chart.current?.setOption({ geo3D: { viewControl: { alpha: 45, beta: 0, distance: window.innerWidth < 640 ? 190 : 110 } } });
  };

  const sortBy = (key: SortKey) =>
    setSort((s) =>
      s?.key === key ? { key, dir: s.dir === 1 ? -1 : 1 } : { key, dir: key === "name" || key === "group" ? 1 : -1 }
    );
  const ariaSort = (key: SortKey) => {
    const k = sort?.key ?? metricId;
    if (k !== key) return undefined;
    const d = sort?.dir ?? (inverted ? 1 : -1);
    return d === 1 ? ("ascending" as const) : ("descending" as const);
  };

  const gradient = `linear-gradient(to right, ${(inverted ? [...RAMP].reverse() : [...RAMP]).join(", ")})`;
  const lo = fmtVal(domain[0], metric.unit);
  const hi = fmtVal(domain[1], metric.unit);

  return (
    <div className="gar-atlas">
      <div className="wrap">
        <h1>Where disaster losses and protection gaps concentrate</h1>
        <p className="gar-atlas__lede">
          Sixty-two countries on one map. Pick a measure, narrow to a vulnerable group, and read the same numbers in the table below.
        </p>

        <div className="gar-controls">
          <div style={{ display: "grid", gap: "1rem", minWidth: 0 }}>
            <fieldset>
              <legend>Measure</legend>
              <div className="gar-seg">
                {METRICS.map((m) => (
                  <label key={m.id}>
                    <input
                      type="radio"
                      name="metric"
                      value={m.id}
                      checked={metricId === m.id}
                      onChange={() => {
                        setMetricId(m.id);
                        setSort(null);
                      }}
                    />
                    <span>{m.shortLabel}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend>Country group</legend>
              <div className="gar-seg">
                {GROUPS.map((g) => (
                  <label key={g.id}>
                    <input type="radio" name="group" value={g.id} checked={group === g.id} onChange={() => setGroup(g.id)} />
                    <span>
                      {g.label}
                      <small>{counts[g.id] ?? 0}</small>
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
          </div>
          <div className="gar-ctlbtns">
            <button
              type="button"
              className="gar-ctl"
              aria-pressed={rotating}
              disabled={status !== "ready" || reduced}
              onClick={() => setRotating((r) => !r)}
              title={reduced ? "Rotation is off because your system asks for reduced motion" : undefined}
            >
              {rotating ? "Stop rotating" : "Rotate"}
            </button>
            <button type="button" className="gar-ctl" disabled={status !== "ready"} onClick={resetView}>
              Reset view
            </button>
          </div>
        </div>

        <ul className="gar-stats" aria-label={`Summary for ${group === "all" ? "all countries" : GROUP_NAMES[group]}`}>
          <li><span className="label">Countries mapped</span><span className="v num">{stats.mapped}</span></li>
          <li><span className="label">LDC, LLDC or SIDS</span><span className="v num">{stats.vulnerable}</span></li>
          <li><span className="label">Early-warning coverage below 50%</span><span className="v num">{stats.lowMhews}</span></li>
          <li><span className="label">Flood risk up more than 30% by 2050</span><span className="v num">{stats.flood}</span></li>
        </ul>

        <div className="gar-atlas__main">
          <div className="gar-map">
            <div
              ref={el}
              className="gar-map__canvas"
              role="img"
              aria-label={`3D world map of ${metric.shortLabel} for ${list.length} countries. The same values are listed in the table below the map.`}
            />
            {status === "loading" && (
              <div className="gar-map__state" role="status">
                <span className="gar-spin" aria-hidden="true" />
                <p>Loading the map and its geometry.</p>
              </div>
            )}
            {status === "error" && (
              <div className="gar-map__state" role="alert">
                <strong>The map did not load</strong>
                <p>Map data could not be fetched. The country table below still has every value.</p>
                <button type="button" className="gar-btn" onClick={() => setAttempt((a) => a + 1)}>
                  Try again
                </button>
              </div>
            )}
            {status === "nowebgl" && (
              <div className="gar-map__state" role="status">
                <strong>3D view unavailable</strong>
                <p>This browser cannot run WebGL. Every value is in the country table below the map.</p>
              </div>
            )}
            <div className="gar-legend">
              <b className="label" style={{ color: "inherit" }}>{metric.shortLabel}</b>{" "}
              <span className="label">({metric.unit}); {inverted ? "deeper colour means lower coverage" : "deeper colour means higher value"}</span>
              <div className="gar-legend__bar" style={{ background: gradient }} aria-hidden="true" />
              <div className="gar-legend__ends num">
                <span>{inverted ? hi : lo}</span>
                <span>{inverted ? lo : hi}</span>
              </div>
              <p className="note" style={{ marginTop: "0.6rem" }}>
                {metric.description} Source: {metric.source}.
              </p>
              <p className="note">Drag to pan, right-drag or two fingers to tilt, scroll to zoom.</p>
            </div>
          </div>

          <aside className="gar-rank" aria-labelledby="rank-h">
            <h2 id="rank-h" className="sub" style={{ fontSize: "var(--gar-step-1)", marginBottom: "0.5rem" }}>
              {inverted ? "Five least protected" : `Five highest on ${metric.shortLabel.toLowerCase()}`}
            </h2>
            {ranked.length === 0 ? (
              <p className="gar-empty">No countries in this group.</p>
            ) : (
              <ol>
                {ranked.map((c) => (
                  <li key={c.name}>
                    <span>
                      {c.name}
                      <span className="meta">{GROUP_NAMES[c.group]}</span>
                    </span>
                    <span className="num">{fmtVal(c[metricId], metric.unit)}</span>
                  </li>
                ))}
              </ol>
            )}
          </aside>
        </div>

        <section className="gar-datasec" aria-labelledby="tbl-h">
          <h2 id="tbl-h" className="sub" style={{ fontSize: "var(--gar-step-2)", marginBottom: "0.75rem" }}>
            Country data
          </h2>
          {rows.length === 0 ? (
            <p className="gar-empty">No countries match this group.</p>
          ) : (
            <div className="gar-tablewrap" tabIndex={0} role="region" aria-label="Country data table, scrollable">
              <table>
                <caption className="sr">{`${rows.length} countries, sortable by column`}</caption>
                <thead>
                  <tr>
                    {(
                      [
                        ["name", "Country"],
                        ["group", "Group"],
                        ["directLosses", "Direct losses ($B/yr)"],
                        ["pctGDP", "% of GDP"],
                        ["mortality", "Mortality /100k"],
                        ["affected", "Affected /100k"],
                        ["mhews", "MHEWS %"],
                        ["floodFuture", "Flood Δ 2050"],
                      ] as [SortKey, string][]
                    ).map(([k, label]) => (
                      <th key={k} scope="col" aria-sort={ariaSort(k)} className={k === "name" || k === "group" ? undefined : "r"}>
                        <button type="button" className="gar-sortbtn" onClick={() => sortBy(k)}>
                          {label}
                          {ariaSort(k) ? (ariaSort(k) === "ascending" ? " ↑" : " ↓") : ""}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c) => (
                    <tr key={c.name}>
                      <th scope="row">{c.name}</th>
                      <td>{c.group}</td>
                      <td className="num r">{fmtVal(c.directLosses, "$B / yr")}</td>
                      <td className="num r">{fmtVal(c.pctGDP, "%")}</td>
                      <td className="num r">{c.mortality.toFixed(2)}</td>
                      <td className="num r">{c.affected.toLocaleString("en-US")}</td>
                      <td className="num r">{c.mhews}%</td>
                      <td className="num r">{fmtDelta(c.floodFuture)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <p className="gar-method">
          <strong>Method.</strong> Values come from the GAR 2025 chapters named under each measure: Chapter 1 (targets A, B and G), Chapter 4 (losses) and Chapter 5 (future flood risk). Bar height is scaled by square root for direct losses and people affected so one country does not flatten the rest. Groups are LDC, LLDC, SIDS, G20 and other.
        </p>
      </div>
    </div>
  );
}
