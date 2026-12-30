import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { arch } from "../data.js";
import { Reveal, SplitHeading, ease } from "./Ui.jsx";

function Pipe() {
  return <div className="pipe-h" aria-hidden="true"><i /></div>;
}

function Node({ n, state }) {
  return (
    <motion.div
      className={`node ${n.tone ? `node-${n.tone}` : ""} ${n.mono ? "node-mono" : ""} ${state}`}
      animate={state === "now" ? { scale: 1.04 } : { scale: 1 }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    >
      {state === "now" && <motion.span layoutId="arch-glow" className="node-glow" transition={{ type: "spring", stiffness: 260, damping: 28 }} />}
      <span className="node-name">{n.name}</span>
      {n.sub && <small>{n.sub}</small>}
    </motion.div>
  );
}

function Architecture() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-15% 0px" });
  const reduce = useReducedMotion();
  const [traceId, setTraceId] = useState(arch.traces[0].id);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const trace = arch.traces.find((t) => t.id === traceId);

  useEffect(() => {
    if (!inView || !playing || reduce) return;
    const t = setInterval(() => setStep((s) => (s + 1) % (trace.steps.length + 1)), 1500);
    return () => clearInterval(t);
  }, [inView, playing, reduce, trace]);

  const pick = (id) => { setTraceId(id); setStep(0); setPlaying(true); };
  const current = trace.steps[Math.min(step, trace.steps.length - 1)];
  const visited = new Set(trace.steps.slice(0, step).map((s) => s.node));
  const stateOf = (id) => (step < trace.steps.length && current.node === id ? "now" : visited.has(id) ? "seen" : "");

  return (
    <Reveal className="arch glass" as="figure">
      <figcaption className="arch-cap">
        <span className="label">production architecture</span> AWS, custom VPC <code>dpay-vpc</code>
      </figcaption>

      <div className="trace-bar">
        <div className="seg-tabs" role="tablist" aria-label="Trace a request">
          {arch.traces.map((t) => (
            <button key={t.id} role="tab" type="button" aria-selected={t.id === traceId} className={t.id === traceId ? "on" : ""} onClick={() => pick(t.id)}>
              {t.id === traceId && <motion.span layoutId="trace-tab" className="seg-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span>Trace: {t.label}</span>
            </button>
          ))}
        </div>
        <div className="trace-controls">
          <button type="button" className="icon-btn" onClick={() => setStep((s) => Math.max(0, s - 1))} aria-label="Previous step">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>
          </button>
          <button type="button" className="icon-btn" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause the trace" : "Play the trace"}>
            {playing
              ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>
              : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" /></svg>}
          </button>
          <button type="button" className="icon-btn" onClick={() => setStep((s) => Math.min(trace.steps.length, s + 1))} aria-label="Next step">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg>
          </button>
        </div>
      </div>

      <div className="trace-caption" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p key={`${traceId}-${step}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25, ease }}>
            {step < trace.steps.length
              ? <><span className="mono step-count">{String(step + 1).padStart(2, "0")}/{String(trace.steps.length).padStart(2, "0")}</span>{current.text}</>
              : <><span className="mono step-count">done</span>That's the whole path. Pick another trace or let it loop.</>}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className="arch-grid" ref={ref}>
        {arch.columns.map((col, ci) => (
          <div key={col.title} className="arch-cell" style={{ display: "contents" }}>
            {ci > 0 && <Pipe />}
            <div className={`arch-col ${col.wide ? "arch-col-wide" : ""}`}>
              <p className="arch-title">{col.title} {col.code && <code>{col.code}</code>}</p>
              <div className={col.wide ? "svc-grid" : "arch-stack"}>
                {col.nodes.map((n) => <Node key={n.id} n={n} state={stateOf(n.id)} />)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Reveal>
  );
}

function Lines({ title, rows, delay }) {
  return (
    <Reveal delay={delay}>
      <h3 className="list-title">{title}</h3>
      <ul className="ticks">
        {rows.map(([a, b, c], i) => (
          <motion.li key={i} initial={{ opacity: 0, x: -14 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.1 + i * 0.06, duration: 0.5, ease }}>
            {a} <b>{b}</b>{c}
          </motion.li>
        ))}
      </ul>
    </Reveal>
  );
}

export function KenPay() {
  return (
    <section className="section wrap" id="kenpay" data-zone="KenPay">
      <div className="section-head">
        <p className="kicker">Now · DeerX · Jan 2026 – Present</p>
        <SplitHeading parts={[{ t: "KenPay," }, { t: "end to end", em: true }]} />
        <Reveal as="p" className="section-sub">
          A US points wallet and payments platform. I set up its production architecture on AWS and built much of the payments
          backend. <a className="inline-link" href="https://kenpay.co" target="_blank" rel="noopener noreferrer">Visit kenpay.co ↗</a>
        </Reveal>
      </div>
      <Architecture />
      <div className="two-lists">
        <Lines title="Infrastructure I set up" rows={arch.infra} delay={0} />
        <Lines title="Payments backend I built" rows={arch.payments} delay={0.08} />
      </div>
    </section>
  );
}
