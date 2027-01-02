import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { Arrow, DetailPanel } from "./FlowerScene.jsx";
import { Preview, TapBadge } from "./Ui.jsx";
import { CinePic, tilt } from "./CinePic.jsx";

/*
  The technology side of the portfolio: editorial section heads, the Domains typography,
  hand-drawn isometric cloud pieces, the project showcase and the skills map.
*/

function useNarrow(query = "(max-width: 760px)") {
  const [narrow, setNarrow] = useState(() => typeof window !== "undefined" && window.matchMedia(query).matches);
  useEffect(() => {
    const m = window.matchMedia(query);
    const on = () => setNarrow(m.matches);
    m.addEventListener("change", on);
    return () => m.removeEventListener("change", on);
  }, [query]);
  return narrow;
}

/* Opening a detail panel from whatever was tapped, and giving focus back to it afterwards. */
export function usePanel() {
  const [open, setOpen] = useState(null);
  const opener = useRef(null);
  const show = (item, e) => {
    opener.current = e.currentTarget;
    const r = e.currentTarget.getBoundingClientRect();
    setOpen({ item, origin: { x: r.left + r.width / 2, y: r.top + r.height / 2 } });
  };
  const close = () => { setOpen(null); setTimeout(() => opener.current?.focus({ preventScroll: true }), 60); };
  const panel = (
    <AnimatePresence>{open && <DetailPanel key={open.item.id} item={open.item} origin={open.origin} flower={null} onClose={close} />}</AnimatePresence>
  );
  return { show, panel };
}

/* Editorial section head: number, huge title, a small note in brackets. */
export function SectionHead({ title, note, light = false, align = "left" }) {
  return (
    <motion.header
      className={`ed-head ${light ? "light" : ""} ${align}`}
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <h2 className="ed-title">{title}</h2>
      {note && <span className="ed-note">({note})</span>}
    </motion.header>
  );
}

/* ── Isometric pieces, drawn in the site's pinks ─────────────────────── */

function Block({ x, y, a = 26, hgt = 30, tone = "pink", slats = 3 }) {
  const t = `iso-${tone}`;
  const top = `${x},${y - hgt - a / 2} ${x + a},${y - hgt} ${x},${y - hgt + a / 2} ${x - a},${y - hgt}`;
  const left = `${x - a},${y - hgt} ${x},${y - hgt + a / 2} ${x},${y + a / 2} ${x - a},${y}`;
  const right = `${x + a},${y - hgt} ${x},${y - hgt + a / 2} ${x},${y + a / 2} ${x + a},${y}`;
  return (
    <g className={t}>
      <ellipse className="iso-shadow" cx={x} cy={y + a / 2 + 4} rx={a * 1.1} ry={a * 0.32} />
      <polygon className="iso-left" points={left} />
      <polygon className="iso-right" points={right} />
      <polygon className="iso-top" points={top} />
      {Array.from({ length: slats }, (_, i) => {
        const yy = y - hgt + 8 + i * ((hgt - 10) / Math.max(slats, 1));
        return <line key={i} className="iso-slat" x1={x - a + 5} y1={yy + 2} x2={x - 4} y2={yy + a / 2 - 1} />;
      })}
    </g>
  );
}

function Database({ x, y, r = 22, hgt = 34 }) {
  return (
    <g className="iso-db">
      <ellipse className="iso-shadow" cx={x} cy={y + 6} rx={r * 1.15} ry={r * 0.35} />
      <path className="iso-left" d={`M${x - r} ${y - hgt} V${y} A${r} ${r * 0.42} 0 0 0 ${x + r} ${y} V${y - hgt} Z`} />
      <path className="iso-ring" d={`M${x - r} ${y - hgt / 2} A${r} ${r * 0.42} 0 0 0 ${x + r} ${y - hgt / 2}`} />
      <ellipse className="iso-top" cx={x} cy={y - hgt} rx={r} ry={r * 0.42} />
    </g>
  );
}

