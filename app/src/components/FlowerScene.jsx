import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring, useTransform, useVelocity } from "framer-motion";
import { ArrowIcon, Preview, TapBadge, ease } from "./Ui.jsx";
import { CinePic, tilt } from "./CinePic.jsx";

/*
  Big cut-out flowers with a title on each heart. Only the titles show; clicking a flower splits
  it into petals that bloom outwards, petals burst from the spot and the details open from there.
*/

const PETAL = "M0 -14 L26 -46 L0 -78 L-26 -46 Z M0 -54 L10 -46 L0 -38 L-10 -46 Z"; // a small data bit
const N = 12; // petal slices per flower

function Burst({ x, y }) {
  return (
    <div className="burst" style={{ left: x, top: y }} aria-hidden="true">
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 22) * Math.PI * 2;
        const dist = 160 + (i % 4) * 80;
        return (
          <motion.svg
            key={i}
            className={`burst-petal t${i % 3}`}
            viewBox="-40 -100 80 110"
            initial={{ x: 0, y: 0, rotate: (a * 180) / Math.PI, scale: 0.2, opacity: 1 }}
            animate={{ x: Math.cos(a) * dist, y: Math.sin(a) * dist + 60, rotate: (a * 180) / Math.PI + 260, scale: 1.1, opacity: 0 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
          >
            <path d={PETAL} />
          </motion.svg>
        );
      })}
      {Array.from({ length: 16 }, (_, i) => {
        const a = (i / 16) * Math.PI * 2 + 0.2;
        return (
          <motion.span
            key={`p${i}`}
            className="pollen"
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * (70 + (i % 3) * 40), y: Math.sin(a) * (70 + (i % 3) * 40), scale: 0, opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.05 }}
          />
        );
      })}
    </div>
  );
}

/* A title that drops in letter by letter with a bounce. */
function BouncyText({ text, delay = 0 }) {
  return (
    <span aria-label={text}>
      {[...text].map((c, i) => (
        <motion.span
          key={i}
          aria-hidden="true"
          style={{ display: "inline-block", whiteSpace: "pre" }}
          initial={{ y: "-0.9em", opacity: 0, rotate: -12 }}
          animate={{ y: 0, opacity: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 420, damping: 13, delay: delay + i * 0.035 }}
        >
          {c}
        </motion.span>
      ))}
    </span>
  );
}

