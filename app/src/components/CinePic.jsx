import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

/*
  A domain picture with a cinematic layer over it. It catches a light that follows the mouse; dust,
  grain and a vignette give it depth. Each domain then has its own motion drawn on top of the
  picture: a scan over the car, coins into the wallet, a flickering hologram in the warehouse,
  light pulses along the health data streams. All of it is CSS and SVG, so it is light enough
  for phones; with reduced motion only the still picture shows.
*/

const P = (d, dur, delay = 0, r = 0.9) => ({ d, dur, delay, r });

// Paths and points are in % of the picture (viewBox 0 0 100 100).
const FX = {
  automotive: {
    tags: [
      { text: "Body shell", at: [40, 15], side: "right" },
      { text: "Engine block", at: [60, 29], side: "left" },
      { text: "Gearbox", at: [30, 74], side: "right" },
      { text: "Brake disc", at: [79, 58], side: "left" },
    ],
    flows: [],
    pulses: [[60, 29], [79, 66]],
  },
  fintech: {
    tags: [],
    flows: [
      P("M28 40 Q 34 50 46 61", 2.6, 0, 0.9),
      P("M26 42 Q 38 52 48 62", 3.1, 1.1, 0.7),
      P("M93 27 Q 68 36 52 59", 3.4, 0.4, 1),
      P("M86 40 Q 66 46 50 60", 2.9, 1.6, 0.8),
      P("M78 20 Q 62 40 49 59", 3.8, 2.2, 0.7),
    ],
    pulses: [[47, 64]],
  },
  warehousing: {
    tags: [],
    flows: [P("M10 98 L 46 60", 3, 0, 0.6), P("M90 98 L 54 60", 3.4, 1.2, 0.6), P("M50 100 L 50 62", 2.6, 0.6, 0.6)],
    pulses: [[44, 76], [62, 74], [34, 86]],
    holo: [30, 18, 45, 33],
  },
  healthcare: {
    tags: [],
    flows: [
      P("M0 53 C 18 46 40 50 62 41", 3.2, 0, 1),
      P("M2 88 C 28 76 46 68 60 52", 3.8, 0.8, 1),
      P("M30 100 C 36 82 46 64 58 47", 3.4, 1.6, 0.9),
      P("M100 60 C 86 62 74 64 64 54", 3, 0.4, 0.8),
      P("M8 64 C 22 60 30 70 44 82", 4.2, 2.1, 0.8),
    ],
    pulses: [[24, 27], [25, 52], [38, 67], [65, 62], [61, 32]],
  },
};

// The experience photos: lit windows, glowing screens with code typing itself, pulsing lights.
const CODE = [0.82, 0.55, 0.7, 0.38, 0.9, 0.6, 0.46];
Object.assign(FX, {
  "co-deerx": { tone: "warm", tags: [], pulses: [[32, 40], [41, 50], [45, 68], [28, 63], [60, 58], [73, 64], [52, 34]], flows: [P("M4 8 L 34 26", 5, 1, 0.5)] },
  "co-gogroup": { tone: "cool", tags: [], code: [42, 54, 17, 14], pulses: [[68, 54], [81, 53]], flows: [] },
  "co-tai": { tone: "warm", tags: [], code: [27, 27, 23, 32], pulses: [[2, 3], [19, 13], [40, 13], [72, 13], [97, 12], [70, 42]], flows: [] },
  "co-kotuko": { tone: "cool", tags: [], code: [25, 13, 26, 20], pulses: [[16, 24], [37, 30]], flows: [] },
  "co-microsoft-innovation-center": { tone: "mono", tags: [], code: [48, 30, 36, 26], pulses: [[27, 24]], flows: [] },
});

