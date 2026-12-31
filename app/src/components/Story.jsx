import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowIcon } from "./Ui.jsx";

/*
  Project stories: a title with a small flower, then a diagram that draws itself in.
  Data flows along the lines; tapping a part blooms a flower behind it and tells what it does.
*/

function useNarrow(query = "(max-width: 700px)") {
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return narrow;
}

/* A gently curved line between two points. */
function curve([x1, y1], [x2, y2], bend = 0.12) {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  return `M${x1} ${y1} Q${mx - dy * bend} ${my + dx * bend} ${x2} ${y2}`;
}

export function Diagram({ diagram, flower }) {
  const narrow = useNarrow();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [active, setActive] = useState(diagram.nodes.find((n) => n.main)?.id || diagram.nodes[0].id);
  const [touched, setTouched] = useState(false);
  const h = narrow ? diagram.mob.h : diagram.desk.h;
  const at = (n) => (narrow ? n.mob : n.desk);
  const byId = Object.fromEntries(diagram.nodes.map((n) => [n.id, n]));

  // Until someone taps, walk through the parts on its own so the diagram tells its story.
  useEffect(() => {
    if (!inView || touched || reduce) return;
    const t = setInterval(() => {
      setActive((cur) => {
        const i = diagram.nodes.findIndex((n) => n.id === cur);
        return diagram.nodes[(i + 1) % diagram.nodes.length].id;
      });
    }, 2600);
    return () => clearInterval(t);
  }, [inView, touched, reduce, diagram.nodes]);

  const current = byId[active];
  const region = diagram.region && (narrow ? diagram.region.mob : diagram.region.desk);

  return (
    <div className="dg-wrap">
      <div ref={ref} className="dg" style={{ aspectRatio: `100 / ${h}` }}>
        <svg className="dg-lines" viewBox={`0 0 100 ${h}`} aria-hidden="true">
          {region && (
            <motion.rect
              className="dg-region"
              x={region[0]} y={region[1]} width={region[2]} height={region[3]} rx="3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ type: "spring", stiffness: 90, damping: 12 }}
              style={{ transformOrigin: "center", transformBox: "fill-box" }}
            />
          )}
          {diagram.links.map(([a, b, opt = {}], i) => {
            const d = curve(at(byId[a]), at(byId[b]), i % 2 ? 0.1 : -0.1);
            const lit = active === a || active === b;
            return (
              <g key={`${a}-${b}`}>
                <motion.path
                  d={d}
                  className={`dg-line ${opt.dashed ? "dashed" : ""} ${lit ? "lit" : ""}`}
                  // Dashed lines fade in: drawing them would fight their dash pattern.
                  initial={opt.dashed ? { opacity: 0 } : { pathLength: 0 }}
                  animate={inView ? (opt.dashed ? { opacity: 1 } : { pathLength: 1 }) : {}}
                  transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.2 + i * 0.12 }}
                />
                {opt.flow && inView && !reduce && (
                  <circle r={narrow ? 1.1 : 0.7} className={`dg-dot ${lit ? "lit" : ""}`}>
                    <animateMotion dur={`${2.4 + (i % 3) * 0.6}s`} begin={`${1.2 + i * 0.2}s`} repeatCount="indefinite" path={d} />
                  </circle>
                )}
              </g>
            );
          })}
        </svg>
        {region && (
          <span className="dg-region-label" style={{ left: `${region[0] + 1}%`, top: `${((region[1] + 1) / h) * 100}%` }}>
            {diagram.region.label}
          </span>
        )}
        {diagram.nodes.map((n, i) => {
          const [x, y] = at(n);
          const on = n.id === active;
          return (
            <motion.button
              key={n.id}
              type="button"
              className={`dg-node ${n.main ? "main" : ""} ${on ? "on" : ""}`}
              style={{ left: `${x}%`, top: `${(y / h) * 100}%` }}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={inView ? { scale: on ? 1.12 : 1, opacity: 1 } : {}}
              transition={{ type: "spring", stiffness: 300, damping: 12, delay: inView && !touched ? 0.3 + i * 0.07 : 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => { setTouched(true); setActive(n.id); }}
              aria-pressed={on}
            >
              <AnimatePresence>
                {on && (n.img ? (
                  // The step's photo blooms open in a circle: above the step, or below it near the top edge.
                  <motion.span
                    key="photo"
                    className={`dg-photo ${y < h * 0.25 ? "below" : "above"} ${n.img.includes("/tech/") ? "art" : ""}`}
                    aria-hidden="true"
                    initial={{ scale: 0, rotate: -30, opacity: 0, clipPath: "circle(10% at 50% 50%)" }}
                    animate={{ scale: 1, rotate: 0, opacity: 1, clipPath: "circle(50% at 50% 50%)" }}
                    exit={{ scale: 0, rotate: 20, opacity: 0, transition: { duration: 0.22 } }}
                    transition={{ type: "spring", stiffness: 180, damping: 12, clipPath: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
                  >
                    <img src={n.img} alt="" />
                  </motion.span>
                ) : (
                  <motion.img
                    key="bloom"
                    className="dg-bloom"
                    src={flower.src}
                    alt=""
                    aria-hidden="true"
                    initial={{ scale: 0, rotate: -120, opacity: 0 }}
                    animate={{ scale: 1, rotate: 0, opacity: 1 }}
                    exit={{ scale: 0, rotate: 90, opacity: 0, transition: { duration: 0.25 } }}
                    transition={{ type: "spring", stiffness: 160, damping: 10 }}
                  />
                ))}
              </AnimatePresence>
              <span className="dg-label">{n.label}</span>
            </motion.button>
          );
        })}
      </div>
      <div className="dg-caption" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={current.id}
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, transition: { duration: 0.12 } }}
            transition={{ type: "spring", stiffness: 260, damping: 20 }}
          >
            {current.img && <img className={`dg-caption-img ${current.img.includes("/tech/") ? "art" : ""}`} src={current.img} alt="" />}
            <span className="dg-caption-text">
              <strong>{current.label}</strong>
              <span>{current.line}</span>
            </span>
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
}