export function DetailPanel({ item, origin, flower, onClose }) {
  const closeRef = useRef(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    window.__lenis?.stop();
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); window.__lenis?.start(); document.body.style.overflow = ""; };
  }, [onClose]);

  const R = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y)) + 40;
  const at = `at ${origin.x}px ${origin.y}px`;
  // The panel grows out of the flower that was clicked.
  const growFrom = `calc(50% + ${origin.x - innerWidth / 2}px) calc(50% + ${origin.y - innerHeight / 2}px)`;

  return (
    <motion.div className="bloom-layer" initial={{ opacity: 1 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.15 } }}>
      <motion.button
        type="button"
        className="bloom-backdrop"
        aria-label="Close"
        tabIndex={-1}
        onClick={onClose}
        initial={{ clipPath: `circle(0px ${at})` }}
        animate={{ clipPath: `circle(${R}px ${at})` }}
        exit={{ clipPath: `circle(0px ${at})`, transition: { duration: 0.45, ease: [0.7, 0, 0.84, 0] } }}
        transition={{ duration: reduce ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
      />
      {!reduce && <Burst x={origin.x} y={origin.y} />}
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby={`bloom-title-${item.id}`}
        className="bloom-panel"
        data-lenis-prevent
        style={{ transformOrigin: growFrom, overscrollBehavior: "contain" }}
        initial={{ scale: 0.2, rotate: -14, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        exit={{ scale: 0.3, rotate: 10, opacity: 0, transition: { duration: 0.32, ease: [0.7, 0, 0.84, 0] } }}
        transition={{ type: "spring", stiffness: 150, damping: 12, mass: 0.9, delay: 0.08, opacity: { duration: 0.2, delay: 0.08 } }}
      >
        {item.image ? (
          <div className="bloom-media">
            <motion.img src={item.image} alt={item.alt || ""} initial={{ scale: 1.35 }} animate={{ scale: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        ) : flower ? (
          <div className="bloom-media is-flower" aria-hidden="true">
            <motion.img
              src={flower.src}
              alt=""
              initial={{ scale: 0, rotate: -200 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 90, damping: 9, delay: 0.25 }}
            />
          </div>
        ) : null}
        {flower && item.image && (
          <motion.img className="bloom-deco" src={flower.src} alt="" aria-hidden="true" initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 80, damping: 10, delay: 0.3 }} />
        )}
        <div className="bloom-body">
          {item.kicker && (
            <motion.p className="label" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25, duration: 0.5, ease }}>
              {item.kicker}
            </motion.p>
          )}
          <h3 id={`bloom-title-${item.id}`}><BouncyText text={item.title} delay={0.3} /></h3>
          {item.summary && (
            <motion.p className="bloom-summary" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.6, ease }}>
              {item.summary}
            </motion.p>
          )}
          {item.points?.length > 0 && (
            <ul className="ticks">
              {item.points.map((p, i) => (
                <motion.li key={p} initial={{ opacity: 0, x: -24, scale: 0.96 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.5 + i * 0.06 }}>
                  {p}
                </motion.li>
              ))}
            </ul>
          )}
          {item.chips?.length > 0 && (
            <ul className="chips">
              {item.chips.map((c, i) => (
                <motion.li key={c} className="chip" initial={{ opacity: 0, scale: 0.3, y: 12 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ type: "spring", stiffness: 380, damping: 11, delay: 0.6 + i * 0.04 }}>
                  {c}
                </motion.li>
              ))}
            </ul>
          )}
          {item.actions && (
            <div className="cta">
              {item.actions.map((a) => (
                <a key={a.label} className={`btn ${a.primary ? "" : "btn-ghost"}`} href={a.href} {...(a.download ? { download: true } : { target: a.href.startsWith("mailto") ? undefined : "_blank", rel: "noopener noreferrer" })}>
                  {a.label}
                </a>
              ))}
            </div>
          )}
          {item.link && (
            <a className="inline-link bloom-link" href={item.link.href} target="_blank" rel="noopener noreferrer">
              Visit {item.link.label} <ArrowIcon />
            </a>
          )}
        </div>
        <button ref={closeRef} type="button" className="icon-btn bloom-close" onClick={onClose} aria-label={`Close ${item.title}`}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </motion.div>
    </motion.div>
  );
}

/* Opening and closing a detail, remembering which flower to return focus to. */
function useDetail() {
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const show = (item, origin, target, flower) => { opener.current = target; setOpen({ item, origin, flower }); };
  const close = () => { setOpen(null); setTimeout(() => opener.current?.focus({ preventScroll: true }), 60); };
  return { open, show, close };
}

/* Mouse position over an area and scroll speed: flowers lean towards the mouse and sway like jelly. */
function useGardenMotion() {
  const mxRaw = useMotionValue(0);
  const myRaw = useMotionValue(0);
  const mx = useSpring(mxRaw, { stiffness: 60, damping: 14 });
  const my = useSpring(myRaw, { stiffness: 60, damping: 14 });
  const { scrollY } = useScroll();
  const velocity = useVelocity(scrollY);
  const swayRaw = useTransform(velocity, [-2500, 0, 2500], [-9, 0, 9], { clamp: true });
  const sway = useSpring(swayRaw, { stiffness: 140, damping: 5, mass: 0.8 });
  const onPointerMove = (e) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mxRaw.set((e.clientX - r.left) / r.width - 0.5);
    myRaw.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onPointerLeave = () => { mxRaw.set(0); myRaw.set(0); };
  return { mx, my, sway, handlers: { onPointerMove, onPointerLeave } };
}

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

function slice(i, hx, hy) {
  const a0 = (i / N) * Math.PI * 2 - Math.PI / 2 - 0.03;
  const a1 = ((i + 1) / N) * Math.PI * 2 - Math.PI / 2 + 0.03;
  const pt = (a) => `${(hx + 95 * Math.cos(a)).toFixed(2)}% ${(hy + 95 * Math.sin(a)).toFixed(2)}%`;
  return { clip: `polygon(${hx}% ${hy}%, ${pt(a0)}, ${pt((a0 + a1) / 2)}, ${pt(a1)})`, mid: (a0 + a1) / 2 };
}

