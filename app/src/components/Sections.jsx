import { useRef, useState } from "react";
import {
  AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring,
  useTransform, useVelocity,
} from "framer-motion";
import { community, education, experience, marquee, person, projects, skills } from "../data.js";
import { ArrowIcon, Magnetic, Reveal, SplitHeading, ease, finePointer, scrollToId } from "./Ui.jsx";

/* ── Hero ──────────────────────────────────────────────────────────────── */
function Letters({ text, start, delay = 0, className }) {
  return (
    <span className={className} aria-hidden="true">
      {Array.from(text).map((ch, i) => (
        <motion.span
          key={i}
          className="char"
          initial={{ y: "110%", rotate: 8 }}
          animate={start ? { y: "0%", rotate: 0 } : {}}
          transition={{ type: "spring", stiffness: 120, damping: 16, delay: delay + i * 0.05 }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export function Hero({ ready }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const titleScale = useTransform(scrollYProgress, [0, 1], [1, 1]);
  const fadeIn = (d) => ({
    initial: { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1, ease, delay: d },
  });

  return (
    <section ref={ref} className="hero-plain" id="top" data-zone="Bloom">
      <div className="hero">
        <motion.div className="wrap hero-inner" style={reduce ? undefined : { opacity: fade }}>
          <motion.h1 className="hero-title" aria-label="Sita Neupane" style={reduce ? undefined : { y: titleY, scale: titleScale }}>
            <span className="line"><Letters text="Sita" start={ready} /></span>
            <span className="line line-2"><em><Letters text="Neupane" start={ready} delay={0.2} /></em></span>
          </motion.h1>

          <div className="hero-bottom">
            <motion.div className="hero-copy" {...fadeIn(0.6)}>
              <p className="lede">
                Senior software developer with <b>8+ years</b> of Ruby on Rails and <b>4+ years</b> of Node.js, working across
                automotive, fintech, warehousing, healthcare and more.
              </p>
              <div className="cta">
                <Magnetic>
                  <a className="btn" href={person.resume} download>
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon"><path d="M12 3v12m0 0l-4-4m4 4l4-4M5 21h14" /></svg>
                    Download resume
                  </a>
                </Magnetic>
                <Magnetic>
                  <a className="btn btn-ghost" href="#contact" onClick={(e) => { e.preventDefault(); scrollToId("contact"); }}>Get in touch</a>
                </Magnetic>
              </div>
            </motion.div>

            <motion.figure
              className="hero-photo"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={ready ? { opacity: 1, scale: 1 } : {}}
              transition={{ type: "spring", stiffness: 90, damping: 14, delay: 0.5 }}
            >
              <div className="bubble-frame">
                <img src="/profile.jpeg" alt="Portrait of Sita Neupane" width="500" height="500" />
              </div>
              <svg className="orbit" viewBox="0 0 200 200" aria-hidden="true">
                <defs><path id="orbit-path" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0" /></defs>
                <text><textPath href="#orbit-path">AUTOMOTIVE · FINTECH · RAILS · NODE.JS · AWS · </textPath></text>
              </svg>
            </motion.figure>
          </div>
        </motion.div>


        <motion.a className="dive" style={reduce ? undefined : { opacity: fade }} href="#domains" onClick={(e) => { e.preventDefault(); scrollToId("domains"); }} aria-label="Scroll to the domains section">
          <span>Scroll to bloom</span>
          <i aria-hidden="true" />
        </motion.a>
      </div>
    </section>
  );
}

/* ── Marquee that speeds up and turns with your scroll ─────────────────── */
const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min; };

function MarqueeRow({ items, base }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const factor = useTransform(velocity, [-1000, 0, 1000], [-4, 0, 4], { clamp: false });
  const dir = useRef(1);
  const tx = useTransform(x, (v) => `${wrap(-50, 0, v)}%`);
  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * base * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = -1; else if (f > 0) dir.current = 1;
    move += dir.current * move * Math.abs(f);
    x.set(x.get() + move);
  });
  return (
    <div className="marquee-row">
      <motion.div className="marquee-track" style={{ x: tx }}>
        {[0, 1].map((k) => (
          <ul key={k} aria-hidden={k === 1 || undefined}>
            {items.map((t) => <li key={t}>{t}</li>)}
          </ul>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquee() {
  return (
    <div className="marquee" aria-label="Technologies I use">
      <MarqueeRow items={marquee} base={-1.6} />
    </div>
  );
}

/* ── Education and community ───────────────────────────────────────────── */
export function Education() {
  return (
    <section className="section wrap two-col" id="education" data-zone="Education">
      {[["Education", education], ["Community", community]].map(([title, list]) => (
        <Reveal key={title}>
          <p className="kicker">{title}</p>
          <dl className="list">
            {list.map((x) => <div key={x.h}><dt>{x.h}</dt><dd>{x.p}</dd></div>)}
          </dl>
        </Reveal>
      ))}
    </section>
  );
}

/* ── Contact: the seabed ───────────────────────────────────────────────── */
export function Contact() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch (e) {
      window.location.href = `mailto:${person.email}`;
    }
  };
  return (
    <section className="contact" id="contact" data-zone="Garden">
      <div className="wrap contact-inner">
        <img className="contact-flower" src="/tech/contact.webp" alt="" aria-hidden="true" />
        <p className="kicker kicker-center">Contact</p>
        <SplitHeading className="contact-title" parts={[{ t: "Let's" }, { t: "connect.", em: true }]} />
        <Reveal className="mail-row" delay={0.1}>
          <Magnetic strength={0.15}>
            <a className="mail" href={`mailto:${person.email}`}>
              <span>{person.email}</span>
              <ArrowIcon />
            </a>
          </Magnetic>
          <button type="button" className="copy" onClick={copy} aria-live="polite">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span key={copied ? "y" : "n"} initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -12, opacity: 0 }} transition={{ duration: 0.2 }}>
                {copied ? "Copied" : "Copy email"}
              </motion.span>
            </AnimatePresence>
          </button>
        </Reveal>
        <ul className="contact-links">
          <li><Magnetic><a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></Magnetic></li>
          <li><Magnetic><a href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a></Magnetic></li>
          <li><Magnetic><a href={person.resume} download>Resume (PDF)</a></Magnetic></li>
        </ul>
      </div>
      <footer className="wrap footer">
        <p>© {new Date().getFullYear()} Sita Neupane</p>
        <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }}>Back to the surface ↑</a>
      </footer>
    </section>
  );
}
