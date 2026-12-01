"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  BCR, BIG_FIVE, DECADES, GLOBAL_MORTALITY, ICEBERG, INCOME_2050, KPIS, MHEWS, SCALE, SECTIONS, SENDAI_TARGETS,
  SPIRALS, SPIRAL_NOTE, TRENDS, VULNERABLE,
} from "@/lib/gar-content";
import ActionPlan from "./ActionPlan";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const usd = (n: number) => `$${n.toLocaleString("en-US")}B`;
const pos = (v: number) => `${(v / SCALE.max) * 100}%`;

function Head({ id, label, title, children }: { id: string; label: string; title: string; children: React.ReactNode }) {
  return (
    <div className="gar-sec__head">
      <div>
        <span className="label">{label}</span>
        <h2 id={id}>{title}</h2>
      </div>
      <p>{children}</p>
    </div>
  );
}

type BarDatum = {
  label: string;
  value: number;
  display: string;
  screenValue?: string;
  highlight?: boolean;
  detail?: string;
};

function BarChart({ labelledBy, describedBy, description, items, max, ticks, marker, longLabels, wideValues }: {
  labelledBy: string;
  describedBy: string;
  description: string;
  items: readonly BarDatum[];
  max: number;
  ticks: readonly { at: number; label: string }[];
  marker?: number;
  longLabels?: boolean;
  wideValues?: boolean;
}) {
  return (
    <figure className={`gar-bar-chart${longLabels ? " gar-bar-chart--long" : ""}${wideValues ? " gar-bar-chart--wide-values" : ""}`} aria-labelledby={labelledBy} aria-describedby={describedBy}>
      <ul className="gar-bar-chart__rows">
        {items.map((item) => (
          <li className="gar-bar-chart__row" data-highlight={item.highlight ? "true" : undefined} key={item.label}>
            <span className="gar-bar-chart__label"><span>{item.label}</span></span>
            <span className="gar-bar-chart__track" aria-hidden="true">
              {marker !== undefined && <span className="gar-bar-chart__marker" style={{ left: `${(marker / max) * 100}%` }} />}
              <span
                className="gar-bar-chart__fill"
                style={{ width: `${(item.value / max) * 100}%`, height: `min(0.625rem, ${(item.value / max) * 100}cqi)` }}
              />
            </span>
            <span className="gar-bar-chart__value num">
              {item.screenValue
                ? <><span aria-hidden="true">{item.display}</span><span className="sr">{item.screenValue}</span></>
                : item.display}
            </span>
            {item.detail && <span className="sr">, {item.detail}</span>}
          </li>
        ))}
      </ul>
      <div className="gar-bar-chart__scale" aria-hidden="true">
        <div className="gar-bar-chart__ticks">
          {ticks.map((tick) => (
            <span
              className={`gar-bar-chart__tick${tick.at === 0 ? " is-start" : tick.at === max ? " is-end" : ""}`}
              key={tick.at}
              style={{ left: `${(tick.at / max) * 100}%` }}
            >
              {tick.label}
            </span>
          ))}
        </div>
      </div>
      <figcaption className="sr">{description}</figcaption>
    </figure>
  );
}