const petalMotion = {
  rest: { x: "0%", y: "0%", rotate: 0, scale: 1, transition: { type: "spring", stiffness: 180, damping: 8, mass: 0.8 } },
  hover: ({ mid, i }) => ({
    x: `${Math.cos(mid) * 2.6}%`, y: `${Math.sin(mid) * 2.6}%`, rotate: i % 2 ? 4 : -4, scale: 1.03,
    transition: { type: "spring", stiffness: 320, damping: 10, delay: i * 0.012 },
  }),
  bloom: ({ mid, i }) => ({
    x: `${Math.cos(mid) * 14}%`, y: `${Math.sin(mid) * 14}%`, rotate: (i % 2 ? 14 : -8) + 22, scale: 1.16,
    transition: { type: "spring", stiffness: 200, damping: 10, delay: i * 0.02 },
  }),
};
const heartMotion = {
  rest: { scale: 1, rotate: 0, transition: { type: "spring", stiffness: 200, damping: 9 } },
  hover: { scale: 1.12, rotate: -8, transition: { type: "spring", stiffness: 320, damping: 10 } },
  bloom: { scale: 1.6, rotate: -30, transition: { type: "spring", stiffness: 220, damping: 9 } },
};
const artMotion = {
  rest: { scale: 1, rotate: 0, transition: { type: "spring", stiffness: 200, damping: 9 } },
  hover: { scale: 1.08, rotate: 6, transition: { type: "spring", stiffness: 300, damping: 10 } },
  bloom: { scale: 1.12, rotate: 14, transition: { type: "spring", stiffness: 220, damping: 10 } },
};