function Cloud({ x, y, s = 1 }) {
  return (
    <g className="iso-cloud" transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse className="iso-shadow" cx="0" cy="30" rx="52" ry="12" />
      <circle cx="-24" cy="4" r="20" />
      <circle cx="4" cy="-8" r="28" />
      <circle cx="30" cy="6" r="18" />
      <rect x="-44" y="4" width="92" height="20" rx="10" />
    </g>
  );
}

function Queue({ x, y, a = 22 }) {
  return (
    <g>
      {[0, 1, 2].map((i) => <Block key={i} x={x} y={y - i * 9} a={a} hgt={6} tone={i % 2 ? "lav" : "pink"} slats={0} />)}
    </g>
  );
}

export const CodeCard = () => (
    <motion.pre
      className="code-card"
      initial={{ opacity: 0, y: 30, rotate: -4 }}
      animate={{ opacity: 1, y: 0, rotate: -2 }}
      transition={{ type: "spring", stiffness: 90, damping: 12, delay: 2.2 }}
    >
      <code>
        <span className="c-k">const</span> <span className="c-v">sita</span> = {"{"}{"\n"}
        {"  "}<span className="c-p">role</span>: <span className="c-s">"Senior Software Developer"</span>,{"\n"}
        {"  "}<span className="c-p">stack</span>: [<span className="c-s">"Rails"</span>, <span className="c-s">"Node.js"</span>, <span className="c-s">"AWS"</span>],{"\n"}
        {"  "}<span className="c-p">years</span>: {"{"} <span className="c-p">rails</span>: <span className="c-n">8</span>, <span className="c-p">node</span>: <span className="c-n">4</span>, <span className="c-p">aws</span>: <span className="c-n">3</span> {"}"},{"\n"}
        {"}"};
      </code>
    </motion.pre>
);

/* Floating cloud and service pieces behind the hero flower, with data dots moving between them. */
export function HeroTech() {
  const reduce = useReducedMotion();
  const links = [
    "M210 300 C 420 200, 560 260, 720 330",
    "M1240 250 C 1050 180, 900 230, 760 320",
    "M130 560 C 360 620, 540 600, 700 560",
    "M1230 640 C 1060 720, 920 650, 780 560",
    "M210 300 C 140 380, 110 470, 130 550",
    "M1240 250 C 1300 380, 1290 520, 1230 640",
  ];
  return (
    <div className="hero-tech" aria-hidden="true">
      <svg viewBox="0 0 1440 900" preserveAspectRatio="xMidYMid slice">
        {links.map((d, i) => (
          <g key={i}>
            <motion.path className="ht-line" d={d} initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.6, delay: 1.6 + i * 0.15, ease: [0.65, 0, 0.35, 1] }} />
            {!reduce && (
              <circle r="4" className="ht-dot">
                <animateMotion dur={`${3.6 + i * 0.5}s`} begin={`${2.4 + i * 0.3}s`} repeatCount="indefinite" path={d} />
              </circle>
            )}
          </g>
        ))}
        <g className="ht-float f1"><Block x={210} y={310} a={34} hgt={46} /></g>
        <g className="ht-float f2"><Database x={130} y={570} r={30} hgt={44} /></g>
        <g className="ht-float f3"><Cloud x={1240} y={240} s={1.05} /></g>
        <g className="ht-float f1"><Block x={1230} y={650} a={30} hgt={40} tone="lav" /></g>
        <g className="ht-float f2"><Queue x={1110} y={800} a={22} /></g>
      </svg>
      <CodeCard />
    </div>
  );
}