/*
  Money moving between accounts, drawn quietly behind the fintech story: a few account nodes,
  thin links between them and small coins drifting along. Coins only move while it is on screen.
*/
const ACCOUNTS = [[120, 170], [380, 90], [660, 200], [990, 110], [1310, 210], [230, 520], [570, 640], [910, 560], [1250, 700], [90, 830], [760, 840], [1390, 470]];
const TRANSFERS = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [2, 7], [4, 11], [11, 8], [5, 9], [6, 10], [10, 8]];

export function MoneyFlow() {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { margin: "100px" });
  return (
    <div ref={ref} className="money-flow" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {TRANSFERS.map(([a, b], i) => {
          const d = curve(ACCOUNTS[a], ACCOUNTS[b], i % 2 ? 0.14 : -0.14);
          return (
            <g key={i}>
              <path className="mf-link" d={d} />
              {inView && !reduce && i % 2 === 0 && (
                <circle r="4" className="mf-coin">
                  <animateMotion dur={`${7 + (i % 4) * 1.5}s`} begin={`${-i * 0.9}s`} repeatCount="indefinite" path={d} keyPoints={i % 4 ? "0;1" : "1;0"} keyTimes="0;1" calcMode="linear" />
                </circle>
              )}
            </g>
          );
        })}
        {ACCOUNTS.map(([x, y], i) => (
          <g key={i} className="mf-node" style={{ animationDelay: `${-i * 0.7}s` }}>
            <circle cx={x} cy={y} r="13" className="mf-ring" />
            <circle cx={x} cy={y} r="5" className="mf-core" />
          </g>
        ))}
      </svg>
    </div>
  );
}

/* A project story: kicker, big title with a small spinning flower, a line about it, then its diagram. */
export function Story({ story, backdrop = null }) {
  return (
    <section className="story" id={story.id} aria-labelledby={`${story.id}-title`}>
      {backdrop}
      <div className="story-inner">
        <motion.div
          className="story-head"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="kicker">{story.kicker}</p>
          <h2 id={`${story.id}-title`} className="story-title">{story.title}</h2>
          <p className="story-text">{story.text}</p>
          <a className="inline-link" href={story.link.href} target="_blank" rel="noopener noreferrer">
            Visit {story.link.label} <ArrowIcon />
          </a>
          <p className="story-hint">{story.hint}</p>
        </motion.div>
        <Diagram diagram={story.diagram} flower={story.flower} />
      </div>
    </section>
  );
}
