import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { domains, journals, vin } from "../data.js";
import { Reveal, SplitHeading, ease } from "./Ui.jsx";

const icons = {
  automotive: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 16l1.5-5.5A2 2 0 0 1 8.4 9h7.2a2 2 0 0 1 1.9 1.5L19 16" /><rect x="3" y="16" width="18" height="4" rx="1.5" /><circle cx="7.5" cy="20" r="1.5" /><circle cx="16.5" cy="20" r="1.5" /></svg>
  ),
  fintech: (
    <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="13" rx="3" /><path d="M2.5 10.5h19M6.5 15h4" /><path d="M8 6V4.5h8V6" /></svg>
  ),
};

/* ── VIN decoder ───────────────────────────────────────────────────────── */
function VinDecoder() {
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "-20% 0px" });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [touched, setTouched] = useState(false);
  useEffect(() => {
    if (!inView || touched || reduce) return;
    const t = setInterval(() => setActive((a) => (a + 1) % vin.parts.length), 2400);
    return () => clearInterval(t);
  }, [inView, touched, reduce]);
  const part = vin.parts[active];
  return (
    <div className="toy" ref={ref}>
      <div className="toy-head">
        <p className="label">try it · decode a VIN</p>
        <p className="toy-note">Sample VIN, made up. Structure per ISO 3779.</p>
      </div>
      <div className="vin" role="group" aria-label="VIN segments">
        {vin.parts.map((p, i) => (
          <button
            key={p.name}
            type="button"
            className={`vin-seg ${i === active ? "on" : ""}`}
            onMouseEnter={() => { setTouched(true); setActive(i); }}
            onFocus={() => { setTouched(true); setActive(i); }}
            onClick={() => { setTouched(true); setActive(i); }}
            aria-pressed={i === active}
          >
            <span className="vin-chars">
              {Array.from(vin.sample.slice(p.from, p.to)).map((c, k) => <span key={k} className="vin-char">{c}</span>)}
            </span>
            <span className="vin-name">{p.name}</span>
            {i === active && <motion.span layoutId="vin-underline" className="vin-underline" transition={{ type: "spring", stiffness: 400, damping: 34 }} />}
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div
          key={part.name}
          className="vin-explain"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.3, ease }}
        >
          <strong>{part.label}</strong>
          <span className="mono pos">positions {part.from + 1}{part.to - part.from > 1 ? `–${part.to}` : ""}</span>
          <p>{part.note}</p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* ── Double-entry journal ──────────────────────────────────────────────── */
const money = (n) => (n ? `$${n.toFixed(2)}` : "");

function Ledger() {
  const [id, setId] = useState(journals[0].id);
  const j = journals.find((x) => x.id === id);
  const dr = j.rows.reduce((s, r) => s + r.dr, 0);
  const cr = j.rows.reduce((s, r) => s + r.cr, 0);
  return (
    <div className="toy">
      <div className="toy-head">
        <p className="label">try it · post a journal</p>
        <p className="toy-note">Example amounts. Every entry balances.</p>
      </div>
      <div className="seg-tabs" role="tablist" aria-label="Journal examples">
        {journals.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === id} className={x.id === id ? "on" : ""} onClick={() => setId(x.id)} type="button">
            {x.id === id && <motion.span layoutId="ledger-tab" className="seg-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
            <span>{x.label}</span>
          </button>
        ))}
      </div>
      <AnimatePresence mode="wait">
        <motion.div key={id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <p className="ledger-story">{j.story}</p>
          <table className="ledger">
            <thead><tr><th scope="col">Account</th><th scope="col">Debit</th><th scope="col">Credit</th></tr></thead>
            <tbody>
              {j.rows.map((r, i) => (
                <motion.tr key={i} initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.12, duration: 0.45, ease }}>
                  <td className={r.cr ? "indent" : ""}>{r.account}</td>
                  <td className="num">{money(r.dr)}</td>
                  <td className="num">{money(r.cr)}</td>
                </motion.tr>
              ))}
            </tbody>
            <tfoot>
              <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + j.rows.length * 0.12 }}>
                <td>
                  <span className="balanced">
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" /></svg>
                    Debits equal credits
                  </span>
                </td>
                <td className="num">${dr.toFixed(2)}</td>
                <td className="num">${cr.toFixed(2)}</td>
              </motion.tr>
            </tfoot>
          </table>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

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
            <motion.div variants={{ hidden: { opacity: 0, y: 26 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } } }}>
              {tab === "automotive" ? <VinDecoder /> : <Ledger />}
            </motion.div>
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