/* Follow a link (email, profile, resume) the way a normal link would. */
function follow(item) {
  const a = document.createElement("a");
  a.href = item.href;
  if (item.download) a.download = "";
  else if (!item.href.startsWith("mailto")) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/*
  One big flower. It leans towards the mouse in 3D with light on its petals and a shadow below.
  Its picture is cut into petal slices that open on hover and bloom on click.
*/
function Flower({ f, pos, h, index, active, onOpen, garden }) {
  const reduce = useReducedMotion();
  const [state, setState] = useState("rest");
  const [live, setLive] = useState(false);
  const [pop, setPop] = useState(null);
  const { src, hx, hy, name } = f.flower;
  const mode = active || state === "bloom" ? "bloom" : state;
  useEffect(() => { if (!active && state === "bloom" && !f.item.href) { const t = setTimeout(() => setState("rest"), 80); return () => clearTimeout(t); } }, [active]); // eslint-disable-line react-hooks/exhaustive-deps

  const depth = (index % 2 ? 1 : -1) * (18 + index * 7);
  const x = useTransform(garden.mx, (v) => v * depth);
  const y = useTransform(garden.my, (v) => v * depth);
  const rotate = useTransform(garden.sway, (v) => v * (index % 2 ? 1 : -1.3));
  const rotateX = useTransform(garden.my, (v) => v * -34);
  const rotateY = useTransform(garden.mx, (v) => v * 40);
  const lx = useTransform(garden.mx, (v) => `${32 + v * 50}%`);
  const ly = useTransform(garden.my, (v) => `${26 + v * 50}%`);

  const click = (e) => {
    if (state === "bloom") return;
    setLive(true);
    setState("bloom");
    const target = e.currentTarget;
    const r = target.getBoundingClientRect();
    const origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    if (f.item.href) {
      if (!reduce) setPop(origin);
      setTimeout(() => follow(f.item), reduce ? 0 : 450);
      setTimeout(() => { setState("rest"); setPop(null); }, 1400);
      return;
    }
    setTimeout(() => onOpen(f.item, origin, target, f.flower), reduce ? 0 : 430);
  };

  return (
    <motion.div
      className="fl"
      style={{ left: `${pos.x}%`, top: `${(pos.y / h) * 100}%`, width: `${pos.size}%`, zIndex: mode === "rest" ? index + 1 : 30, ...(reduce ? {} : { x, y, rotate }) }}
    >
      <motion.div
        className="fl-pop"
        initial={reduce ? false : { scale: 0, rotate: -170, opacity: 0 }}
        whileInView={{ scale: 1, rotate: 0, opacity: 1 }}
        viewport={{ once: true, margin: "0px 0px -10% 0px" }}
        transition={{ type: "spring", stiffness: 95, damping: 8, mass: 1, delay: 0.1 + index * 0.18, opacity: { duration: 0.3, delay: 0.1 + index * 0.18 } }}
      >
        <span className="fl-shadow" aria-hidden="true" style={{ animationDelay: `${-index * 1.9}s`, animationDuration: `${6 + (index % 3)}s` }} />
        <div className="fl-float" style={{ animationDelay: `${-index * 1.9}s`, animationDuration: `${6 + (index % 3)}s` }}>
          <motion.div className="fl-tilt" style={reduce ? undefined : { rotateX, rotateY, "--lx": lx, "--ly": ly }}>
            <div className={`fl-spin ${index % 2 ? "rev" : ""}`} style={{ transformOrigin: `${hx}% ${hy}%` }}>
              <motion.div className="fl-art" style={{ transformOrigin: `${hx}% ${hy}%` }} variants={artMotion} initial={false} animate={mode}>
                {!live ? (
                  <img className="fl-img" src={src} alt={name} loading="lazy" decoding="async" draggable="false" />
                ) : (
                  <>
                    <span className="sr-only">{name}</span>
                    {Array.from({ length: N }, (_, i) => {
                      const s = slice(i, hx, hy);
                      return (
                        <motion.div
                          key={i}
                          className="fl-petal"
                          aria-hidden="true"
                          style={{ backgroundImage: `url(${src})`, clipPath: s.clip, WebkitClipPath: s.clip, transformOrigin: `${hx}% ${hy}%` }}
                          custom={{ mid: s.mid, i }}
                          variants={petalMotion}
                          initial={false}
                          animate={mode}
                        />
                      );
                    })}
                    <motion.div
                      className="fl-petal"
                      aria-hidden="true"
                      style={{ backgroundImage: `url(${src})`, clipPath: `circle(13% at ${hx}% ${hy}%)`, transformOrigin: `${hx}% ${hy}%` }}
                      variants={heartMotion}
                      initial={false}
                      animate={mode}
                    />
                  </>
                )}
              </motion.div>
              <span
                className="fl-sheen"
                aria-hidden="true"
                style={{ WebkitMaskImage: `url(${src})`, maskImage: `url(${src})`, opacity: mode === "rest" ? 1 : 0 }}
              />
            </div>
          </motion.div>
          <motion.button
            type="button"
            className="fl-hit"
            style={{ left: `${hx}%`, top: `${hy}%` }}
            onHoverStart={() => { setLive(true); if (state !== "bloom") setState("hover"); }}
            onHoverEnd={() => { if (state !== "bloom") setState("rest"); }}
            onFocus={() => setLive(true)}
            onClick={click}
            whileTap={{ scale: 0.9 }}
            aria-haspopup={f.item.href ? undefined : "dialog"}
            aria-label={f.item.href ? f.item.title : `Open ${f.item.title}`}
          >
            <motion.span
              className="fl-label"
              initial={reduce ? false : { scale: 0, y: 20 }}
              whileInView={{ scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 380, damping: 10, delay: 0.6 + index * 0.18 }}
            >
              <motion.span
                className="fl-label-in"
                initial={false}
                animate={mode === "bloom" ? { scale: 1.25, y: -6 } : mode === "hover" ? { scale: 1.1, y: -3 } : { scale: 1, y: 0 }}
                transition={{ type: "spring", stiffness: 380, damping: 10 }}
              >
                <span className="spot-ring" aria-hidden="true" />
                <span className="spot-title">{f.item.title}</span>
              </motion.span>
            </motion.span>
          </motion.button>
        </div>
      </motion.div>
      {pop && createPortal(<Burst x={pop.x} y={pop.y} />, document.body)}
    </motion.div>
  );
}

/* A group of flowers. On phones it becomes a zig-zag (or the given phone layout) so each flower stays big. */
function Cluster({ group, open, onOpen, garden }) {
  const narrow = useNarrow();
  const zig = (i) => ({ x: i % 2 ? 62 : 38, y: 36 + i * 50, size: 68 });
  const h = narrow ? (group.mobile ? group.mobile.h : 36 + (group.flowers.length - 1) * 50 + 38) : group.h;
  const place = (f, i) => (narrow ? (group.mobile ? group.mobile.spots[i] : zig(i)) : f);
  return (
    <div className="cluster" style={{ aspectRatio: `100 / ${h}` }} {...garden.handlers}>
      {group.flowers.map((f, i) => (
        <Flower key={f.item.id} f={f} pos={place(f, i)} h={h} index={i} active={open?.item.id === f.item.id} onOpen={onOpen} garden={garden} />
      ))}
    </div>
  );
}

function SceneHead({ label, hint }) {
  return (
    <motion.div className="scene-head" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
      <p className="kicker">{label}</p>
      <p className="scene-hint">{hint}</p>
    </motion.div>
  );
}

function SceneWord({ word }) {
  return (
    <motion.p
      className="scene-word"
      aria-hidden="true"
      initial={{ opacity: 0, scale: 0.6, y: 80 }}
      whileInView={{ opacity: 1, scale: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -20% 0px" }}
      transition={{ type: "spring", stiffness: 60, damping: 12 }}
    >
      {word}
    </motion.p>
  );
}

export function FlowerScene({ scene }) {
  const { open, show, close } = useDetail();
  const garden = useGardenMotion();
  return (
    <section className="scene" id={scene.id} aria-label={scene.label}>
      <SceneWord word={scene.word} />
      <div className="scene-inner">
        <SceneHead label={scene.label} hint={scene.hint} />
        <Cluster group={scene} open={open} onOpen={show} garden={garden} />
      </div>
      <AnimatePresence>{open && <DetailPanel key={open.item.id} item={open.item} origin={open.origin} flower={open.flower} onClose={close} />}</AnimatePresence>
    </section>
  );
}

/* A hand-drawn arrow that draws itself from one thing to the next. */
export function Arrow({ dir }) {
  return (
    <div className={`tl-arrow ${dir}`} aria-hidden="true">
      <svg viewBox="0 0 220 60" preserveAspectRatio="none">
        <motion.path
          d="M6 32 C 60 6, 130 58, 196 30"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 0.9, ease: [0.65, 0, 0.35, 1], delay: 0.45 }}
        />
        <motion.path
          d="M180 16 L 200 30 L 182 46"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          transition={{ duration: 0.35, delay: 1.25 }}
        />
      </svg>
    </div>
  );
}

// A photo for each company on the experience timeline.
const PHOTOS = {
  "co-deerx": "/experience/deerx.webp",
  "co-gogroup": "/experience/gogroup.webp",
  "co-tai": "/experience/tai.webp",
  "co-kotuko": "/experience/kotuko.webp",
  "co-microsoft-innovation-center": "/experience/microsoft.webp",
};

/* The timeline's spine: a line that draws itself down the page as you scroll, with a glowing tip. */
function useRail(ref) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const grow = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 });
  const tip = useTransform(grow, (v) => `${v * 100}%`);
  return reduce ? { scaleY: 1, top: "100%" } : { scaleY: grow, top: tip };
}

