import { motion } from "framer-motion";
import { kenpayStack } from "../data.js";
import { Reveal, SplitHeading } from "./Ui.jsx";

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
      <div className="stack-grid">
        {kenpayStack.map((g, i) => (
          <Reveal key={g.h} className="stack glass" delay={i * 0.08}>
            <h3>{g.h}</h3>
            <p className="stack-note">{g.note}</p>
            <ul className="chips">
              {g.items.map((s, k) => (
                <motion.li
                  key={s}
                  className="chip"
                  initial={{ opacity: 0, scale: 0.7 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 + k * 0.04 }}
                >
                  {s}
                </motion.li>
              ))}
            </ul>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