function SpiralSystem() {
  const [selected, setSelected] = useState(1);
  const spiral = SPIRALS.find((s) => s.n === selected) ?? SPIRALS[0];

  const choose = (n: number) => setSelected(n);

  const move = (e: React.KeyboardEvent<SVGGElement>, n: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      choose(n);
      return;
    }
    const forward = e.key === "ArrowRight" || e.key === "ArrowDown";
    const backward = e.key === "ArrowLeft" || e.key === "ArrowUp";
    if (!forward && !backward) return;
    e.preventDefault();
    const next = forward ? (n === 3 ? 1 : n + 1) : (n === 1 ? 3 : n - 1);
    choose(next);
    const svg = e.currentTarget.ownerSVGElement;
    requestAnimationFrame(() => svg?.querySelectorAll<SVGGElement>(".gar-petals__node")[next - 1]?.focus());
  };

  const petals = [
    { n: 1, x: 300, y: 100, mobileX: 210, mobileY: 86, lines: ["risk-", "creation", "addiction"] },
    { n: 2, x: 466, y: 365, mobileX: 336, mobileY: 345, lines: ["risk-", "transfer", "finance"] },
    { n: 3, x: 134, y: 365, mobileX: 84, mobileY: 345, lines: ["response-", "repeat", "spiral"] },
  ];
  const flows = [
    { n: 1, d: "M329 174 C380 183 425 224 432 286", mobile: "M256 146 C312 170 335 205 316 283" },
    { n: 2, d: "M398 413 C338 449 262 449 202 413", mobile: "M280 388 C240 424 180 424 140 388" },
    { n: 3, d: "M168 286 C175 224 220 183 271 174", mobile: "M104 283 C85 205 108 170 164 146" },
  ];

  const diagram = (mobile: boolean) => {
    const suffix = mobile ? "mobile" : "desktop";
    return (
      <svg className={`gar-petals__diagram--${suffix}`} viewBox={mobile ? "0 0 420 440" : "0 0 600 500"} role="group" aria-labelledby={`spiral-title-${suffix} spiral-desc-${suffix}`}>
        <title id={`spiral-title-${suffix}`}>Three spirals feed each other</title>
        <desc id={`spiral-desc-${suffix}`}>Risk creation leads to risk-transfer finance, then repeated response. Repeated response leaves less capacity for prevention, allowing risk creation to continue. Select a spiral to inspect it.</desc>
        {flows.map((flow) => <path key={flow.n} d={mobile ? flow.mobile : flow.d} className={`gar-petals__flow${selected === flow.n ? " is-selected" : ""}`} />)}
        <text className="gar-petals__thesis" x={mobile ? 210 : 300} y={mobile ? 205 : 231} textAnchor="middle">
          <tspan x={mobile ? 210 : 300}>Three spirals</tspan><tspan x={mobile ? 210 : 300} dy={mobile ? 23 : 28}>feed each other</tspan>
        </text>
        {petals.map((petal) => {
          const x = mobile ? petal.mobileX : petal.x;
          const y = mobile ? petal.mobileY : petal.y;
          const size = mobile ? 165 : 187;
          return (
            <g
              key={petal.n}
              className={`gar-petals__node${selected === petal.n ? " is-selected" : ""}`}
              role="button"
              tabIndex={0}
              aria-label={SPIRALS[petal.n - 1].title}
              aria-pressed={selected === petal.n}
              aria-controls="spiral-detail"
              onClick={() => choose(petal.n)}
              onKeyDown={(e) => move(e, petal.n)}
            >
              <rect x={x - size / 2} y={y - size / 2} width={size} height={size} />
              <text className="gar-petals__number" x={x} y={y - 40} textAnchor="middle">{petal.n}</text>
              <text className="gar-petals__label" x={x} y={y - 9} textAnchor="middle">
                {petal.lines.map((line, index) => <tspan key={line} x={x} dy={index ? 25 : 0}>{line}</tspan>)}
              </text>
            </g>
          );
        })}
      </svg>
    );
  };

  return (
    <div className="gar-petals">
      <div className="gar-petals__viz">
        <p className="gar-vortex__instruction">Select a spiral to explore its mechanism and response.</p>
        {diagram(false)}
        {diagram(true)}
      </div>

      <section id="spiral-detail" className="gar-spiral-detail" aria-live="polite" aria-labelledby="spiral-detail-title">
        <p className="gar-spiral-detail__thesis">Each loop pushes losses onto the next.</p>
        <h3 id="spiral-detail-title">{spiral.title}</h3>
        <p className="gar-spiral-detail__sub">{spiral.sub}</p>
        <dl>
          <div><dt>Mechanism</dt><dd>{spiral.driver}</dd></div>
          <div><dt>Visible consequence</dt><dd>{spiral.consequence}</dd></div>
          <div><dt>Resilience response</dt><dd>{spiral.breaker} <a href={`#area-${spiral.action}`}>See action area {spiral.action}</a></dd></div>
        </dl>
      </section>
    </div>
  );
}