/* ── Domains: photo → arrow → name, like the experience timeline ─── */
export function DomainsEditorial({ items }) {
  const { show, panel } = usePanel();
  const reduce = useReducedMotion();
  const narrow = useNarrow();
  return (
    <section className="ed-section" id="domains" aria-label="Domains">
      <div className="ed-inner">
        <SectionHead title="Domains" note="where I've worked deepest" />
        <ol className="dom-tl">
          {items.map((d, i) => {
            const rev = !narrow && i % 2 === 1;
            return (
              <li key={d.id} className={`dom-item ${rev ? "rev" : ""}`}>
                <motion.button
                  type="button"
                  className="dom-media"
                  onClick={(e) => show(d, e)}
                  aria-haspopup="dialog"
                  aria-label={`Open ${d.title}`}
                  initial={reduce ? false : { opacity: 0, scale: 0.7, rotate: rev ? 8 : -8 }}
                  whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                  viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                  transition={{ type: "spring", stiffness: 120, damping: 11 }}
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                  {...tilt(reduce)}
                >
                  <CinePic kind={d.id} image={d.image} alt={d.alt || ""} />
                  <span className="dom-sweep" aria-hidden="true" />
                </motion.button>
                <Arrow dir={narrow ? "down" : rev ? "left" : "right"} />
                <motion.button
                  type="button"
                  className="dom-text"
                  onClick={(e) => show(d, e)}
                  aria-haspopup="dialog"
                  tabIndex={-1}
                  initial={{ opacity: 0, x: narrow ? 0 : rev ? -50 : 50, y: narrow ? 24 : 0 }}
                  whileInView={{ opacity: 1, x: 0, y: 0 }}
                  viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                  transition={{ type: "spring", stiffness: 150, damping: 12, delay: 0.9 }}
                >
                  <span className="dom-word">{d.title}</span>
                  <span className="dom-where">{d.kicker}</span>
                  <Preview text={d.summary} chips={d.chips} align={rev ? "right" : "left"} />
                </motion.button>
              </li>
            );
          })}
        </ol>
      </div>
      {panel}
    </section>
  );
}

/* ── Selected work: dark panel of real screenshots in device frames ─── */
function Device({ kind, src, alt }) {
  if (kind === "phone") {
    return (
      <span className="dev-phone">
        <img src={src} alt={alt} loading="lazy" />
      </span>
    );
  }
  if (kind === "photo") {
    return <img className="dev-photo" src={src} alt={alt} loading="lazy" />;
  }
  return (
    <span className="dev-laptop">
      <span className="dev-screen"><img src={src} alt={alt} loading="lazy" /></span>
      <span className="dev-base" />
    </span>
  );
}

