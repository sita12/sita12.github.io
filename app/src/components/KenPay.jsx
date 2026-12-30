import { motion } from "framer-motion";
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
  return (
    <Reveal className="arch glass" as="figure">
      <figcaption className="arch-cap">
        <span className="label">production architecture</span> AWS, custom VPC <code>dpay-vpc</code>
      </figcaption>

      <div className="arch-grid">
        {arch.columns.map((col, ci) => (
          <div key={col.title} className="arch-cell" style={{ display: "contents" }}>
            {ci > 0 && <Pipe />}
            <div className={`arch-col ${col.wide ? "arch-col-wide" : ""}`}>
              <p className="arch-title">{col.title} {col.code && <code>{col.code}</code>}</p>
              <div className={col.wide ? "svc-grid" : "arch-stack"}>
                {col.nodes.map((n) => <Node key={n.id} n={n} state="" />)}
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