/* Experience: companies newest first, each flower pointing with an arrow to its dates. */
export function Timeline({ companies }) {
  const { open, show, close } = useDetail();
  const garden = useGardenMotion();
  const narrow = useNarrow("(max-width: 760px)");
  const railRef = useRef(null);
  const rail = useRail(railRef);
  const reduce = useReducedMotion();
  const openCompany = (c, el) => {
    const r = el.getBoundingClientRect();
    show(c.item, { x: r.left + r.width / 2, y: r.top + r.height / 2 }, el, c.flower);
  };
  return (
    <section className="scene tl-scene" id="experience" aria-label="Experience">
      <img className="tl-visual" src="/tech/service-nodes.webp" alt="" aria-hidden="true" loading="lazy" />
      <SceneWord word="Journey" />
      <div className="scene-inner">
        <SceneHead label="Experience" hint="Where I've worked, newest first." />
        <div ref={railRef} className="tl-wrap">
          <span className="tl-rail" aria-hidden="true">
            <motion.span className="tl-rail-fill" style={{ scaleY: rail.scaleY }} />
            <motion.span className="tl-rail-tip" style={{ top: rail.top }} />
          </span>
          <ol className="tl" {...garden.handlers}>
            {companies.map((c, i) => {
              const rev = !narrow && i % 2 === 1;
              const [from, to] = c.when.split(" – ");
              return (
                <li key={c.item.id} className={`tl-row ${rev ? "rev" : ""}`}>
                  <div className="tl-flower tl-photo">
                    <motion.button
                      type="button"
                      className="dom-media tl-photo-hit"
                      onClick={(e) => openCompany(c, e.currentTarget)}
                      aria-haspopup="dialog"
                      aria-label={`Open ${c.item.title}`}
                      initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: rev ? 6 : -6 }}
                      whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.95 }}
                      {...tilt(reduce)}
                    >
                      <CinePic kind={c.item.id} image={PHOTOS[c.item.id]} alt="" />
                      <span className="dom-sweep" aria-hidden="true" />
                      <span className="tl-photo-name"><span className="spot-title">{c.item.title}</span></span>
                    </motion.button>
                  </div>
                  <Arrow dir={narrow ? "down" : rev ? "left" : "right"} />
                  <motion.div
                    className="tl-time"
                    initial={{ opacity: 0, x: narrow ? 0 : rev ? -60 : 60, y: narrow ? 30 : 0, scale: 0.8 }}
                    whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                    viewport={{ once: true, margin: "0px 0px -15% 0px" }}
                    transition={{ type: "spring", stiffness: 160, damping: 11, delay: 1.1 }}
                  >
                    <p className="tl-when">
                      <span>{from}</span>
                      <span className="tl-dash" aria-label="to">–</span>
                      <span className="tl-to">{to}</span>
                    </p>
                    <p className="tl-role">{c.role}</p>
                    {c.place && <p className="tl-place">{c.place}</p>}
                    <button
                      type="button"
                      className="tl-preview"
                      onClick={(e) => e.currentTarget.closest(".tl-row").querySelector(".tl-photo-hit")?.click()}
                      aria-label={`Open ${c.item.title}`}
                      aria-haspopup="dialog"
                    >
                      <Preview text={c.item.summary} chips={c.item.chips} align={rev ? "right" : narrow ? "center" : "left"} />
                    </button>
                  </motion.div>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
      <AnimatePresence>{open && <DetailPanel key={open.item.id} item={open.item} origin={open.origin} flower={open.flower} onClose={close} />}</AnimatePresence>
    </section>
  );
}