/** Pointer tilt for a card: CSS variables drive a small 3D tilt and a light that follows the mouse. */
export function tilt(reduce) {
  if (reduce) return {};
  return {
    onPointerMove: (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      el.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${((x - 0.5) * 12).toFixed(2)}deg`);
      el.style.setProperty("--lx", `${(x * 100).toFixed(1)}%`);
      el.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
    },
    onPointerLeave: (e) => {
      e.currentTarget.style.setProperty("--rx", "0deg");
      e.currentTarget.style.setProperty("--ry", "0deg");
    },
  };
}

const MOTES = Array.from({ length: 12 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  delay: `${-(i * 1.7) % 9}s`,
  dur: `${7 + (i % 5) * 1.6}s`,
  size: `${2 + (i % 3)}px`,
}));

/** `bare` draws only the moving details, for a photo whose layers are shown separately. */
export function CinePic({ kind, image, alt, bare = false }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const svg = useRef(null);
  const fx = FX[kind] || { tags: [], flows: [], pulses: [] };

  // SVG animations pause while the picture is off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    const io = new IntersectionObserver(([e]) => {
      el.classList.toggle("is-on", e.isIntersecting);
      if (svg.current) (e.isIntersecting ? svg.current.unpauseAnimations() : svg.current.pauseAnimations());
    }, { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  if (reduce) return <img src={image} alt={alt} loading="lazy" />;

  return (
    <span ref={ref} className={`cine-pic ${bare ? "bare" : ""} cine-${kind} ${fx.tone ? `cine-${fx.tone}` : ""}`}>
      {!bare && <img className="cine-img" src={image} alt={alt} loading="lazy" />}
      <span className="cine-over">
      {fx.holo && <span className="cine-holo" style={{ left: `${fx.holo[0]}%`, top: `${fx.holo[1]}%`, width: `${fx.holo[2]}%`, height: `${fx.holo[3]}%` }} aria-hidden="true" />}
      {kind === "automotive" && <span className="cine-clip" aria-hidden="true"><span className="cine-scan" /></span>}
      {kind === "warehousing" && <span className="cine-floor" aria-hidden="true" />}
      <svg ref={svg} className="cine-fx" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        {fx.flows.map((f, i) => (
          <g key={i}>
            <path className="cine-trail" d={f.d} style={{ animationDelay: `${f.delay}s`, animationDuration: `${f.dur}s` }} />
            {[0, 0.33, 0.66].map((o) => (
              <circle key={o} className="cine-dot" r={f.r} opacity="0">
                <animateMotion dur={`${f.dur}s`} begin={`${f.delay + o * f.dur}s`} repeatCount="indefinite" path={f.d} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur={`${f.dur}s`} begin={`${f.delay + o * f.dur}s`} repeatCount="indefinite" />
              </circle>
            ))}
          </g>
        ))}
      </svg>
      {fx.code && (
        <span className="cine-code" style={{ left: `${fx.code[0]}%`, top: `${fx.code[1]}%`, width: `${fx.code[2]}%`, height: `${fx.code[3]}%` }} aria-hidden="true">
          {CODE.map((w, i) => <i key={i} style={{ width: `${w * 100}%`, animationDelay: `${i * 0.45}s`, marginLeft: `${(i % 3) * 8}%` }} />)}
        </span>
      )}
      {fx.pulses.map(([x, py], i) => (
        <span key={i} className="cine-pulse" style={{ left: `${x}%`, top: `${py}%`, animationDelay: `${i * 0.7}s` }} aria-hidden="true" />
      ))}
      {fx.tags.map((t, i) => (
        <span key={t.text} className={`cine-tag ${t.side}`} style={{ left: `${t.at[0]}%`, top: `${t.at[1]}%`, "--d": `${0.9 + i * 0.25}s` }} aria-hidden="true">
          <i className="cine-tag-dot" />
          <svg className="cine-tag-lead" viewBox="0 0 56 28"><path d="M0 28 L20 4 H56" /></svg>
          <span className="cine-tag-text">{t.text}</span>
        </span>
      ))}
      <span className="cine-motes" aria-hidden="true">
        {MOTES.map((m, i) => <i key={i} style={{ left: m.left, animationDelay: m.delay, animationDuration: m.dur, width: m.size, height: m.size }} />)}
      </span>
      <span className="cine-light" aria-hidden="true" />
      <span className="cine-grain" aria-hidden="true" />
      </span>
      <span className="cine-vignette" aria-hidden="true" />
    </span>
  );
}