export default function Dashboard() {
  const [chapter, setChapter] = useState<string>("costs");
  const [chapterReady, setChapterReady] = useState(false);
  const [anchor, setAnchor] = useState<{ id: string; initial: boolean } | null>(null);

  useEffect(() => {
    let initial = true;
    const sync = () => {
      const id = window.location.hash.replace("#", "");
      const next = /^area-[1-6]$/.test(id) ? "actions" : SECTIONS.some((s) => s.id === id) ? id : "costs";
      setChapter(next);
      setChapterReady(true);
      setAnchor(id ? { id, initial } : null);
      initial = false;
    };
    queueMicrotask(sync);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!chapterReady || !anchor) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(anchor.id)?.scrollIntoView({ block: "start", behavior: anchor.initial ? "instant" : "auto" });
    });
    return () => cancelAnimationFrame(frame);
  }, [chapterReady, chapter, anchor]);

  const visible = (id: string) => chapterReady && chapter !== id;
  const current = SECTIONS.findIndex((s) => s.id === chapter);
  const previous = current > 0 ? SECTIONS[current - 1] : null;
  const next = current < SECTIONS.length - 1 ? SECTIONS[current + 1] : null;

  return (
    <>
      <span
        hidden
        dangerouslySetInnerHTML={{
          __html: "<!-- IMPECCABLE THESIS: an evidence dashboard that makes systemic relationships operable, refusing a decorative report diagram. OWN-WORLD: warm paper, dark evidence rules, one red state signal, editorial serif headings, and restrained analytical controls. STORY: compare the evidence, select a linked system component, understand its mechanism, consequence and response, then move to an action area. FIRST VIEWPORT: a direct loss claim and iceberg ledger lead; chapter and atlas navigation stay available; the active chapter carries one working evidence view. FORM: a user-pinned analytical operating-system direction; no seed roll, because the interaction and visual world were explicitly settled. -->",
        }}
      />
      <section className="gar-hero" aria-labelledby="hero-h">
        <div className="wrap gar-hero__grid">
          <div>
            <h1 id="hero-h">Disasters cost $2.3T a year.</h1>
            <p className="gar-hero__lede">Ledgers record $202B. GAR 2025 maps the rest, and why prevention pays.</p>
            <div className="gar-actions">
              <a className="gar-btn" href="#costs">See the true cost</a>
              <Link className="gar-link" href="/atlas/">Open the World Risk Atlas</Link>
            </div>
          </div>
          <figure className="gar-figure">
            <div className="gar-figure__img">
              <img src={`${BASE}/images/iceberg.svg`} width={268} height={261} alt="An illustration of an iceberg at the waterline: a small tip above the surface and a far larger mass below." fetchPriority="high" />
              <span className="gar-figure__line" aria-hidden="true" />
              <div className="gar-ledger">
                <div>
                  <span className="label">Above the waterline</span>
                  <span className="big num">{ICEBERG.direct.value}</span>
                  <span className="label">{ICEBERG.direct.share} of the true cost, recorded</span>
                </div>
                <div className="accent">
                  <span className="label">Below the waterline</span>
                  <span className="big num">{ICEBERG.indirect.value}</span>
                  <span className="label">{ICEBERG.indirect.share}, an {ICEBERG.indirect.undercount} undercount</span>
                </div>
              </div>
            </div>
            <figcaption>
              <p className="gar-figure__note">Official reporting stops at the dashed line.</p>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="gar-kpis" aria-label="Headline figures">
        <div className="wrap">
          <ul>
            {KPIS.map((k) => (
              <li key={k.label}>
                <span className="label">{k.label}</span>
                <span className="v num">{k.value}</span>
                <span className="c">{k.context}</span>
                <span className="s">{k.source}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="gar-sec" id="costs" aria-labelledby="costs-h" hidden={visible("costs")}>
        <div className="wrap">
          <Head id="costs-h" label="The visible tip" title="What ledgers miss is eleven times what they record">
            The $2.1T below the waterline is health, livelihoods, nature, displacement and broken supply chains. None of it reaches an official loss ledger.
          </Head>
          <div className="gar-cols">
            <div>
              <h3 className="sub" id="hidden-costs-h">What sits below the waterline</h3>
              <BarChart
                labelledBy="hidden-costs-h"
                describedBy="hidden-costs-note"
                description="Five components of the $2.1 trillion below-waterline cost, shown as horizontal bars."
                items={ICEBERG.breakdown.map((b, index) => ({ label: b.name, value: b.usd, display: usd(b.usd), detail: `${b.share} of the below-waterline cost`, highlight: index < 2 }))}
                max={600}
                ticks={[{ at: 0, label: "$0" }, { at: 300, label: "$300B" }, { at: 600, label: "$600B" }]}
                longLabels
              />
              <p className="note" id="hidden-costs-note">Dollars a year. Shares of the $2.1T below-waterline cost: 25.7%, 24.3%, 20.5%, 18.1% and 11.4%, in the order shown.</p>
            </div>
            <div>
              <h3 className="sub">The recorded bill on a $2.3T ruler</h3>
              <div className="gar-scale-wrap">
                <div className="gar-scale" role="img" aria-label="A ruler from $0 to $2.3 trillion. Recorded losses of $202 billion sit near the start. A comparison marker, the euro crisis trigger, sits at about $300 billion. The true annual cost, $2.3 trillion, sits at the far end.">
                  <div className="gar-scale__axis" aria-hidden="true">
                    <span className="gar-scale__fill" style={{ width: pos(202) }} />
                    {Array.from({ length: 24 }, (_, index) => (
                      <span
                        key={index}
                        className={`gar-scale__mark${index % 5 === 0 || index === 23 ? " is-major" : ""}`}
                        style={{ left: pos(index * 100) }}
                      />
                    ))}
                  </div>
                  {SCALE.ticks.map((t) => (
                    <span key={t.label} className="gar-scale__tick" style={{ left: pos(t.at) }}>{t.label}</span>
                  ))}
                  <span className="gar-scale__m" style={{ left: pos(202) }}>
                    <span><b className="num">$202B</b>Recorded losses</span>
                  </span>
                  <span className="gar-scale__m gar-scale__m--cmp gar-scale__m--low" style={{ left: pos(300) }}>
                    <span><b className="num">~$300B</b>Euro crisis trigger, for scale only</span>
                  </span>
                  <span className="gar-scale__m gar-scale__m--true gar-scale__m--end" style={{ left: "calc(100% - 1px)" }}>
                    <span><b className="num">$2.3T</b>True annual cost</span>
                  </span>
                </div>
              </div>
              <p className="note">The Greek debt that triggered the euro crisis was about $300B, a comparison for scale and not a GAR figure. The true annual cost is nearly eight times that, and 91% of it never reaches an official ledger.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="hazards" aria-labelledby="hazards-h" hidden={visible("hazards")}>
        <div className="wrap">
          <Head id="hazards-h" label="Chapter 4" title="Five hazards drive 95% of losses">
            Costs per decade have roughly tripled. Storms, floods and earthquakes carry most of the bill; heat is the smallest line and the fastest to grow.
          </Head>
          <div className="gar-hazards">
            <div className="gar-hazards__charts">
              <div>
                <h3 className="sub" id="hazard-decades-h">Direct disaster cost by decade</h3>
                <BarChart
                  labelledBy="hazard-decades-h"
                  describedBy="hazard-decades-note"
                  description="Horizontal bars show approximate annual direct disaster costs. The most recent period is highlighted."
                  items={DECADES.map((d, index) => ({ label: d.label, value: d.usd, display: `≈${usd(d.usd)}`, screenValue: `approximately ${usd(d.usd)} a year`, highlight: index === DECADES.length - 1 }))}
                  max={250}
                  ticks={[{ at: 0, label: "$0" }, { at: 100, label: "$100B" }, { at: 200, label: "$200B" }]}
                />
              </div>
              <div>
                <h3 className="sub" id="hazard-losses-h">Losses, 1970-2023</h3>
                <BarChart
                  labelledBy="hazard-losses-h"
                  describedBy="hazard-losses-note"
                  description="Horizontal bars show the losses for each of the five costliest hazard types. Storms are highlighted."
                  items={BIG_FIVE.map((h) => ({ label: h.name, value: h.usd, display: usd(h.usd), detail: `${h.share}% of losses`, highlight: h.name === "Storms" }))}
                  max={3000}
                  ticks={[{ at: 0, label: "$0" }, { at: 1500, label: "$1.5T" }, { at: 3000, label: "$3T" }]}
                />
              </div>
              <div className="gar-hazards__notes">
                <p className="note" id="hazard-decades-note"><strong>Direct costs.</strong> Dollars a year, bars start at zero. Values are read from the chart in the earlier dashboard, so treat them as approximate; the report states $70-80B a year through the 1970s to 1990s, $180-200B in 2001-2020, and $235B in the current window.</p>
                <p className="note" id="hazard-losses-note"><strong>Other hazards.</strong> The remaining 5% is volcanic, landslide, wildfire and biological hazards.</p>
              </div>
            </div>
            <div className="gar-tablewrap">
              <table className="gar-stack">
                <caption className="sr">The five costliest hazards: share of losses, direction and what the report notes</caption>
                <thead>
                  <tr><th scope="col">Hazard</th><th scope="col" className="r">Share</th><th scope="col">Direction</th><th scope="col">What the report notes</th></tr>
                </thead>
                <tbody>
                  {BIG_FIVE.map((h) => (
                    <tr key={h.name}>
                      <th scope="row">{h.name}</th>
                      <td className="num r"><span className="gar-stack__mobile-label" aria-hidden="true">Share</span>{" "}{h.share}%</td>
                      <td className="status"><span className="gar-stack__mobile-label" aria-hidden="true">Direction</span>{" "}{h.status}</td>
                      <td style={{ maxWidth: "46rem" }}>{h.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="spirals" aria-labelledby="spirals-h" hidden={visible("spirals")}>
        <div className="wrap">
          <Head id="spirals-h" label="Chapter 6" title="Three spirals feed each other">
            Each loop pushes losses onto the next. The report&rsquo;s way out is a breaker for each, all pointing at integrated risk financing.
          </Head>
          <div className="gar-spiral-intro">
            <SpiralSystem />
            <div>
              <h3 className="sub">How the loops connect</h3>
              <p>{SPIRAL_NOTE}</p>
            </div>
          </div>
          <details className="gar-spiral-register">
            <summary><span>Read the full three-spiral register</span></summary>
            <div>
            {SPIRALS.map((s) => (
              <article key={s.n} className="gar-spiral">
                <span className="gar-spiral__n num" aria-hidden="true">{s.n}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p className="gar-spiral__sub">{s.sub}</p>
                  <p className="gar-spiral__body">{s.driver}</p>
                  <ul>{s.symptoms.map((x) => <li key={x}>{x}</li>)}</ul>
                  <p className="note">{s.consequence}</p>
                </div>
                <div className="gar-spiral__break">
                  <h4>The breaker</h4>
                  <p>{s.breaker}</p>
                  <p><a href={`#area-${s.action}`}>See action area {s.action}</a></p>
                </div>
              </article>
            ))}
            </div>
          </details>
        </div>
      </section>

      <section className="gar-sec" id="gap" aria-labelledby="gap-h" hidden={visible("gap")}>
        <div className="wrap">
          <Head id="gap-h" label="Chapter 1" title="Deaths are falling; everything else is not">
            Of seven Sendai targets, two are on track. The people reached by disaster keep rising, and the poorest groups carry the most.
          </Head>
          <ul className="gar-trends">
            {TRENDS.map((t) => (
              <li key={t.label}>
                <span className="label">{t.label}</span>
                <span className="v num">{t.value}</span>
                <span className="note" style={{ margin: 0 }}>{t.note}</span>
              </li>
            ))}
          </ul>
          <div className="gar-tablewrap">
            <table>
              <caption>Sendai Framework targets, 2015-2023</caption>
              <thead>
                <tr><th scope="col">Target</th><th scope="col">Goal</th><th scope="col">Latest</th><th scope="col" className="r">Change</th><th scope="col">Status</th></tr>
              </thead>
              <tbody>
                {SENDAI_TARGETS.map((t) => (
                  <tr key={t.code}>
                    <th scope="row">{t.code}</th>
                    <td>{t.title}</td>
                    <td className="num">{t.metric}</td>
                    <td className="num r">{t.change}</td>
                    <td className={`status${t.status === "Off track" ? " status-off" : ""}`}>{t.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="gar-cols" style={{ marginTop: "3rem" }}>
            <div>
              <h3 className="sub" id="mortality-chart-h">Mortality per 100k, 2014-2023</h3>
              <BarChart
                labelledBy="mortality-chart-h"
                describedBy="mortality-chart-note"
                description="Mortality per 100,000 for LDCs, LLDCs and SIDS, with the global average marked."
                items={VULNERABLE.map((v) => ({ label: v.name, value: v.mortality, display: `${v.mortality.toFixed(2)} (${v.multiple})`, detail: `${v.full}, ${v.multiple} the global average` }))}
                max={3}
                ticks={[{ at: 0, label: "0" }, { at: 1, label: "1" }, { at: 2, label: "2" }, { at: 3, label: "3" }]}
                marker={GLOBAL_MORTALITY}
                wideValues
              />
              <p className="note" id="mortality-chart-note">The red line is the global average, {GLOBAL_MORTALITY} per 100k. LDCs are least developed countries, LLDCs landlocked developing countries, SIDS small island developing states.</p>
            </div>
            <div>
              <h3 className="sub" id="coverage-chart-h">Early-warning coverage, 2023</h3>
              <BarChart
                labelledBy="coverage-chart-h"
                describedBy="coverage-chart-note"
                description="Share of countries with multi-hazard early warning systems in 2023."
                items={MHEWS.map((m) => ({ label: m.group, value: m.covered, display: `${m.covered}%`, highlight: m.covered < 50 }))}
                max={100}
                ticks={[{ at: 0, label: "0%" }, { at: 50, label: "50%" }, { at: 100, label: "100%" }]}
              />
              <p className="note" id="coverage-chart-note">Share of countries with multi-hazard early warning systems. Bars start at zero out of 100%; red marks groups below half.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="economics" aria-labelledby="eco-h" hidden={visible("economics")}>
        <div className="wrap">
          <Head id="eco-h" label="Chapters 5 and 6" title="Doing nothing costs a fifth of income">
            Global income falls 19% by 2050 under current trends, and every dollar spent on resilience returns two to ten.
          </Head>
          <div className="gar-cols">
            <div>
              <h3 className="sub" id="income-chart-h">Income decline by 2050, by region</h3>
              <BarChart
                labelledBy="income-chart-h"
                describedBy="income-chart-note"
                description="Projected income decline by region in 2050. Bars extend right as the decline increases."
                items={INCOME_2050.regions.map((r, index) => ({ label: r.name, value: r.pct, display: `−${r.pct}%`, screenValue: `minus ${r.pct}%`, highlight: index < 2 }))}
                max={25}
                ticks={[{ at: 0, label: "0%" }, { at: 10, label: "−10%" }, { at: 20, label: "−20%" }]}
                longLabels
              />
              <p className="note" id="income-chart-note">{INCOME_2050.note}</p>
            </div>
            <div>
              <h3 className="sub" id="benefit-chart-h">Benefit-cost ratio of resilience</h3>
              <BarChart
                labelledBy="benefit-chart-h"
                describedBy="benefit-chart-note"
                description="Benefit-cost ratios for five types of resilience investment."
                items={BCR.map((b, index) => ({ label: b.name, value: b.ratio, display: `${b.ratio.toFixed(1)}:1`, highlight: index === 0 }))}
                max={14}
                ticks={[{ at: 0, label: "0:1" }, { at: 7, label: "7:1" }, { at: 14, label: "14:1" }]}
                longLabels
              />
              <p className="note" id="benefit-chart-note">Dollars returned for each dollar spent. Bars start at zero.</p>
            </div>
          </div>
          <div className="gar-callout">
            <p>The arithmetic of prevention: every dollar spent before a disaster returns two to ten, and storms in sub-Saharan Africa return thirteen. The economics and the ethics point the same way.</p>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="money" aria-labelledby="money-h" hidden={visible("money")}>
        <div className="wrap">
          <Head id="money-h" label="Chapter 6" title="One cent in every hundred">
            Benefit-cost ratios of 2:1 to 10:1 and higher are on the table, yet the financial system still funds cleanup, not preparation.
          </Head>
          <div className="gar-money">
            <div>
              <div className="gar-grid100" role="img" aria-label="A grid of one hundred squares. One is highlighted: the 1% of development aid tagged as disaster risk reduction.">
                {Array.from({ length: 100 }, (_, i) => <i key={i} className={i === 0 ? "on" : undefined} />)}
              </div>
              <p className="note">Each square is 1% of development aid (ODA). The red one is tagged as disaster risk reduction. The other ninety-nine go elsewhere.</p>
            </div>
            <dl>
              <dt>Development aid tagged as DRR</dt>
              <dd className="num">1%</dd>
              <dt>Humanitarian aid for prevention</dt>
              <dd className="num">3.3%<small>Down from 3.6%. Response and recovery take everything else.</small></dd>
              <dt>Countries with dedicated DRR finance, 2023</dt>
              <dd className="num">17<small>Of every country exposed to rising disaster losses.</small></dd>
            </dl>
          </div>
          <div className="gar-callout">
            <p>The case for redirection: inaction costs $2.3T a year. Resilience returns 2:1 to 10:1 and up to 13:1 in the best cases. The money exists; it is pointed the wrong way.</p>
            <a className="gar-btn" href="#actions">See the six action areas</a>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="actions" aria-labelledby="actions-h" hidden={visible("actions")}>
        <div className="wrap">
          <Head id="actions-h" label="Chapter 7" title="Six ways to break the cycle">
            The report closes with six strategic action areas. Pick a role for its first moves, or open any area for its actions and lead actors.
          </Head>
          <ActionPlan />
        </div>
      </section>

      <nav className="gar-chapter-page" aria-label="Chapter pagination">
        <div className="wrap">
          <div>
            {previous ? <a href={`#${previous.id}`}>
              <span className="gar-chapter-page__direction">Previous chapter</span>
              <span className="gar-chapter-page__button"><span aria-hidden="true">←</span>{previous.label}</span>
            </a> : <span className="gar-chapter-page__start">Start of report</span>}
          </div>
          <span className="num">{String(current + 1).padStart(2, "0")} / {String(SECTIONS.length).padStart(2, "0")}</span>
          <div>
            {next ? <a href={`#${next.id}`}>
              <span className="gar-chapter-page__direction">Next chapter</span>
              <span className="gar-chapter-page__button">{next.label}<span aria-hidden="true">→</span></span>
            </a> : <span className="gar-chapter-page__end">Action summary</span>}
          </div>
        </div>
      </nav>
    </>
  );
}
