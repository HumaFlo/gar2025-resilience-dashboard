"use client";

import { useEffect, useRef, useState } from "react";
import { ACTION_AREAS, PLAYBOOKS } from "@/lib/gar-content";

export default function ActionPlan() {
  const [role, setRole] = useState<string>(PLAYBOOKS[0].id);
  const [open, setOpen] = useState<ReadonlySet<number>>(new Set());
  const [target, setTarget] = useState<number | null>(null);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const pb = PLAYBOOKS.find((p) => p.id === role) ?? PLAYBOOKS[0];

  const toggle = (n: number) =>
    setOpen((s) => {
      const next = new Set(s);
      if (next.has(n)) next.delete(n);
      else next.add(n);
      return next;
    });

  const goTo = (n: number) => {
    setOpen((s) => new Set(s).add(n));
    setTarget(n);
    requestAnimationFrame(() => {
      const el = document.getElementById(`area-${n}`);
      el?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
      document.getElementById(`area-btn-${n}`)?.focus({ preventScroll: true });
    });
  };

  useEffect(() => {
    const sync = () => {
      const m = /^#area-(\d)$/.exec(window.location.hash);
      if (!m) return;
      const n = Number(m[1]);
      setOpen((s) => new Set(s).add(n));
      setTarget(n);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const onKey = (e: React.KeyboardEvent, i: number) => {
    const last = PLAYBOOKS.length - 1;
    const next = e.key === "ArrowRight" ? (i === last ? 0 : i + 1) : e.key === "ArrowLeft" ? (i === 0 ? last : i - 1) : e.key === "Home" ? 0 : e.key === "End" ? last : -1;
    if (next < 0) return;
    e.preventDefault();
    setRole(PLAYBOOKS[next].id);
    tabs.current[next]?.focus();
  };

  return (
    <>
      <figure className="gar-flow">
        <figcaption>
          <div>
            <h3>How the action areas connect</h3>
          </div>
          <p>The report’s six areas form one operating system, not six separate projects. Select a node to trace its actions, lead actors and dependencies.</p>
        </figcaption>
        <ol>
          <li><a href="#area-1" onClick={(e) => { e.preventDefault(); goTo(1); }}><span className="n">01</span><strong>Understand risk</strong><span>Connect hazard, exposure and vulnerability into usable local information.</span><small>Action area 1</small></a></li>
          <li className="gar-flow__link" aria-hidden="true" />
          <li><a href="#area-2" onClick={(e) => { e.preventDefault(); goTo(2); }}><span className="n">02</span><strong>Change public rules</strong><span>Tag spending, set standards and stop financing new risk.</span><small>Action area 2</small></a></li>
          <li className="gar-flow__link" aria-hidden="true" />
          <li><a href="#area-3" onClick={(e) => { e.preventDefault(); goTo(3); }}><span className="n">03 / 05</span><strong>Share residual risk</strong><span>Use insurance, anticipatory action and social protection where prevention cannot remove exposure.</span><small>Action areas 3 and 5</small></a></li>
          <li className="gar-flow__link" aria-hidden="true" />
          <li><a href="#area-6" onClick={(e) => { e.preventDefault(); goTo(6); }}><span className="n">04 / 06</span><strong>Move capital</strong><span>Co-finance resilient investment and embed protection in international finance.</span><small>Action areas 4 and 6</small></a></li>
        </ol>
      </figure>

      <h3 className="sub" style={{ fontSize: "var(--gar-step-2)" }}>Playbooks by role</h3>
      <p className="note" style={{ marginBottom: "1rem" }}>Choose who you are. Each playbook names the first moves and the action areas that back them.</p>
      <div className="gar-roles" role="tablist" aria-label="Playbook role">
        {PLAYBOOKS.map((p, i) => (
          <button
            key={p.id}
            ref={(el) => { tabs.current[i] = el; }}
            role="tab"
            id={`tab-${p.id}`}
            aria-selected={role === p.id}
            aria-controls={`panel-${p.id}`}
            tabIndex={role === p.id ? 0 : -1}
            onClick={() => setRole(p.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {p.role}
          </button>
        ))}
      </div>
      <div className="gar-play" role="tabpanel" id={`panel-${pb.id}`} aria-labelledby={`tab-${pb.id}`}>
        <div>
          <h3>{pb.role}</h3>
          <p style={{ marginTop: "0.5rem" }}>Primary concern: {pb.concern}.</p>
          <ul className="gar-play__stats">
            {pb.stats.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
        <div>
          <h4 className="label" style={{ fontFamily: "var(--gar-font-head)", marginBottom: "0.4rem" }}>First moves</h4>
          <ol>
            {pb.moves.map((m) => <li key={m}>{m}</li>)}
          </ol>
          <div className="gar-chips">
            <span className="label">Backed by action areas</span>
            {pb.areas.map((n) => (
              <button key={n} type="button" className="gar-chip" aria-label={`${n}. ${ACTION_AREAS[n - 1].title}`} onClick={() => goTo(n)}>
                {n}. {({ 2: "Stop creating risk", 3: "Risk transfer and insurance", 6: "International finance" } as Record<number, string>)[n] ?? ACTION_AREAS[n - 1].title}
              </button>
            ))}
          </div>
        </div>
      </div>

      <h3 className="sub" style={{ fontSize: "var(--gar-step-2)", marginTop: "3.5rem" }}>Six action areas</h3>
      <div className="gar-acc">
        {ACTION_AREAS.map((a) => {
          const isOpen = open.has(a.n);
          return (
            <div key={a.n} className="gar-acc__item" id={`area-${a.n}`} data-target={target === a.n && isOpen ? "true" : undefined}>
              <h3>
                <button
                  type="button"
                  id={`area-btn-${a.n}`}
                  className="gar-acc__btn"
                  aria-expanded={isOpen}
                  aria-controls={`area-panel-${a.n}`}
                  onClick={() => toggle(a.n)}
                >
                  <span className="n">0{a.n}</span>
                  <span className="t">{a.title}</span>
                  <span className="x" aria-hidden="true">{isOpen ? "−" : "+"}</span>
                </button>
              </h3>
              <div className="gar-acc__panel" id={`area-panel-${a.n}`} role="region" aria-labelledby={`area-btn-${a.n}`} hidden={!isOpen}>
                <p>{a.summary}</p>
                <ul>{a.actions.map((x) => <li key={x}>{x}</li>)}</ul>
                <p className="gar-acc__leads"><b>Lead actors.</b> {a.leads}</p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
