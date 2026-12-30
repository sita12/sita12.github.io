import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { hpCards, hpResults, hpSteps, vin } from "../data.js";
import { Reveal, SplitHeading, ease } from "./Ui.jsx";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function Simulator() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const reduce = useReducedMotion();
  const [typed, setTyped] = useState("");
  const [stage, setStage] = useState(-1);
  const [rows, setRows] = useState(0);
  const [running, setRunning] = useState(false);
  const runId = useRef(0);

  const run = useCallback(async () => {
    const id = ++runId.current;
    const alive = () => id === runId.current;
    setRunning(true); setRows(0); setStage(-1); setTyped("");
    if (reduce) { setTyped(vin.sample); setStage(hpSteps.length); setRows(hpResults.length); setRunning(false); return; }
    for (let i = 1; i <= vin.sample.length; i++) { if (!alive()) return; setTyped(vin.sample.slice(0, i)); await wait(45); }
    for (let s = 0; s < hpSteps.length; s++) { if (!alive()) return; setStage(s); await wait(620); }
    setStage(hpSteps.length);
    for (let r = 1; r <= hpResults.length; r++) { if (!alive()) return; setRows(r); await wait(260); }
    if (alive()) setRunning(false);
  }, [reduce]);

  useEffect(() => { if (inView) run(); return () => { runId.current++; }; }, [inView, run]);

  return (
    <Reveal className="sim glass" as="figure">
      <figcaption className="arch-cap">
        <span className="label">price and stock request</span> event-driven on AWS, results pushed live
        <span className="toy-note">Illustration: dealers and prices are made up.</span>
      </figcaption>

      <div className="sim-top" ref={ref}>
        <div className="sim-input" aria-label="VIN sent by the DMS">
          <span className="label">VIN</span>
          <span className="mono vin-typed">{typed}<span className="caret" aria-hidden="true" /></span>
          <span className="sim-part">part: brake pads, front</span>
        </div>
        <button type="button" className="btn btn-small" onClick={run} disabled={running}>
          {running ? "Running…" : "Run a price request"}
        </button>
      </div>

      <ol className="steps">
        {hpSteps.map((s, i) => (
          <li key={s.n} className={i === stage ? "now" : i < stage ? "done" : ""}>
            <span className="step-n">{i < stage ? "✓" : s.n}</span>
            <b>{s.h}</b>
            <small>{s.p}</small>
            {i === stage && <motion.span layoutId="step-glow" className="node-glow" transition={{ type: "spring", stiffness: 260, damping: 28 }} />}
          </li>
        ))}
      </ol>
      <div className="drop-track" aria-hidden="true">
        <motion.span
          className="drop"
          animate={{ left: `${(Math.max(0, Math.min(stage, hpSteps.length - 1)) + 0.5) / hpSteps.length * 100}%`, opacity: stage < 0 ? 0 : 1 }}
          transition={{ duration: 0.55, ease }}
        />
      </div>

      <div className="results" aria-live="polite">
        <div className="results-head" aria-hidden="true">
          <span>Dealer</span><span>Source</span><span>Type</span><span>Price</span><span>Stock</span>
        </div>
        <AnimatePresence initial={false}>
          {hpResults.slice(0, rows).map((r) => (
            <motion.div key={r.dealer} className="result" initial={{ opacity: 0, y: 14, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease }}>
              <span className="r-dealer">{r.dealer}</span>
              <span className={`tag ${r.kind === "API" ? "tag-live" : ""}`}>{r.kind === "API" ? "API · live" : "Catalogue · DB"}</span>
              <span>{r.type}</span>
              <span className="mono">{r.price}</span>
              <span className={r.stock === "In stock" ? "ok" : "warn"}>{r.stock}</span>
            </motion.div>
          ))}
        </AnimatePresence>
        {rows === 0 && <p className="results-empty">Results arrive here through Pusher as each dealer answers.</p>}
      </div>
    </Reveal>
  );
}

export function HelloParts() {
  return (
    <section className="section wrap" id="helloparts" data-zone="HelloParts">
      <div className="section-head">
        <p className="kicker">Gogroup · Nov 2022 – Oct 2025</p>
        <SplitHeading parts={[{ t: "HelloParts," }, { t: "VIN to delivery", em: true }]} />
        <Reveal as="p" className="section-sub">
          A parts catalog and ordering platform connecting workshops, DMS systems, insurance partners and more than 20 dealers.{" "}
          <a className="inline-link" href="https://helloparts.com/" target="_blank" rel="noopener noreferrer">Visit helloparts.com ↗</a>
        </Reveal>
      </div>
      <Simulator />
      <div className="hp-grid">
        {hpCards.map((c, i) => (
          <Reveal key={c.h} className="hp-card glass" delay={i * 0.07}>
            <span className="hp-num mono">0{i + 1}</span>
            <h3>{c.h}</h3>
            <p>{c.p}</p>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
