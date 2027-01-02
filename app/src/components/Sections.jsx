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
/*
  An envelope in the skills palette: a letter rises out of it and settles back, an @ badge pulses,
  a paper plane circles and small sparks twinkle. SVG and CSS only; still with reduced motion.
*/
function MailArt() {
  return (
    <div className="mail-art" aria-hidden="true">
      <svg viewBox="0 0 240 210">
        <defs>
          <linearGradient id="ma-body" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#8f80f0" /><stop offset="1" stopColor="#3f8ddb" /></linearGradient>
          <linearGradient id="ma-front" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#c2b8fa" /><stop offset="0.55" stopColor="#8fc6f5" /><stop offset="1" stopColor="#5fcfb4" /></linearGradient>
          <linearGradient id="ma-flap" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6f5fdc" /><stop offset="1" stopColor="#5a7fe0" /></linearGradient>
          <radialGradient id="ma-at" cx="0.35" cy="0.3"><stop offset="0" stopColor="#ffe2b0" /><stop offset="1" stopColor="#de8424" /></radialGradient>
        </defs>
        <ellipse className="ma-shadow" cx="120" cy="196" rx="78" ry="9" />
        <g className="ma-float">
          <path d="M40 84 L120 30 L200 84 Z" fill="url(#ma-flap)" />
          <rect x="40" y="84" width="160" height="100" rx="12" fill="url(#ma-body)" />
          <g className="ma-letter">
            <rect x="58" y="52" width="124" height="96" rx="8" fill="#ffffff" />
            <rect x="72" y="68" width="60" height="7" rx="3.5" fill="#6f5fdc" />
            <rect x="72" y="84" width="96" height="5" rx="2.5" fill="#86bff3" />
            <rect x="72" y="96" width="82" height="5" rx="2.5" fill="#3fb79c" />
            <rect x="72" y="108" width="90" height="5" rx="2.5" fill="#f6b65e" />
          </g>
          <path d="M40 92 L120 140 L200 92 L200 172 Q200 184 188 184 L52 184 Q40 184 40 172 Z" fill="url(#ma-front)" />
          <path d="M40 184 L104 128 M200 184 L136 128" stroke="rgba(255,255,255,0.55)" strokeWidth="2" />
          <g className="ma-at">
            <circle cx="198" cy="66" r="19" fill="url(#ma-at)" />
            <text x="198" y="73" textAnchor="middle" fontSize="21" fontWeight="700" fill="#fff" fontFamily="Manrope, sans-serif">@</text>
          </g>
        </g>
        <g className="ma-plane">
          <path d="M0 0 L18 -7 L6 6 Z" fill="#3fb79c" />
          <path d="M6 6 L8 -1 L18 -7 Z" fill="#2f8f7a" />
          <animateMotion dur="7s" repeatCount="indefinite" rotate="auto" path="M120 18 C 210 8, 236 110, 170 150 C 110 186, 14 150, 18 86 C 22 34, 70 22, 120 18 Z" />
        </g>
        {[[30, 40], [214, 128], [58, 160], [176, 22]].map(([x, y], i) => (
          <path key={i} className="ma-spark" style={{ animationDelay: `${i * 0.6}s` }} d={`M${x} ${y - 6} V${y + 6} M${x - 6} ${y} H${x + 6}`} />
        ))}
      </svg>
    </div>
  );
}

/* Fade and rise in turn, a beat apart. */
const stagger = (i) => ({
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "0px 0px -8% 0px" },
  transition: { duration: 0.7, ease, delay: 0.15 + i * 0.08 },
});

export function Contact({ art = null }) {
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
        {art || <MailArt />}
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
          <motion.li {...stagger(0)}><Magnetic><a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></Magnetic></motion.li>
          <motion.li {...stagger(1)}><Magnetic><a href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a></Magnetic></motion.li>
          <motion.li {...stagger(2)}><Magnetic><a href={person.resume} download>Resume (PDF)</a></Magnetic></motion.li>
        </ul>
      </div>
      <footer className="wrap footer">
        <p>© {new Date().getFullYear()} Sita Neupane</p>
        <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }}>Back to the surface ↑</a>
      </footer>
    </section>
  );
}
