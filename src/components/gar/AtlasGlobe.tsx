"use client";

import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import {
  GEO_ALIAS,
  SQRT_SCALED,
  colorFor,
  fmtDelta,
  fmtVal,
  type AtlasCountry,
  type AtlasMetric,
} from "@/lib/atlas-config";

export type GlobeGeometry = [string, number[][]][];

type SpherePoint = [number, number, number];
type ProjectedPoint = [number, number, number];
type GlobeTarget = { country: AtlasCountry };
type GlobeEngine = {
  invalidate: () => void;
  rotateTo: (lon: number, lat: number) => void;
  turn: (lon: number, lat: number) => void;
};

const CENTER = 380;
const RADIUS = 336;
const INITIAL_LONGITUDE = 10;
const INITIAL_LATITUDE = 12;
const EPSILON = 0.0001;
const NS = "http://www.w3.org/2000/svg";

function spherePoint(lon: number, lat: number): SpherePoint {
  const longitude = lon * Math.PI / 180;
  const latitude = lat * Math.PI / 180;
  const cosLatitude = Math.cos(latitude);
  return [cosLatitude * Math.sin(longitude), Math.sin(latitude), cosLatitude * Math.cos(longitude)];
}

function clipVisible(points: ProjectedPoint[]): ProjectedPoint[] {
  const result: ProjectedPoint[] = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i];
    const b = points[(i + 1) % points.length];
    const aVisible = a[2] > EPSILON;
    const bVisible = b[2] > EPSILON;
    if (aVisible) result.push(a);
    if (aVisible !== bVisible) {
      const t = (EPSILON - a[2]) / (b[2] - a[2]);
      result.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, EPSILON]);
    }
  }
  return result;
}

function pathOf(points: ProjectedPoint[], closed: boolean): string {
  return points.map((point, index) =>
    `${index ? "L" : "M"}${(CENTER + RADIUS * point[0]).toFixed(1)},${(CENTER - RADIUS * point[1]).toFixed(1)}`,
  ).join("") + (closed && points.length ? "Z" : "");
}

function visibleLinePath(points: ProjectedPoint[]): string {
  const segments: string[] = [];
  let visible: ProjectedPoint[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    const aVisible = a[2] > EPSILON;
    const bVisible = b[2] > EPSILON;
    if (aVisible && visible.length === 0) visible.push(a);
    if (aVisible !== bVisible) {
      const t = (EPSILON - a[2]) / (b[2] - a[2]);
      const intersection: ProjectedPoint = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, EPSILON];
      if (aVisible) {
        visible.push(intersection);
        segments.push(pathOf(visible, false));
        visible = [];
      } else {
        visible = [intersection];
      }
    }
    if (bVisible) visible.push(b);
  }
  if (visible.length > 1) segments.push(pathOf(visible, false));
  return segments.join("");
}

function svgElement<K extends keyof SVGElementTagNameMap>(
  tag: K,
  attributes: Record<string, string | number>,
  parent: SVGElement,
): SVGElementTagNameMap[K] {
  const element = document.createElementNS(NS, tag);
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, String(value));
  parent.appendChild(element);
  return element;
}

