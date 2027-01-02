import { useEffect, useRef, useState } from "react";
import { CinePic } from "./CinePic.jsx";
import { GROUPS, usePanel } from "./Tech.jsx";
import { stepScroll } from "./stepScroll.js";
import { TapBadge } from "./Ui.jsx";

/* Domains and Experience: a pinned box that opens, and its items coming out one after another. */

/* Timing in screens of scrolling: when the first item comes out, and how long each one has. */
export const START = 1.5, STEP = 1.35;
const ROW = 0.9, screens = (count) => START + (count - 1 + 0.72) * STEP, stopAt = (i) => START + (i + 0.35) * STEP;

/* `box`: the part of the photo its cut-out subject fills (left, top, right, bottom). `fade`: how softly it ends at the
   photo's own edge, where the subject went on outside the picture (left, right, top, bottom). */
const LOOK = {
  automotive: { shape: "circle", tint: "rose", box: [0.074, 0.003, 0.973, 0.943] },
  fintech: { shape: "rectangle", tint: "violet", box: [0.091, 0.198, 0.933, 0.886] },
  warehousing: { shape: "cube", tint: "rose", front: true, box: [0.064, 0.181, 0.96, 0.906] },
  healthcare: { shape: "triangle", tint: "violet", box: [0.161, 0.205, 0.95, 0.997], fade: [0, 0, 0, 0.1] },
  "co-deerx": { shape: "rectangle", tint: "violet", file: "deerx", box: [0, 0.084, 0.997, 0.997], fade: [0.12, 0.12, 0, 0.2] },
  "co-gogroup": { shape: "circle", tint: "rose", file: "gogroup", front: true, box: [0, 0.352, 0.997, 0.866], fade: [0.12, 0.08, 0, 0] },
  "co-tai": { shape: "triangle", tint: "violet", file: "tai", box: [0, 0.211, 0.876, 0.99] },
  "co-kotuko": { shape: "cube", tint: "rose", file: "kotuko", box: [0, 0.094, 0.547, 0.648], fade: [0.1, 0, 0, 0] },
  "co-microsoft-innovation-center": { shape: "wide", tint: "violet", file: "microsoft", box: [0.03, 0.138, 0.997, 0.876], fade: [0, 0.03, 0, 0] },
};

function OpeningBox({ id, title, entries }) {
  const host = useRef(null), view = useRef(null), tabs = useRef([]), texts = useRef([]), details = useRef([]);
  const [step, setStep] = useState(-2);
  const { show, panel } = usePanel();
  const [items] = useState(() => entries.map(({ item }) => ({ file: item.id, ...(item.look || LOOK[item.id]) })).map((it) => (it.objects ? { ...it, file: null } : { image: `/${id}/${it.file}.webp`, ...it })));
  const N = entries.length;

  useEffect(() => {
    let stop = null, near = false, gone = false;
    const watch = new IntersectionObserver(async ([e]) => {
      near = e.isIntersecting;
      if (!near) { stop?.(); stop = null; return; }
      const { mount } = await import("./boxModel.js");
      if (near && !gone && !stop) stop = mount({ host: host.current, view: view.current, items, onStep: setStep, dom: (i) => ({ tab: tabs.current[i], text: texts.current[i], fx: details.current[i] }) });
    }, { rootMargin: "1400px" });
    watch.observe(host.current);
    const early = setTimeout(() => import("./boxModel.js").then(({ prepare }) => !gone && prepare(items)), 1200);
    return () => { gone = true; clearTimeout(early); watch.disconnect(); stop?.(); };
  }, [items]);

  useEffect(() => stepScroll(host.current, [ROW, ...entries.map((_, i) => stopAt(i))]), [N]);

  const goTo = (i) => {
    const y = host.current.getBoundingClientRect().top + scrollY + stopAt(i) * innerHeight;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: "smooth" });
  };

  return (
    <section id={id} ref={host} className="ob" aria-label={title} data-pinned={(ROW / screens(N)).toFixed(3)} data-step={step} style={{ height: `${(screens(N) + 1) * 100}vh` }}>
      <div className="ob-stage">
        <h2 className="ob-title">{title}</h2>
        <div ref={view} className="ob-view" aria-hidden="true">
          {entries.map(({ item }, i) => <span key={item.id} ref={(el) => { details.current[i] = el; }} className="ob-fx" style={item.look ? undefined : { "--mid": `url(/layers/${items[i].file}-mid.webp)`, "--near": `url(/layers/${items[i].file}-near.webp)` }}>{!item.look && <CinePic kind={item.id} bare />}</span>)}
        </div>
        {step >= 0 && !entries[step].item.look && <button type="button" className="ob-hit" tabIndex={-1} aria-hidden="true" onClick={(e) => show(entries[step].item, e)} />}
        {entries.map(({ item, when, line }, i) => (
          <article key={item.id} ref={(el) => { texts.current[i] = el; }} className="ob-text">
            {when && <p className="ob-when">{when[0]} – <em>{when[1]}</em></p>}
            <h3 className="ob-name">{item.title}</h3>
            <p className="ob-line">{line}</p>
            {item.look ? <>{item.summary && <p className="ob-sum">{item.summary}</p>}<ul className="ob-all" aria-label={`${item.title}: tools`}>{item.chips.map((c, k) => <li key={c} className={`chip ${step === i ? "in" : ""}`} style={{ "--k": k }}>{c}</li>)}</ul></> : <button type="button" className="ob-more" onClick={(e) => show(item, e)} aria-haspopup="dialog">
              <span className="ob-sum">{item.summary}</span>
              {item.chips?.length > 0 && <span className="pv-chips">{item.chips.slice(0, 4).map((c) => <span key={c} className="chip">{c}</span>)}</span>}
              <TapBadge className="pv-badge" />
            </button>}
          </article>
        ))}
        <ol className="ob-tabs">
          {entries.map(({ item }, i) => (
            <li key={item.id}><button type="button" ref={(el) => { tabs.current[i] = el; }} className={`ob-tab ${step === i ? "on" : ""} ${step >= 0 ? "small" : ""}`} aria-current={step === i || undefined} onClick={() => goTo(i)}>{item.short || item.title}</button></li>
          ))}
        </ol>
      </div>
      {panel}
    </section>
  );
}