export function SelectedWork({ items }) {
  const { show, panel } = usePanel();
  const reduce = useReducedMotion();
  return (
    <section className="work" id="work" aria-label="Selected work">
      <div className="work-panel">
        <span className="work-spark" aria-hidden="true" />
        <div className="work-top">
          <SectionHead title="Selected work" light />
          <p className="work-intro">
            <span>Products I've built on, </span>from payments and parts ordering to logistics, health and the outdoors.
          </p>
        </div>
        <ul className="work-grid">
          {items.map((w, i) => (
            <motion.li
              key={w.id}
              className={`work-card ${w.wide ? "wide" : ""}`}
              initial={reduce ? false : { opacity: 0, y: 50, scale: 0.97 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1], delay: (i % 3) * 0.09 }}
            >
              <button type="button" className="work-hit" onClick={(e) => show(w, e)} aria-haspopup="dialog" aria-label={`Open ${w.title}`}>
                <span className="work-media"><Device kind={w.device} src={w.shot} alt={`${w.title} screenshot`} /></span>
                <span className="work-label">
                  <strong>{w.title}</strong>
                  <span>{w.kicker}</span>
                </span>
                <TapBadge className="work-badge" />
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
      {panel}
    </section>
  );
}

/* ── Technical expertise: an isometric map of the stack ─── */
const NODES = [
  { id: "rails", label: "Ruby on Rails", group: "lang", kind: "block", desk: [26, 21], mob: [26, 14] },
  { id: "node", label: "Node.js", group: "lang", kind: "block", tone: "lav", desk: [40, 13], mob: [74, 14] },
  { id: "dist", label: "Distributed systems", group: "arch", kind: "big", desk: [50, 32], mob: [50, 40] },
  { id: "aws", label: "AWS", group: "cloud", kind: "cloud", desk: [70, 15], mob: [26, 64] },
  { id: "docker", label: "Docker", group: "cloud", kind: "block", tone: "lav", desk: [84, 27], mob: [74, 64] },
  { id: "pg", label: "PostgreSQL", group: "data", kind: "db", desk: [22, 44], mob: [26, 88] },
  { id: "redis", label: "Redis", group: "data", kind: "db", desk: [36, 52], mob: [74, 88] },
  { id: "graphql", label: "GraphQL", group: "api", kind: "block", desk: [62, 52], mob: [26, 112] },
  { id: "events", label: "Event-driven · SNS/SQS", group: "arch", kind: "queue", desk: [78, 45], mob: [74, 112] },
];
export const EDGES = [["rails", "dist"], ["node", "dist"], ["dist", "aws"], ["aws", "docker"], ["dist", "pg"], ["dist", "redis"], ["pg", "redis"], ["dist", "graphql"], ["dist", "events"], ["events", "aws"]];
export const GROUPS = [
  { id: "lang", label: "Languages", img: "/tech/topic-languages.webp", alt: "A developer desk with code, a terminal and a monitoring dashboard on three screens",
    line: "Ruby on Rails for 8+ years and Node.js for 4+, with TypeScript, NestJS, Express, Next.js and React." },
  { id: "cloud", label: "Cloud", img: "/tech/cloud-servers.webp", alt: "Isometric cloud servers and storage linked by data connections",
    line: "AWS for 3+ years: ECS Fargate, EC2, Lambda, RDS, S3, SNS and SQS, with services packaged in Docker." },
  { id: "data", label: "Data", img: "/tech/topic-data.webp", alt: "A PostgreSQL database drawn as a stack of tables and records",
    line: "PostgreSQL and Redis, with Drizzle ORM, and Sidekiq or pg-boss for background jobs." },
  { id: "api", label: "APIs", img: "/tech/topic-apis.webp", alt: "Two services exchanging a request that returns HTTP/2 200 OK",
    line: "REST and GraphQL APIs and webhooks, documented with OpenAPI." },
  { id: "arch", label: "Architecture", img: "/tech/topic-architecture.webp", alt: "A message queue at the centre of connected services",
    line: "Microservices and event-driven flows on SNS and SQS, so slow work never blocks the main app." },
  { id: "sec", label: "Security", img: "/tech/topic-security.webp", alt: "A shield and lock guarding authenticated, encrypted requests between services",
    line: "Sign-in with AWS Cognito and JWT, keys kept in Secrets Manager, access controlled with IAM.", nodes: ["aws", "graphql"] },
];

export function TechMap({ skills }) {
  const narrow = useNarrow();
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const [group, setGroup] = useState(null);
  const h = narrow ? 126 : 62;
  const W = 1000;
  const k = W / 100;
  const at = (n) => (narrow ? n.mob : n.desk);
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const [auto, setAuto] = useState(0);
  const [touched, setTouched] = useState(false);
  const active = group || GROUPS[auto].id;
  const activeGroup = GROUPS.find((g) => g.id === active);
  const lit = (n) => (activeGroup.nodes ? activeGroup.nodes.includes(n.id) : n.group === active);
  // Until someone picks a group, step through them so each topic gets its moment.
  useEffect(() => {
    if (!inView || touched || group || reduce) return;
    const t = setInterval(() => setAuto((a) => (a + 1) % GROUPS.length), 3800);
    return () => clearInterval(t);
  }, [inView, touched, group, reduce]);
  const scale = narrow ? 1.5 : 1;

  return (
    <section className="ed-section tech" id="skills" aria-label="Technical expertise">
      <div className="ed-inner">
        <SectionHead title="Technical expertise" note="backend, cloud and data" />
        <div className="tm-groups" role="group" aria-label="Highlight a group">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              className={`tm-chip ${active === g.id ? "on" : ""}`}
              aria-pressed={active === g.id}
              onClick={() => { setTouched(true); setGroup(group === g.id ? null : g.id); }}
              onPointerEnter={(e) => e.pointerType === "mouse" && setGroup(g.id)}
              onPointerLeave={(e) => e.pointerType === "mouse" && setGroup(null)}
            >
              {g.label}
            </button>
          ))}
        </div>
        <div className="tm-topic" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeGroup.id}
              className="tm-topic-in"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.18 } }}
              transition={{ type: "spring", stiffness: 200, damping: 20 }}
            >
              <motion.img src={activeGroup.img} alt={activeGroup.alt} loading="lazy" initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }} />
              <span className="tm-topic-text">
                <strong>{activeGroup.label}</strong>
                <span>{activeGroup.line}</span>
              </span>
            </motion.div>
          </AnimatePresence>
        </div>
        <div ref={ref} className="tm" style={{ aspectRatio: `100 / ${h}` }}>
          <svg viewBox={`0 0 ${W} ${h * k}`} aria-hidden="true">
            <defs>
              <pattern id="tm-grid" width="60" height="34.64" patternUnits="userSpaceOnUse">
                <path d="M0 0L60 34.64M0 34.64L60 0" className="tm-gridline" />
              </pattern>
              <radialGradient id="tm-fade">
                <stop offset="0.55" stopColor="#fff" />
                <stop offset="1" stopColor="#fff" stopOpacity="0" />
              </radialGradient>
              <mask id="tm-mask"><rect width="100%" height="100%" fill="url(#tm-fade)" /></mask>
            </defs>
            <rect width={W} height={h * k} fill="url(#tm-grid)" mask="url(#tm-mask)" />
            {EDGES.map(([a, b], i) => {
              const [x1, y1] = at(byId[a]);
              const [x2, y2] = at(byId[b]);
              const d = `M${x1 * k} ${y1 * k} L${x2 * k} ${y2 * k}`;
              const on = lit(byId[a]) || lit(byId[b]);
              return (
                <g key={`${a}-${b}`}>
                  <motion.path
                    d={d}
                    className={`tm-edge ${on ? "on" : ""}`}
                    initial={{ pathLength: 0 }}
                    animate={inView ? { pathLength: 1 } : {}}
                    transition={{ duration: 0.9, delay: 0.4 + i * 0.08 }}
                  />
                  {inView && !reduce && (
                    <circle r={narrow ? 6 : 4} className={`tm-dot ${on ? "on" : ""}`}>
                      <animateMotion dur={`${2.6 + (i % 4) * 0.5}s`} begin={`${1.2 + i * 0.15}s`} repeatCount="indefinite" path={d} />
                    </circle>
                  )}
                </g>
              );
            })}
            {NODES.map((n, i) => {
              const [x, y] = at(n);
              const cx = x * k;
              const cy = y * k + 18 * scale;
              return (
                <motion.g
                  key={n.id}
                  className={`tm-node tm-${n.group} ${lit(n) ? "on" : ""} ${!lit(n) ? "dim" : ""}`}
                  initial={reduce ? false : { opacity: 0, y: -40 }}
                  animate={inView ? { opacity: 1, y: lit(n) ? -10 : 0 } : {}}
                  transition={{ type: "spring", stiffness: 160, damping: 11 }}
                >
                  <g transform={`translate(${cx} ${cy}) scale(${scale}) translate(${-cx} ${-cy})`}>
                    {n.kind === "db" && <Database x={cx} y={cy} r={22} hgt={30} />}
                    {n.kind === "cloud" && <Cloud x={cx} y={cy - 18} s={0.8} />}
                    {n.kind === "queue" && <Queue x={cx} y={cy} a={24} />}
                    {n.kind === "block" && <Block x={cx} y={cy} a={24} hgt={30} tone={n.tone} />}
                    {n.kind === "big" && <Block x={cx} y={cy} a={38} hgt={48} tone="lav" slats={4} />}
                  </g>
                </motion.g>
              );
            })}
          </svg>
          {NODES.map((n) => {
            const [x, y] = at(n);
            return (
              <span
                key={n.id}
                className={`tm-label ${lit(n) ? "on" : ""} ${n.kind === "big" ? "big" : ""}`}
                style={{ left: `${x}%`, top: `${((y + (narrow ? 8 : 5.5)) / h) * 100}%` }}
              >
                {n.label}
              </span>
            );
          })}
        </div>
        <SkillGrid skills={skills} />
      </div>
    </section>
  );
}