/* A small flower circling the hero flower on a tilted ring: in front at the bottom, behind at the top. */
function OrbitFlower({ f, i, n, t, rx }) {
  const a = useTransform(t, (v) => v * 0.22 + (i / n) * Math.PI * 2);
  const left = useTransform(a, (v) => `${50 + Math.cos(v) * rx}%`);
  const top = useTransform(a, (v) => `${50 + Math.sin(v) * 19}%`);
  const scale = useTransform(a, (v) => 0.5 + 0.5 * ((Math.sin(v) + 1) / 2));
  const zIndex = useTransform(a, (v) => (Math.sin(v) > 0 ? 6 : 1));
  const opacity = useTransform(a, (v) => 0.75 + 0.25 * ((Math.sin(v) + 1) / 2));
  const rotate = useTransform(t, (v) => v * 18 * (i % 2 ? 1 : -1));
  return (
    <motion.div className="orbit-flower" style={{ left, top, zIndex }}>
      <motion.img
        src={f.src}
        alt=""
        draggable="false"
        style={{ scale, opacity, rotate }}
        initial={{ y: -300, opacity: 0 }}
        animate={{ y: 0 }}
        transition={{ type: "spring", stiffness: 70, damping: 9, delay: 1.3 + i * 0.12 }}
      />
    </motion.div>
  );
}

function Orbit({ flowers }) {
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  const t = useMotionValue(0);
  useAnimationFrame((time) => { if (!reduce) t.set(time / 1000); });
  return (
    <div className="orbit" aria-hidden="true">
      {flowers.map((f, i) => <OrbitFlower key={i} f={f} i={i} n={flowers.length} t={t} rx={narrow ? 48 : 64} />)}
    </div>
  );
}

