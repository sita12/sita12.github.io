import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { domains } from "../data.js";
import { Reveal, SplitHeading, ease } from "./Ui.jsx";

const icons = {
  automotive: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16" /><rect x="3" y="16" width="18" height="4" rx="1.5" /><circle cx="7.5" cy="20" r="1.5" /><circle cx="16.5" cy="20" r="1.5" /></svg>
  ),
  fintech: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="13" rx="3" /><path d="M2.5 10.5h19M6.5 15h4" /><path d="M8 6V4.5h8V6" /></svg>
  ),
};

/* ── Section ───────────────────────────────────────────────────────────── */
export function Domains() {
  const [tab, setTab] = useState("automotive");
  const d = domains[tab];
  return (
    <section className="section wrap" id="domains" data-zone="Domains">
      <div className="section-head">
        <p className="kicker">Domain knowledge</p>
        <SplitHeading parts={[{ t: "Two industries," }, { t: "known deeply", em: true }]} />
        <Reveal as="p" className="section-sub">Code is easier when you understand the business. These are the two I know from the inside.</Reveal>
      </div>

      <Reveal className="domain-switch" role="tablist" aria-label="Domains">
        {Object.entries(domains).filter(([k]) => k !== "also").map(([key, v]) => (
          <button key={key} role="tab" type="button" aria-selected={tab === key} className={tab === key ? "on" : ""} onClick={() => setTab(key)}>
            {tab === key && <motion.span layoutId="domain-pill" className="domain-pill" transition={{ type: "spring", stiffness: 300, damping: 30 }} />}
            <span className="domain-icon">{icons[key]}</span>
            <span className="domain-tab-text">
              <span className="label">{v.where}</span>
              <span className="domain-tab-title">{v.title}</span>
            </span>
          </button>
        ))}
      </Reveal>

      <div className="domain-body">
        <AnimatePresence mode="wait">
          <motion.div
            key={tab}
            className="domain-panel"
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } }, exit: { opacity: 0, y: -12, transition: { duration: 0.2 } } }}
          >
            <div className="domain-grid">
              {d.cards.map((c) => (
                <motion.article
                  key={c.h}
                  className="d-card glass"
                  variants={{ hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}
                  whileHover={{ y: -6 }}
                >
                  <h3>{c.h}</h3>
                  <p>{c.p}</p>
                  <ul className="chips">{c.chips.map((x) => <li className="chip" key={x}>{x}</li>)}</ul>
                </motion.article>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      <Reveal className="also">
        <p className="label">also worked in</p>
        <ul className="chips chips-lg">{domains.also.map((x) => <li className="chip" key={x}>{x}</li>)}</ul>
      </Reveal>
    </section>
  );
}