export function SkillGrid({ skills }) {
  return <div className="sg-grid">{skills.map((g, i) => <SkillGraph key={g.h} group={g} index={i} img={SKILL_NODES[i]?.img} />)}</div>;
}

/* Small pictures for the six skill groups. */
const SKILL_NODES = [
  { img: "/tech/orbit-code.webp" },
  { img: "/tech/orbit-cloud.webp" },
  { img: "/tech/orbit-db.webp" },
  { img: "/tech/orbit-card.webp" },
  { img: "/tech/orbit-server.webp" },
  { img: "/tech/orbit-chart.webp" },
];

/*
  One skill group as a small graph in the same style as the project diagrams: the group in the middle
  with its picture, every skill on a curved line with data flowing along it.
*/
function SkillGraph({ group, index, img }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -12% 0px" });
  const [hot, setHot] = useState(null);
  const items = group.items;
  // Up to 10 skills sit on one ring; bigger groups use an inner and an outer ring.
  const two = items.length > 10;
  const inner = two ? Math.ceil(items.length * 0.42) : items.length;
  const place = (i) => {
    const onInner = i < inner;
    const n = onInner ? inner : items.length - inner;
    const k = onInner ? i : i - inner;
    const r = two ? (onInner ? 30 : 45) : 39;
    const a = (k / n) * Math.PI * 2 - Math.PI / 2 + (onInner ? 0 : Math.PI / n);
    return { x: 50 + r * Math.cos(a), y: 50 + r * Math.sin(a) * 0.86 };
  };
  const curve = (p, i) => {
    const mx = (50 + p.x) / 2, my = (50 + p.y) / 2;
    const dx = p.x - 50, dy = p.y - 50, b = i % 2 ? 0.16 : -0.16;
    return `M50 50 Q${mx - dy * b} ${my + dx * b} ${p.x} ${p.y}`;
  };
  return (
    <div ref={ref} className="sg" onPointerLeave={() => setHot(null)}>
      <svg className="sg-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {items.map((it, i) => {
          const d = curve(place(i), i);
          return (
            <g key={it}>
              <motion.path
                d={d}
                className={`sg-line ${hot === it ? "on" : ""}`}
                initial={reduce ? false : { pathLength: 0 }}
                animate={inView ? { pathLength: 1 } : {}}
                transition={{ duration: 0.7, delay: 0.2 + index * 0.08 + i * 0.04, ease: [0.65, 0, 0.35, 1] }}
              />
              {inView && !reduce && i % 2 === 0 && (
                <circle r="1.1" className={`sg-dot ${hot === it ? "on" : ""}`}>
                  <animateMotion dur={`${2.6 + (i % 4) * 0.5}s`} begin={`${1 + index * 0.1 + i * 0.12}s`} repeatCount="indefinite" path={d} />
                </circle>
              )}
            </g>
          );
        })}
      </svg>
      <motion.span
        className="sg-hub"
        initial={reduce ? false : { scale: 0 }}
        animate={inView ? { scale: 1 } : {}}
        transition={{ type: "spring", stiffness: 220, damping: 12, delay: 0.1 + index * 0.08 }}
      >
        {img && <img className="sg-hub-img" src={img} alt="" aria-hidden="true" />}
        <h3>{group.h}</h3>
      </motion.span>
      <ul className="sg-items">
        {items.map((it, i) => {
          const p = place(i);
          return (
            <motion.li
              key={it}
              className={`sg-item ${hot === it ? "on" : ""}`}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              initial={reduce ? false : { scale: 0, opacity: 0 }}
              animate={inView ? { scale: hot === it ? 1.1 : 1, opacity: 1 } : {}}
              transition={{ type: "spring", stiffness: 320, damping: 14, delay: inView && !hot ? 0.5 + index * 0.08 + i * 0.05 : 0 }}
              onPointerEnter={() => setHot(it)}
            >
              {it}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
