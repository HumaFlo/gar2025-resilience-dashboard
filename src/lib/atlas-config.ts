export type AtlasMetricId =
  | "directLosses"
  | "pctGDP"
  | "mortality"
  | "affected"
  | "mhews"
  | "floodFuture";

export interface AtlasMetric {
  id: AtlasMetricId;
  shortLabel: string;
  unit: string;
  description: string;
  source: string;
}

export interface AtlasCountry {
  name: string;
  coords: [number, number];
  directLosses: number;
  pctGDP: number;
  mortality: number;
  affected: number;
  mhews: number;
  floodFuture: number;
  region: string;
  group: "G20" | "Other" | "SIDS" | "LDC" | "LLDC";
}

export const GROUPS = [
  { id: "all", label: "All" },
  { id: "LDC", label: "LDC" },
  { id: "LLDC", label: "LLDC" },
  { id: "SIDS", label: "SIDS" },
  { id: "G20", label: "G20" },
] as const;

export const GROUP_NAMES: Record<string, string> = {
  LDC: "Least developed countries",
  LLDC: "Landlocked developing countries",
  SIDS: "Small island developing states",
  G20: "G20 economies",
  Other: "Other mapped countries",
};

/** Low values are the worst case for these metrics, so the ramp runs the other way. */
export const INVERTED: ReadonlySet<AtlasMetricId> = new Set(["mhews"]);
/** Heavily skewed metrics get a square-root scale so one country does not flatten the rest. */
export const SQRT_SCALED: ReadonlySet<AtlasMetricId> = new Set(["directLosses", "affected"]);

/** Hex because the canvas renderer cannot parse oklch. Light to deep magenta. */
export const RAMP = ["#eee0d8", "#e2b9aa", "#d28a72", "#b9583f", "#962f1f", "#6e1b13"] as const;
export const MAP_LAND = "#e7e0d4";
export const MAP_BORDER = "#bdb4a7";
export const MAP_INK = "#1a1a17";
export const MAP_SHEET = "#fffdf8";

export const GEO_ALIAS: Record<string, string> = {
  "United States of America": "United States",
  "Dominican Republic": "Dominican Rep.",
  "Democratic Republic of the Congo": "Dem. Rep. Congo",
  "South Korea": "Korea",
};

function hex(h: string): [number, number, number] {
  return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
}

export function rampAt(t: number): string {
  const c = Math.min(1, Math.max(0, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(c));
  const f = c - i;
  const a = hex(RAMP[i]);
  const b = hex(RAMP[i + 1]);
  const m = (k: number) => Math.round(a[k] + (b[k] - a[k]) * f);
  return `rgb(${m(0)}, ${m(1)}, ${m(2)})`;
}

export function fmtVal(v: number, unit: string): string {
  if (unit === "$B / yr") return v === 0 ? "$0" : v >= 10 ? `$${v.toFixed(0)}B` : `$${v.toFixed(1)}B`;
  if (unit === "%") return `${v >= 10 ? v.toFixed(0) : v.toFixed(1)}%`;
  if (unit === "per 100k") return v.toFixed(2);
  return String(v);
}

export function fmtDelta(v: number): string {
  return `${v > 0 ? "+" : ""}${v}%`;
}

export function domainOf(list: readonly AtlasCountry[], id: AtlasMetricId): [number, number] {
  const vals = list.map((c) => c[id]);
  return [Math.min(...vals), Math.max(...vals)];
}

/** Position 0 to 1 along the ramp, where 1 is the strongest warning. */
export function intensity(v: number, id: AtlasMetricId, [min, max]: [number, number]): number {
  let t: number;
  if (SQRT_SCALED.has(id)) t = Math.sqrt(Math.max(v, 0) / (max || 1));
  else t = (v - min) / (max - min || 1);
  return INVERTED.has(id) ? 1 - t : t;
}
