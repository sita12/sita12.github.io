import { useRef, useState } from "react";
import {
  AnimatePresence, motion, useAnimationFrame, useMotionValue, useReducedMotion, useScroll, useSpring,
  useTransform, useVelocity,
} from "framer-motion";
import { about, community, education, experience, facts, marquee, person, projects, skills } from "../data.js";
import { WaterShader } from "./Effects.jsx";
import { ArrowIcon, CountUp, Magnetic, Reveal, SplitHeading, ease, finePointer, scrollToId } from "./Ui.jsx";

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
  const titleY = useTransform(scrollYProgress, [0, 1], ["0%", "-30%"]);
  const photoY = useTransform(scrollYProgress, [0, 1], ["0%", "-60%"]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const fadeIn = (d) => ({
    initial: { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : {},
    transition: { duration: 1, ease, delay: d },
  });

  return (
    <section ref={ref} className="hero" id="top" data-zone="Surface">
      <WaterShader />
      <div className="rays" aria-hidden="true"><i /><i /><i /><i /><i /></div>

      <motion.div className="wrap hero-inner" style={reduce ? undefined : { opacity: fade }}>
        <motion.p className="eyebrow" {...fadeIn(0.1)}>
          <span className="pulse" aria-hidden="true" /> Open to senior backend roles
        </motion.p>

        <motion.h1 className="hero-title" aria-label="Sita Neupane" style={reduce ? undefined : { y: titleY }}>
          <span className="line"><Letters text="Sita" start={ready} /></span>
          <span className="line line-2"><em><Letters text="Neupane" start={ready} delay={0.2} /></em></span>
        </motion.h1>

        <div className="hero-bottom">
          <motion.div className="hero-copy" {...fadeIn(0.6)}>
            <p className="lede">
              Senior backend engineer for <b>automotive</b> and <b>fintech</b> platforms. Parts catalogs, dealer integrations,
              payments, ledgers and the AWS they run on. Now building payments at{" "}
              <a href="https://deerx.io" target="_blank" rel="noopener noreferrer">DeerX</a>.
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
            style={reduce ? undefined : { y: photoY }}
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

      <a className="dive" href="#about" onClick={(e) => { e.preventDefault(); scrollToId("about"); }} aria-label="Scroll to the about section">
        <span>Dive in</span>
        <i aria-hidden="true" />
      </a>

      <svg className="waves" viewBox="0 0 2880 120" preserveAspectRatio="none" aria-hidden="true">
        <path className="w1" d="M0 60 C 240 20 480 100 720 60 S 1200 20 1440 60 S 1920 100 2160 60 S 2640 20 2880 60 V120 H0Z" />
        <path className="w2" d="M0 80 C 240 40 480 110 720 80 S 1200 40 1440 80 S 1920 110 2160 80 S 2640 40 2880 80 V120 H0Z" />
      </svg>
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

/* ── About: the paragraph lights up word by word ───────────────────────── */
function LitWord({ word, range, progress }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return <motion.span style={{ opacity }}>{word} </motion.span>;
}

export function About() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = about.split(" ");
  return (
    <section className="wrap statement" id="about" data-zone="Shallows">
      <p className="kicker">About</p>
      <p ref={ref} className="lit">
        {reduce
          ? about
          : words.map((w, i) => <LitWord key={i} word={w} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]} />)}
      </p>
      <div className="facts">
        {facts.map((f, i) => (
          <Reveal key={f.label} className="fact" delay={i * 0.08}>
            <strong><CountUp value={f.value} prefix={f.prefix} suffix={f.suffix} /></strong>
            <span>{f.label}</span>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/* ── Experience: a pipe that fills as you scroll ───────────────────────── */
export function Experience() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.7", "end 0.6"] });
  const fill = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return (
    <section className="section wrap" id="experience" data-zone="Experience">
      <div className="section-head">
        <p className="kicker">Experience</p>
        <SplitHeading parts={[{ t: "Where I've" }, { t: "worked", em: true }]} />
      </div>
      <div className="timeline" ref={ref}>
        <div className="t-pipe" aria-hidden="true"><motion.span className="pipe-fill" style={{ scaleY: fill }} /></div>
        <ol>
          {experience.map((e, i) => (
            <Reveal as="li" key={e.when} delay={i * 0.04}>
              <span className="t-node" aria-hidden="true" />
              <p className="when">{e.when}</p>
              <h3>
                {e.role} ·{" "}
                {e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer">{e.org}</a> : e.org}
              </h3>
              <p>
                {e.text}
                {e.link && <> <a className="inline-link" href={e.link.href} target="_blank" rel="noopener noreferrer">{e.link.label} ↗</a></>}
              </p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ── Work: cards that tilt toward the pointer ──────────────────────────── */
function ProjectCard({ p, i }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 200, damping: 20 });
  const sry = useSpring(ry, { stiffness: 200, damping: 20 });
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glow = useTransform([gx, gy], ([a, b]) => `radial-gradient(420px circle at ${a}% ${b}%, hsl(${p.hue} 90% 70% / 0.22), transparent 60%)`);
  const tilt = finePointer && !reduce;
  const Tag = p.url ? motion.a : motion.div;
  const linkProps = p.url ? { href: p.url, target: "_blank", rel: "noopener noreferrer", "data-cursor": "Visit" } : {};
  return (
    <motion.li
      className="card-wrap"
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, ease, delay: (i % 3) * 0.08 }}
    >
      <Tag
        ref={ref}
        className="card"
        {...linkProps}
        style={tilt ? { rotateX: srx, rotateY: sry } : undefined}
        onPointerMove={tilt ? (e) => {
          const r = ref.current.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          ry.set((px - 0.5) * 10); rx.set((0.5 - py) * 10);
          gx.set(px * 100); gy.set(py * 100);
        } : undefined}
        onPointerLeave={tilt ? () => { rx.set(0); ry.set(0); } : undefined}
      >
        <motion.span className="card-glow" style={{ background: glow }} aria-hidden="true" />
        <span className="card-orb" style={{ "--h": p.hue }} aria-hidden="true" />
        <span className="card-top">
          <span className="badge">{p.tag}</span>
          {p.url && <span className="visit">Visit {p.visit} <ArrowIcon /></span>}
        </span>
        <span className="card-name">{p.name}</span>
        <span className="card-text">{p.text}</span>
        <span className="chips">{p.stack.map((s) => <span className="chip" key={s}>{s}</span>)}</span>
      </Tag>
    </motion.li>
  );
}

export function Work() {
  return (
    <section className="section wrap" id="work" data-zone="Work">
      <div className="section-head">
        <p className="kicker">Selected work</p>
        <SplitHeading parts={[{ t: "Products I've" }, { t: "built on", em: true }]} />
      </div>
      <ul className="cards">
        {projects.map((p, i) => <ProjectCard key={p.name} p={p} i={i} />)}
      </ul>
    </section>
  );
}

/* ── Skills ────────────────────────────────────────────────────────────── */
export function Skills() {
  return (
    <section className="section wrap" id="skills" data-zone="Skills">
      <div className="section-head">
        <p className="kicker">Skills</p>
        <SplitHeading parts={[{ t: "What I" }, { t: "work with", em: true }]} />
      </div>
      <div className="skills">
        {skills.map((g, i) => (
          <Reveal key={g.h} className="skill glass" delay={(i % 3) * 0.06}>
            <h3>{g.h}</h3>
            <ul className="chips">
              {g.items.map((s, k) => (
                <motion.li
                  key={s}
                  className="chip"
                  initial={{ opacity: 0, scale: 0.6 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.15 + k * 0.03 }}
                  whileHover={{ y: -3 }}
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
    <section className="contact" id="contact" data-zone="Seabed">
      <div className="wrap contact-inner">
        <p className="kicker kicker-center">Contact</p>
        <SplitHeading className="contact-title" parts={[{ t: "Let's make" }, { t: "waves.", em: true }]} />
        <Reveal as="p" className="contact-copy">
          Open to senior backend, Rails, Node.js and platform roles, especially in automotive or fintech. Remote or on-site.
        </Reveal>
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