/* The hero: your photo at the heart of the gerbera, flowers circling it, your name huge behind. */
export function HeroFlower({ about, orbit = [], decor = null }) {
  const { open, show, close } = useDetail();
  const reduce = useReducedMotion();
  const garden = useGardenMotion();
  const ref = useRef(null);
  const stageRef = useRef(null);
  const [burst, setBurst] = useState(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const exitScale = useTransform(scrollYProgress, [0, 1], [1, 1.35]);
  const exitSpin = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const exitFade = useTransform(scrollYProgress, [0.2, 0.95], [1, 0]);
  const rotateX = useTransform(garden.my, (v) => v * -16);
  const rotateY = useTransform(garden.mx, (v) => v * 20);

  // A burst of petals from the heart as the flower lands.
  useEffect(() => {
    if (reduce) return;
    const a = setTimeout(() => {
      const r = stageRef.current?.getBoundingClientRect();
      if (r) setBurst({ x: r.left + r.width * 0.527, y: r.top + r.height * 0.486 });
    }, 900);
    const b = setTimeout(() => setBurst(null), 2600);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [reduce]);

  const openAbout = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    show(about, { x: r.left + r.width / 2, y: r.top + r.height / 2 }, e.currentTarget, null);
  };

  return (
    <section ref={ref} className="hero-flower" id="top" aria-label="Introduction" {...garden.handlers}>
      <div className="hero-glow" aria-hidden="true" />
      {decor}
      <motion.div className="hero-3d" style={reduce ? undefined : { scale: exitScale, opacity: exitFade }}>
        <motion.div ref={stageRef} className="hero-stage" style={reduce ? undefined : { rotateX, rotateY }}>
          <Orbit flowers={orbit} />
          <motion.div className="hero-gerbera-wrap" style={reduce ? undefined : { rotate: exitSpin }}>
            <motion.img
              className="hero-gerbera"
              src="/tech/hero-mesh.webp"
              alt="A radial network of connected services around the photo"
              initial={reduce ? false : { scale: 0.15, rotate: -220, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ type: "spring", stiffness: 60, damping: 8, mass: 1.2, delay: 0.1, opacity: { duration: 0.4, delay: 0.1 } }}
            />
          </motion.div>
          <motion.button
            type="button"
            className="hero-heart"
            onClick={openAbout}
            aria-haspopup="dialog"
            aria-label="Open Sita Neupane's introduction"
            initial={reduce ? false : { scale: 0, rotate: 90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 260, damping: 9, delay: 0.85 }}
            whileHover={{ scale: 1.09, rotate: -4 }}
            whileTap={{ scale: 0.9 }}
          >
            <span className="spot-ring" aria-hidden="true" />
            <img src="/profile.jpeg" alt="" width="500" height="500" />
            <TapBadge className="hero-badge" />
          </motion.button>
          <h1 className="hero-name">{reduce ? about.title : <BouncyText text={about.title} delay={1.15} />}</h1>
        </motion.div>
        <motion.p className="hero-role" initial={reduce ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", stiffness: 120, damping: 14, delay: 1.7 }}>
          {about.tagline || about.kicker}
        </motion.p>
        <motion.p className="hero-tap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.1, duration: 0.8 }}>
          Tap my photo to meet me
        </motion.p>
      </motion.div>
      {burst && createPortal(<Burst x={burst.x} y={burst.y} />, document.body)}
      <AnimatePresence>{open && <DetailPanel key={open.item.id} item={open.item} origin={open.origin} flower={open.flower} onClose={close} />}</AnimatePresence>
    </section>
  );
}

/* A few petals drifting down the page. */
export function PetalRain() {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className="petal-rain" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span
          key={i}
          className={`rain-petal t${i % 3}`}
          style={{ left: `${(i * 37) % 100}%`, animationDuration: `${16 + (i % 5) * 4}s`, animationDelay: `${-i * 2.3}s`, "--s": `${14 + (i % 4) * 6}px`, "--dx": `${(i % 2 ? 1 : -1) * (40 + (i % 3) * 30)}px` }}
        >
          <svg viewBox="-40 -100 80 110"><path d={PETAL} /></svg>
        </span>
      ))}
    </div>
  );
}
