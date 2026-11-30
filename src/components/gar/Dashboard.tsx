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

function Head({ label, title, children }: { label: string; title: string; children: React.ReactNode }) {
  return (
    <div className="gar-sec__head">
      <div>
        <span className="label">{label}</span>
        <h2>{title}</h2>
      </div>
      <p>{children}</p>
    </div>
  );
}

export default function Dashboard() {
  const [chapter, setChapter] = useState<string>("costs");
  const [chapterReady, setChapterReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      const id = window.location.hash.replace("#", "");
      const next = SECTIONS.some((s) => s.id === id) ? id : "costs";
      setChapter(next);
      setChapterReady(true);
      if (id) requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
    };
    queueMicrotask(sync);
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const visible = (id: string) => chapterReady && chapter !== id;
  const current = SECTIONS.findIndex((s) => s.id === chapter);
  const previous = current > 0 ? SECTIONS[current - 1] : null;
  const next = current < SECTIONS.length - 1 ? SECTIONS[current + 1] : null;

  return (
    <>
      <section className="gar-hero" aria-labelledby="hero-h">
        <div className="wrap gar-hero__grid">
          <div>
            <h1 id="hero-h">Disasters cost $2.3T a year.</h1>
            <p className="gar-hero__lede">Ledgers record $202B. GAR 2025 maps the rest, and why prevention pays.</p>
            <div className="gar-actions">
              <a className="gar-btn" href="#costs">See the true cost</a>
              <Link className="gar-link" href="/atlas/">Open the risk atlas</Link>
            </div>
          </div>
          <figure className="gar-figure">
            <div className="gar-figure__img">
              <img src={`${BASE}/images/iceberg.jpg`} width={2048} height={1614} alt="An iceberg photographed at the waterline: a small tip above the surface and a far larger mass below." fetchPriority="high" />
              <span className="gar-figure__line" aria-hidden="true" />
            </div>
            <figcaption>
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
          <Head label="The visible tip" title="What ledgers miss is eleven times what they record">
            The $2.1T below the waterline is health, livelihoods, nature, displacement and broken supply chains. None of it reaches an official loss ledger.
          </Head>
          <div className="gar-cols">
            <div>
              <h3 className="sub" id="costs-h">What sits below the waterline</h3>
              <ul className="gar-bars">
                {ICEBERG.breakdown.map((b) => (
                  <li key={b.name} className="gar-bar">
                    <span className="gar-bar__name">{b.name}</span>
                    <span className="gar-bar__track" role="img" aria-label={`${usd(b.usd)}, ${b.share} of the true cost`}>
                      <span className="gar-bar__fill" style={{ width: `${(b.usd / 600) * 100}%` }} />
                    </span>
                    <span className="gar-bar__val num">{usd(b.usd)}</span>
                  </li>
                ))}
              </ul>
              <p className="note">Dollars a year. Shares of the true cost: 25.7%, 24.3%, 20.5%, 18.1% and 11.4%, in the order shown.</p>
            </div>
            <div>
              <h3 className="sub">The recorded bill on a $2.3T ruler</h3>
              <div className="gar-scale" role="img" aria-label="A ruler from $0 to $2.3 trillion. Recorded losses of $202 billion sit near the start. A comparison marker, the euro crisis trigger, sits at about $300 billion. The true annual cost, $2.3 trillion, sits at the far end.">
                <div className="gar-scale__axis">
                  <span className="gar-scale__fill" style={{ width: pos(202) }} />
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
              <p className="note">The Greek debt that triggered the euro crisis was about $300B, a comparison for scale and not a GAR figure. The true annual cost is nearly eight times that, and 91% of it never reaches an official ledger.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="hazards" aria-labelledby="hazards-h" hidden={visible("hazards")}>
        <div className="wrap">
          <Head label="Chapter 4" title="Five hazards drive 95% of losses">
            Costs per decade have roughly tripled. Storms, floods and earthquakes carry most of the bill; heat is the smallest line and the fastest to grow.
          </Head>
          <div className="gar-cols gar-cols--7-5">
            <div>
              <h3 className="sub" id="hazards-h">Direct disaster cost by decade</h3>
              <ul className="gar-decades" aria-label="Approximate direct disaster cost per year, by decade, in billions of dollars">
                {DECADES.map((d) => (
                  <li key={d.label} style={{ display: "flex", alignItems: "flex-end" }}>
                    <span className="col" style={{ width: "100%", height: `${(d.usd / 250) * 100}%` }} />
                  </li>
                ))}
              </ul>
              <ul className="gar-decades-x">
                {DECADES.map((d) => (
                  <li key={d.label}>{d.label}<br /><span className="num">≈${d.usd}B</span></li>
                ))}
              </ul>
              <p className="note">Dollars a year, bars start at zero. Values are read from the chart in the earlier dashboard, so treat them as approximate; the report states $70-80B a year through the 1970s to 1990s, $180-200B in 2001-2020, and $235B in the current window.</p>
            </div>
            <div>
              <h3 className="sub">Losses, 1970-2023</h3>
              <ul className="gar-bars">
                {BIG_FIVE.map((h) => (
                  <li key={h.name} className="gar-bar" data-hot={h.name === "Storms"}>
                    <span className="gar-bar__name">{h.name}</span>
                    <span className="gar-bar__track" role="img" aria-label={`${usd(h.usd)}, ${h.share}% of losses`}>
                      <span className="gar-bar__fill" style={{ width: `${(h.usd / 3000) * 100}%` }} />
                    </span>
                    <span className="gar-bar__val num">{usd(h.usd)}</span>
                  </li>
                ))}
              </ul>
              <p className="note">The remaining 5% is volcanic, landslide, wildfire and biological hazards.</p>
            </div>
          </div>
          <div className="gar-tablewrap" style={{ marginTop: "2.5rem" }}>
            <table className="gar-stack">
              <caption className="sr">The five costliest hazards: share of losses, direction and what the report notes</caption>
              <thead>
                <tr><th scope="col">Hazard</th><th scope="col" className="r">Share</th><th scope="col">Direction</th><th scope="col">What the report notes</th></tr>
              </thead>
              <tbody>
                {BIG_FIVE.map((h) => (
                  <tr key={h.name}>
                    <th scope="row">{h.name}</th>
                    <td className="num r">{h.share}%</td>
                    <td className="status">{h.status}</td>
                    <td style={{ maxWidth: "46rem" }}>{h.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="spirals" aria-labelledby="spirals-h" hidden={visible("spirals")}>
        <div className="wrap">
          <Head label="Chapter 6" title="Three spirals feed each other">
            Each loop pushes losses onto the next. The report&rsquo;s way out is a breaker for each, all pointing at integrated risk financing.
          </Head>
          <div className="gar-cols" style={{ alignItems: "center", marginBottom: "2.5rem" }}>
            <svg className="gar-loop" viewBox="0 0 400 340" role="img" aria-labelledby="loop-t">
              <title id="loop-t">Three spirals in a loop: risk creation leads to risk transfer failure, which leads to repeated response, which feeds risk creation again.</title>
              <defs>
                <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                  <path className="head" d="M0 0L10 5L0 10z" />
                </marker>
              </defs>
              <path className="arc" d="M150 86 L92 266" markerEnd="url(#arr)" />
              <path className="arc" d="M168 300 L230 300" markerEnd="url(#arr)" />
              <path className="arc" d="M310 266 L250 88" markerEnd="url(#arr)" />
              <g>
                <rect className="node" x="115" y="20" width="170" height="64" />
                <text className="n" x="130" y="48">1</text><text x="130" y="68">Risk creation</text>
                <rect className="node" x="10" y="268" width="158" height="64" />
                <text className="n" x="24" y="296">2</text><text x="24" y="316">Risk transfer</text>
                <rect className="node" x="232" y="268" width="158" height="64" />
                <text className="n" x="246" y="296">3</text><text x="246" y="316">Response repeat</text>
              </g>
            </svg>
            <div>
              <h3 className="sub" id="spirals-h">How the loops connect</h3>
              <p>{SPIRAL_NOTE}</p>
            </div>
          </div>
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
        </div>
      </section>

      <section className="gar-sec" id="gap" aria-labelledby="gap-h" hidden={visible("gap")}>
        <div className="wrap">
          <Head label="Chapter 1" title="Deaths are falling; everything else is not">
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
              <caption id="gap-h">Sendai Framework targets, 2015-2023</caption>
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
              <h3 className="sub">Mortality per 100k, 2014-2023</h3>
              <ul className="gar-bars">
                {VULNERABLE.map((v) => (
                  <li key={v.name} className="gar-bar">
                    <span className="gar-bar__name" title={v.full}>{v.name} <span className="label">{v.multiple}</span></span>
                    <span className="gar-bar__track" role="img" aria-label={`${v.mortality} per 100k, ${v.multiple} the global average`}>
                      <span className="gar-bar__fill" style={{ width: `${(v.mortality / 3) * 100}%` }} />
                      <span className="gar-bar__mark" style={{ left: `${(GLOBAL_MORTALITY / 3) * 100}%` }} />
                    </span>
                    <span className="gar-bar__val num">{v.mortality.toFixed(2)}</span>
                  </li>
                ))}
              </ul>
              <p className="note">The red line is the global average, {GLOBAL_MORTALITY} per 100k. LDCs are least developed countries, LLDCs landlocked developing countries, SIDS small island developing states.</p>
            </div>
            <div>
              <h3 className="sub">Early-warning coverage, 2023</h3>
              <ul className="gar-bars">
                {MHEWS.map((m) => (
                  <li key={m.group} className="gar-bar" data-hot={m.covered < 50}>
                    <span className="gar-bar__name">{m.group}</span>
                    <span className="gar-bar__track" role="img" aria-label={`${m.covered}% covered`}>
                      <span className="gar-bar__fill" style={{ width: `${m.covered}%` }} />
                    </span>
                    <span className="gar-bar__val num">{m.covered}%</span>
                  </li>
                ))}
              </ul>
              <p className="note">Share of countries with multi-hazard early warning systems. Bars start at zero out of 100%; red marks groups below half.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="economics" aria-labelledby="eco-h" hidden={visible("economics")}>
        <div className="wrap">
          <Head label="Chapters 5 and 6" title="Doing nothing costs a fifth of income">
            Global income falls 19% by 2050 under current trends, and every dollar spent on resilience returns two to ten.
          </Head>
          <div className="gar-cols">
            <div>
              <h3 className="sub" id="eco-h">Income decline by 2050, by region</h3>
              <ul className="gar-bars">
                {INCOME_2050.regions.map((r) => (
                  <li key={r.name} className="gar-bar" data-hot={r.pct >= 20}>
                    <span className="gar-bar__name">{r.name}</span>
                    <span className="gar-bar__track" role="img" aria-label={`${r.pct}% decline`}>
                      <span className="gar-bar__fill" style={{ width: `${(r.pct / 25) * 100}%` }} />
                    </span>
                    <span className="gar-bar__val num">−{r.pct}%</span>
                  </li>
                ))}
              </ul>
              <p className="note">{INCOME_2050.note}</p>
            </div>
            <div>
              <h3 className="sub">Benefit-cost ratio of resilience</h3>
              <ul className="gar-bars">
                {BCR.map((b) => (
                  <li key={b.name} className="gar-bar" data-hot={b.ratio >= 13}>
                    <span className="gar-bar__name">{b.name}</span>
                    <span className="gar-bar__track" role="img" aria-label={`${b.ratio} to 1`}>
                      <span className="gar-bar__fill" style={{ width: `${(b.ratio / 14) * 100}%` }} />
                    </span>
                    <span className="gar-bar__val num">{b.ratio.toFixed(1)}:1</span>
                  </li>
                ))}
              </ul>
              <p className="note">Dollars returned for each dollar spent. Bars start at zero.</p>
            </div>
          </div>
          <div className="gar-callout">
            <p>The arithmetic of prevention: every dollar spent before a disaster returns two to ten, and storms in sub-Saharan Africa return thirteen. The economics and the ethics point the same way.</p>
          </div>
        </div>
      </section>

      <section className="gar-sec" id="money" aria-label="One cent in every hundred" hidden={visible("money")}>
        <div className="wrap">
          <Head label="Chapter 6" title="One cent in every hundred">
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
          <Head label="Chapter 7" title="Six ways to break the cycle">
            The report closes with six strategic action areas. Pick a role for its first moves, or open any area for its actions and lead actors.
          </Head>
          <h2 id="actions-h" className="sr">Action areas and playbooks</h2>
          <ActionPlan />
        </div>
      </section>

      <nav className="gar-chapter-page" aria-label="Chapter pagination">
        <div className="wrap">
          <div>
            {previous ? <a href={`#${previous.id}`}><span>Previous chapter</span>{previous.label}</a> : <span className="gar-chapter-page__start">Start of report</span>}
          </div>
          <span className="num">{String(current + 1).padStart(2, "0")} / {String(SECTIONS.length).padStart(2, "0")}</span>
          <div>
            {next ? <a href={`#${next.id}`}><span>Next chapter</span>{next.label}</a> : <span className="gar-chapter-page__end">Action summary</span>}
          </div>
        </div>
      </nav>
    </>
  );
}