export default function AtlasGlobe({
  geometry,
  countries,
  list,
  metric,
  metrics,
  rotating,
  paused,
  target,
  resetToken,
  onSelect,
}: {
  geometry: GlobeGeometry;
  countries: readonly AtlasCountry[];
  list: readonly AtlasCountry[];
  metric: AtlasMetric;
  metrics: readonly AtlasMetric[];
  rotating: boolean;
  paused: boolean;
  target: GlobeTarget | null;
  resetToken: number;
  onSelect: (country: AtlasCountry) => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const tipRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GlobeEngine | null>(null);
  const inputsRef = useRef({ list, metric, rotating, paused, onSelect });
  const [tooltip, setTooltip] = useState<AtlasCountry | null>(null);

  useEffect(() => {
    inputsRef.current = { list, metric, rotating, paused, onSelect };
    engineRef.current?.invalidate();
  }, [list, metric, rotating, paused, onSelect]);

  useEffect(() => {
    const svg = svgRef.current;
    const wrap = wrapRef.current;
    if (!svg || !wrap) return;

    let longitude = INITIAL_LONGITUDE;
    let latitude = INITIAL_LATITUDE;
    let dirty = true;
    let dragging = false;
    let moved = false;
    let hovering = false;
    let visible = true;
    let alive = true;
    let lastX = 0;
    let lastY = 0;
    let startX = 0;
    let startY = 0;
    let lastFrame = 0;
    let lastDraw = 0;
    let frameId = 0;
    let animation: { fromLon: number; fromLat: number; toLon: number; toLat: number; start: number } | null = null;
    const byFeature = new Map(countries.map((country) => [GEO_ALIAS[country.name] ?? country.name, country]));

    svg.replaceChildren();
    svgElement("circle", { cx: CENTER, cy: CENTER, r: RADIUS, fill: "var(--gar-globe-ocean)" }, svg);
    const graticuleLayer = svgElement("g", { "pointer-events": "none" }, svg);
    const geographyLayer = svgElement("g", {}, svg);
    const spikeLayer = svgElement("g", {}, svg);
    svgElement("circle", { cx: CENTER, cy: CENTER, r: RADIUS, class: "gar-globe__limb", "pointer-events": "none" }, svg);

    const graticules: { points: SpherePoint[]; path: SVGPathElement }[] = [];
    for (let lon = -180; lon < 180; lon += 20) {
      const points: SpherePoint[] = [];
      for (let lat = -80; lat <= 80; lat += 4) points.push(spherePoint(lon, lat));
      graticules.push({ points, path: svgElement("path", { class: "gar-globe__graticule" }, graticuleLayer) });
    }
    for (let lat = -60; lat <= 60; lat += 20) {
      const points: SpherePoint[] = [];
      for (let lon = -180; lon <= 180; lon += 4) points.push(spherePoint(lon, lat));
      graticules.push({
        points,
        path: svgElement("path", { class: lat === 0 ? "gar-globe__graticule is-equator" : "gar-globe__graticule" }, graticuleLayer),
      });
    }

    const positionTip = (event: PointerEvent) => {
      const tip = tipRef.current;
      if (!tip) return;
      const bounds = wrap.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const width = tip.offsetWidth || Math.min(270, bounds.width - 16);
      const height = tip.offsetHeight || 220;
      const left = x + 16 + width > bounds.width - 8 ? x - width - 16 : x + 16;
      const top = y + 14 + height > bounds.height - 8 ? y - height - 14 : y + 14;
      tip.style.left = `${Math.max(4, left)}px`;
      tip.style.top = `${Math.max(4, top)}px`;
    };

    const showTip = (country: AtlasCountry, event: PointerEvent) => {
      if (dragging || event.pointerType === "touch") return;
      hovering = true;
      setTooltip(country);
      positionTip(event);
      requestAnimationFrame(() => { if (alive) positionTip(event); });
    };
    const hideTip = () => {
      hovering = false;
      setTooltip(null);
    };
    const included = (country: AtlasCountry) => inputsRef.current.list.some((item) => item.name === country.name);
    const wireCountry = (element: SVGElement, country: AtlasCountry) => {
      element.addEventListener("pointerenter", (event) => {
        if (included(country)) showTip(country, event);
      });
      element.addEventListener("pointermove", (event) => {
        if (included(country) && hovering && !dragging) positionTip(event);
      });
      element.addEventListener("pointerleave", hideTip);
      element.addEventListener("click", () => {
        if (!moved && included(country)) inputsRef.current.onSelect(country);
      });
    };

    const features = geometry.map(([name, rings]) => {
      const country = byFeature.get(name);
      const path = svgElement("path", { class: "gar-globe__land", "data-feature": name }, geographyLayer);
      if (country) wireCountry(path, country);
      return {
        country,
        path,
        rings: rings.map((ring) => {
          const points: SpherePoint[] = [];
          for (let i = 0; i < ring.length; i += 2) points.push(spherePoint(ring[i], ring[i + 1]));
          return points;
        }),
      };
    });

    const spikes = countries.map((country) => {
      const group = svgElement("g", { opacity: 0, "data-country": country.name }, spikeLayer);
      const line = svgElement("line", { class: "gar-globe__spike" }, group);
      const dot = svgElement("circle", { r: 2.6, fill: "var(--gar-ink)" }, group);
      const hit = svgElement("line", { class: "gar-globe__spike-hit" }, group);
      wireCountry(hit, country);
      return { country, group, line, dot, hit, point: spherePoint(...country.coords) };
    });

    const draw = () => {
      const { list: currentList, metric: currentMetric } = inputsRef.current;
      const names = new Set(currentList.map((country) => country.name));
      const l = longitude * Math.PI / 180;
      const p = latitude * Math.PI / 180;
      const cosLon = Math.cos(l);
      const sinLon = Math.sin(l);
      const cosLat = Math.cos(p);
      const sinLat = Math.sin(p);
      const project = (point: SpherePoint): ProjectedPoint => {
        const facing = point[2] * cosLon + point[0] * sinLon;
        return [
          point[0] * cosLon - point[2] * sinLon,
          cosLat * point[1] - sinLat * facing,
          sinLat * point[1] + cosLat * facing,
        ];
      };

      for (const line of graticules) {
        line.path.setAttribute("d", visibleLinePath(line.points.map(project)));
      }

      for (const feature of features) {
        const d = feature.rings.map((ring) => {
          const visiblePoints = clipVisible(ring.map(project));
          return visiblePoints.length > 2 ? pathOf(visiblePoints, true) : "";
        }).join("");
        const active = feature.country && names.has(feature.country.name);
        feature.path.setAttribute("d", d);
        feature.path.setAttribute("fill", active ? colorFor(feature.country![currentMetric.id], currentMetric) : "#ECE5D2");
        feature.path.setAttribute("stroke", active ? "#C9BFA6" : "#DCD3BC");
        feature.path.style.pointerEvents = active ? "visiblePainted" : "none";
      }

      const values = currentList.map((country) => country[currentMetric.id]);
      const min = Math.min(...values);
      const max = Math.max(...values);
      for (const spike of spikes) {
        const point = project(spike.point);
        const active = names.has(spike.country.name) && point[2] >= 0.1;
        spike.group.setAttribute("opacity", active ? "1" : "0");
        spike.group.style.pointerEvents = active ? "auto" : "none";
        if (!active) continue;

        const value = spike.country[currentMetric.id];
        const scaled = SQRT_SCALED.has(currentMetric.id)
          ? Math.sqrt(Math.max(value, 0) / (max || 1))
          : (value - min) / (max - min || 1);
        const x = CENTER + RADIUS * point[0];
        const y = CENTER - RADIUS * point[1];
        const length = 4 + scaled * 118;
        const endX = x + point[0] * length;
        const endY = y - point[1] * length;
        for (const line of [spike.line, spike.hit]) {
          line.setAttribute("x1", x.toFixed(1));
          line.setAttribute("y1", y.toFixed(1));
          line.setAttribute("x2", endX.toFixed(1));
          line.setAttribute("y2", endY.toFixed(1));
        }
        spike.line.setAttribute("stroke", colorFor(value, currentMetric));
        spike.dot.setAttribute("cx", x.toFixed(1));
        spike.dot.setAttribute("cy", y.toFixed(1));
      }
    };

    const rotateTo = (lon: number, lat: number) => {
      const difference = ((lon - longitude + 540) % 360 + 360) % 360 - 180;
      const toLon = longitude + difference;
      const toLat = Math.max(-70, Math.min(70, lat));
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        longitude = toLon;
        latitude = toLat;
        animation = null;
        dirty = true;
      } else {
        animation = { fromLon: longitude, fromLat: latitude, toLon, toLat, start: performance.now() };
      }
    };
    const turn = (lon: number, lat: number) => {
      animation = null;
      longitude += lon;
      latitude = Math.max(-75, Math.min(75, latitude + lat));
      dirty = true;
    };
    engineRef.current = { invalidate: () => { dirty = true; }, rotateTo, turn };

    const frame = (time: number) => {
      const elapsed = lastFrame ? Math.min(time - lastFrame, 100) : 0;
      lastFrame = time;
      if (animation) {
        const progress = Math.min((time - animation.start) / 750, 1);
        const eased = progress < 0.5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        longitude = animation.fromLon + (animation.toLon - animation.fromLon) * eased;
        latitude = animation.fromLat + (animation.toLat - animation.fromLat) * eased;
        dirty = true;
        if (progress === 1) animation = null;
      } else if (inputsRef.current.rotating && !inputsRef.current.paused && visible && !dragging && !hovering) {
        longitude -= elapsed * 0.0033;
        dirty = true;
      }
      if (dirty && time - lastDraw >= 32) {
        draw();
        dirty = false;
        lastDraw = time;
      }
      frameId = requestAnimationFrame(frame);
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      dragging = true;
      moved = false;
      animation = null;
      lastX = startX = event.clientX;
      lastY = startY = event.clientY;
      wrap.classList.add("is-dragging");
      hideTip();
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      if (Math.hypot(event.clientX - startX, event.clientY - startY) > 4) moved = true;
      turn(-dx * 0.32, dy * 0.32);
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const endDrag = () => {
      if (!dragging) return;
      dragging = false;
      wrap.classList.remove("is-dragging");
      window.setTimeout(() => { moved = false; }, 0);
    };
    svg.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", endDrag);
    window.addEventListener("pointercancel", endDrag);

    const observer = "IntersectionObserver" in window
      ? new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: "80px" })
      : null;
    observer?.observe(wrap);
    draw();
    dirty = false;
    frameId = requestAnimationFrame(frame);

    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      observer?.disconnect();
      svg.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", endDrag);
      window.removeEventListener("pointercancel", endDrag);
      svg.replaceChildren();
      engineRef.current = null;
    };
  }, [geometry, countries]);

  useEffect(() => {
    if (target) engineRef.current?.rotateTo(...target.country.coords);
  }, [target]);

  useEffect(() => {
    if (resetToken) engineRef.current?.rotateTo(INITIAL_LONGITUDE, INITIAL_LATITUDE);
  }, [resetToken]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const movements: Record<string, [number, number]> = {
      ArrowLeft: [9, 0],
      ArrowRight: [-9, 0],
      ArrowUp: [0, 6.3],
      ArrowDown: [0, -6.3],
    };
    const movement = movements[event.key];
    if (!movement) return;
    event.preventDefault();
    engineRef.current?.turn(...movement);
  };

  return (
    <div
      ref={wrapRef}
      className="gar-globe"
      tabIndex={0}
      role="application"
      aria-label="Interactive world globe"
      aria-describedby="gar-globe-instructions"
      onKeyDown={handleKeyDown}
    >
      <svg ref={svgRef} viewBox="0 0 760 760" aria-hidden="true" />
      <p className="gar-globe__hint" id="gar-globe-instructions">Drag or use arrow keys to rotate. Select a country on the globe, in the ranking or in the table.</p>
      <div ref={tipRef} className={`gar-globe__tip${tooltip ? " is-visible" : ""}`} aria-hidden="true">
        {tooltip && <>
          <div className="gar-globe__tip-name">{tooltip.name}</div>
          <div className="gar-globe__tip-sub">{tooltip.region} · {tooltip.group}</div>
          <div className="gar-globe__tip-main">{fmtVal(tooltip[metric.id], metric.unit)} <span>{metric.shortLabel}</span></div>
          <div className="gar-globe__tip-rows">
            {metrics.map((item) => <div key={item.id}><span>{item.shortLabel}</span><b>{item.id === "floodFuture" ? fmtDelta(tooltip[item.id]) : fmtVal(tooltip[item.id], item.unit)}</b></div>)}
          </div>
        </>}
      </div>
    </div>
  );
}
