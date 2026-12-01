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
    const hash = `#area-${n}`;
    if (window.location.hash !== hash) window.history.pushState(null, "", hash);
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
      const m = /^#area-([1-6])$/.exec(window.location.hash);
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
        <div className="gar-flow__canvas" tabIndex={0} role="region" aria-label="Interactive chapter six action-system map, horizontally scrollable on narrow screens">
          <svg viewBox="0 0 1040 430" role="img" aria-labelledby="flow-map-title flow-map-desc">
            <title id="flow-map-title">Six action areas in one operating system</title>
            <desc id="flow-map-desc">Risk information informs public rules. Public rules connect to risk transfer, private investment, and anticipatory action. Those mechanisms feed international financial mechanisms.</desc>
            <defs>
              <marker id="flow-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 Z" />
              </marker>
            </defs>
            <text className="gar-flow__lane" x="45" y="24">Evidence</text>
            <text className="gar-flow__lane" x="290" y="24">Public rules</text>
            <text className="gar-flow__lane" x="580" y="24">Mechanisms</text>
            <text className="gar-flow__lane" x="840" y="24">Scale</text>
            <path className="gar-flow__edge" d="M230 215 H280" />
            <path className="gar-flow__edge" d="M480 215 H530 V88 H560" />
            <path className="gar-flow__edge" d="M480 215 H560" />
            <path className="gar-flow__edge" d="M480 215 H530 V342 H560" />
            <path className="gar-flow__edge" d="M760 88 H790 V215 H820" />
            <path className="gar-flow__edge" d="M760 215 H820" />
            <path className="gar-flow__edge" d="M760 342 H790 V215 H820" />
            {[
              { n: 1, x: 30, y: 165, title: "Democratize", line2: "risk understanding" },
              { n: 2, x: 280, y: 165, title: "Break the", line2: "risk-creation cycle" },
              { n: 3, x: 560, y: 38, title: "Innovate risk transfer", line2: "and insurance" },
              { n: 4, x: 560, y: 165, title: "Make the", line2: "business case" },
              { n: 5, x: 560, y: 292, title: "Anticipate shocks;", line2: "reduce need" },
              { n: 6, x: 820, y: 165, title: "Leverage international", line2: "financial mechanisms" },
            ].map((node) => (
              <a key={node.n} href={`#area-${node.n}`} onClick={(e) => {
                if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                goTo(node.n);
              }} aria-label={`${node.n}. ${ACTION_AREAS[node.n - 1].title}`}>
                <rect className="gar-flow__node" x={node.x} y={node.y} width="200" height="100" />
                <text className="gar-flow__n" x={node.x + 14} y={node.y + 23}>{String(node.n).padStart(2, "0")}</text>
                <text className="gar-flow__title" x={node.x + 14} y={node.y + 55}><tspan x={node.x + 14}>{node.title}</tspan><tspan x={node.x + 14} dy="20">{node.line2}</tspan></text>
              </a>
            ))}
          </svg>
        </div>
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
          <h4 className="label" style={{ marginBottom: "0.4rem" }}>First moves</h4>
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