export const DomainsBox = ({ items }) => <OpeningBox id="domains" title="Domains" entries={items.map((d) => ({ item: d, line: d.kicker }))} />;
export const ExperienceBox = ({ companies }) => (
  <OpeningBox id="experience" title="Experience" entries={companies.map((c) => ({ item: c.item, when: c.when.split(" – "), line: [c.role, c.place].filter(Boolean).join(" · ") }))} />
);

/* Each group of tools opens into the things it is about. */
const KIT = [
  { short: "Languages", groups: ["lang"], look: { shape: "wide", tint: "violet", objects: [["gem", {}, -0.38, 0.08, 0.72, 0.62], ["hex", {}, 0.4, -0.04, 0.66, 0.42]] } },
  { short: "AWS", groups: ["cloud", "sec"], look: { shape: "circle", tint: "rose", objects: [["cloud", {}, 0, 0.16, 0.95, 0.55], ["container", {}, 0.28, -0.42, 0.55, 0.85]] } },
  { short: "Data", groups: ["data"], look: { shape: "cube", tint: "violet", objects: [["db", { tint: "rose" }, -0.28, 0.04, 0.82, 0.5], ["db", { tint: "violet" }, 0.38, -0.2, 0.62, 0.8]] } },
  { short: "Payments", groups: [], look: { shape: "rectangle", tint: "rose", objects: [["wallet", {}, -0.02, -0.3, 0.85, 0.5], ["card", {}, 0.1, 0.4, 0.72, 0.8]] } },
  { short: "APIs", groups: ["api", "arch"], look: { shape: "triangle", tint: "violet", objects: [["server", {}, -0.16, -0.38, 0.72, 0.45], ["graph", {}, 0.38, -0.16, 0.72, 0.85]] } },
  { short: "Testing", groups: [], look: { shape: "hexagon", tint: "rose", objects: [["dms", {}, 0, 0.04, 1.02, 0.55], ["admin", {}, 0.48, -0.42, 0.5, 0.9]] } },
];
export const SkillsBox = ({ skills }) => (
  <OpeningBox id="skills" title="Technical expertise" entries={skills.map((g, i) => ({
    item: { id: `sk-${i}`, title: g.h, short: KIT[i].short, look: KIT[i].look, chips: g.items, summary: KIT[i].groups.map((id) => GROUPS.find((x) => x.id === id).line).join(" ") },
    line: `${g.items.length} tools`,
  }))} />
);
