import { hpCards } from "../data.js";
import { Reveal, SplitHeading } from "./Ui.jsx";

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
