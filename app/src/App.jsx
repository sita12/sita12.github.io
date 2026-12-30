import { useEffect, useState } from "react";
import { about, education, experience, featured, nav, person, skills } from "./data.js";

/* ── Icons ─────────────────────────────────────────────────────────────── */
const Arrow = () => (
  <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" /></svg>
);
const Sun = () => (
  <svg className="icon i-sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
);
const Moon = () => (
  <svg className="icon i-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" /></svg>
);

function toggleTheme() {
  const root = document.documentElement;
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  try { localStorage.setItem("theme", next); } catch (e) { /* storage blocked */ }
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0B1220" : "#F7F6F2");
}

/* ── Nav ───────────────────────────────────────────────────────────────── */
function Nav() {
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-40% 0px -55% 0px" });
    ["top", "about", ...nav.map((n) => n.id), "education"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); window.removeEventListener("keydown", onKey); };
  }, []);

  const links = nav.map((n) => (
    <li key={n.id}>
      <a href={`#${n.id}`} className={active === n.id ? "active" : undefined} aria-current={active === n.id ? "true" : undefined} onClick={() => setOpen(false)}>
        {n.label}
      </a>
    </li>
  ));

  return (
    <header className={`nav${scrolled ? " scrolled" : ""}`}>
      <div className="wrap nav-inner">
        <a className="brand" href="#top" aria-label="Sita Neupane, back to top">Sita Neupane</a>
        <nav aria-label="Sections" className="nav-desktop"><ul>{links}</ul></nav>
        <div className="nav-actions">
          <button className="icon-btn" type="button" onClick={toggleTheme} aria-label="Switch between light and dark theme">
            <Sun /><Moon />
          </button>
          <a className="btn btn-small" href={person.resume} download>Resume</a>
          <button className="icon-btn menu-btn" type="button" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
            <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 8h16M4 16h16" />}
            </svg>
          </button>
        </div>
      </div>
      <nav id="menu" aria-label="Sections menu" className={`menu${open ? " open" : ""}`}><ul className="wrap">{links}</ul></nav>
    </header>
  );
}

/* ── Sections ──────────────────────────────────────────────────────────── */
function Hero() {
  return (
    <section className="hero wrap" id="top" aria-labelledby="hero-name">
      <div className="hero-text">
        <p className="eyebrow"><span className="status" aria-hidden="true" />Open to senior backend roles</p>
        <h1 id="hero-name">{person.name}</h1>
        <p className="hero-role">{person.role}</p>
        <p className="hero-summary">{person.summary}</p>
        <div className="cta">
          <a className="btn" href={person.resume} download>Resume</a>
          <a className="btn btn-ghost" href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a>
          <a className="btn btn-ghost" href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a>
          <a className="btn btn-ghost" href={`mailto:${person.email}`}>Email</a>
        </div>
      </div>
      <img className="hero-photo" src="/profile.jpg" alt="Portrait of Sita Neupane" width="360" height="360" decoding="async" fetchpriority="high" />
    </section>
  );
}

function About() {
  return (
    <section className="section wrap" id="about" aria-labelledby="about-title">
      <div className="section-head reveal">
        <h2 id="about-title" className="kicker">About</h2>
      </div>
      <p className="about reveal">{about.join(" ")}</p>
    </section>
  );
}

function Work() {
  return (
    <section className="section wrap" id="work" aria-labelledby="work-title">
      <div className="section-head reveal">
        <p className="kicker">Featured work</p>
        <h2 id="work-title">Automotive and <em>fintech</em></h2>
      </div>
      <div className="cards">
        {featured.map((p) => (
          <article className="card reveal" id={p.id} key={p.id}>
            <h3>{p.name}</h3>
            <p className="meta">{p.org} · {p.when}</p>
            <p className="line">{p.line}</p>
            <ul className="bullets">{p.bullets.map((b) => <li key={b}>{b}</li>)}</ul>
            <ul className="chips" aria-label="Technologies">{p.chips.map((c) => <li key={c}>{c}</li>)}</ul>
            <a className="visit" href={p.url} target="_blank" rel="noopener noreferrer">
              Visit site<span className="sr-only"> for {p.name}</span> <Arrow />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function Experience() {
  return (
    <section className="section wrap" id="experience" aria-labelledby="exp-title">
      <div className="section-head reveal">
        <p className="kicker">Experience</p>
        <h2 id="exp-title">Where I've <em>worked</em></h2>
      </div>
      <ol className="timeline">
        {experience.map((e) => (
          <li className="reveal" key={e.when}>
            <p className="when">{e.when}</p>
            <div>
              <h3>{e.role} <span className="org">· {e.org}</span></h3>
              <p>
                {e.text}
                {e.links?.map((l, i) => (
                  <span key={l.href}>{i === 0 ? " " : " and "}<a href={l.href} target="_blank" rel="noopener noreferrer">{l.label}</a></span>
                ))}
                {e.tail ? `, with ${e.tail}` : e.links ? "." : ""}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function Skills() {
  return (
    <section className="section wrap" id="skills" aria-labelledby="skills-title">
      <div className="section-head reveal">
        <p className="kicker">Skills</p>
        <h2 id="skills-title">What I <em>work with</em></h2>
      </div>
      <dl className="skills">
        {skills.map((g) => (
          <div className="skill reveal" key={g.h}>
            <dt>{g.h}</dt>
            <dd><ul className="chips">{g.items.map((s) => <li key={s}>{s}</li>)}</ul></dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Education() {
  return (
    <section className="section wrap" id="education" aria-labelledby="edu-title">
      <div className="section-head reveal">
        <h2 id="edu-title" className="kicker">Education</h2>
      </div>
      <ul className="edu">
        {education.map((x) => <li className="reveal" key={x.h}><b>{x.h}</b><span>{x.p}</span></li>)}
      </ul>
    </section>
  );
}

function Contact() {
  return (
    <section className="section wrap contact" id="contact" aria-labelledby="contact-title">
      <div className="contact-box reveal">
        <p className="kicker">Contact</p>
        <h2 id="contact-title">Let's <em>talk</em></h2>
        <p>Open to senior backend roles, especially in automotive or fintech. Remote or on-site.</p>
        <a className="mail" href={`mailto:${person.email}`}>{person.email}</a>
        <ul className="contact-links">
          <li><a href={person.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn</a></li>
          <li><a href={person.github} target="_blank" rel="noopener noreferrer">GitHub</a></li>
          <li><a href={person.resume} download>Resume (PDF)</a></li>
        </ul>
      </div>
    </section>
  );
}

/* ── Fade sections in as they scroll into view ─────────────────────────── */
function useReveal() {
  useEffect(() => {
    const items = Array.from(document.querySelectorAll(".reveal"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    // Anything already on screen stays visible, so the pre-rendered page never flashes.
    items.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in"); });
    document.documentElement.classList.add("js");
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px" });
    items.forEach((el) => { if (!el.classList.contains("in")) io.observe(el); });
    return () => io.disconnect();
  }, []);
}

export default function App() {
  useReveal();
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <main id="main">
        <Hero />
        <About />
        <Work />
        <Experience />
        <Skills />
        <Education />
        <Contact />
      </main>
      <footer className="wrap footer">
        <p>© 2026 Sita Neupane</p>
        <a href="#top">Back to top</a>
      </footer>
    </>
  );
}
