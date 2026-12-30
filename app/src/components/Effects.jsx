import { useContext, useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { ThemeContext } from "../theme.js";
import { finePointer } from "./Ui.jsx";

/* ── Intro: water rises through the name ───────────────────────────────── */
export function Loader({ onDone }) {
  const reduce = useReducedMotion();
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (reduce) { onDone(); return; }
    const c = animate(0, 100, {
      duration: 1.6, ease: [0.65, 0, 0.35, 1],
      onUpdate: (v) => setPct(Math.round(v)),
      onComplete: () => setTimeout(onDone, 200),
    });
    return () => c.stop();
  }, [reduce, onDone]);
  const rise = 160 - pct * 1.95;
  return (
    <motion.div
      className="loader"
      aria-hidden="true"
      initial={{ clipPath: "circle(150% at 50% 50%)" }}
      exit={{ clipPath: "circle(0% at 50% 50%)", transition: { duration: 0.9, ease: [0.76, 0, 0.24, 1] } }}
    >
      <svg className="loader-word" viewBox="0 0 600 170">
        <defs>
          <clipPath id="loader-clip">
            <text x="300" y="128" textAnchor="middle">Sita</text>
          </clipPath>
        </defs>
        <text className="loader-outline" x="300" y="128" textAnchor="middle">Sita</text>
        <g clipPath="url(#loader-clip)">
          <g style={{ transform: `translateY(${rise}px)` }}>
            <path className="loader-water" d="M0 20 Q 75 0 150 20 T 300 20 T 450 20 T 600 20 T 750 20 T 900 20 T 1050 20 T 1200 20 V 260 H 0 Z" />
          </g>
        </g>
      </svg>
      <p className="loader-count">{pct}%</p>
    </motion.div>
  );
}

/* ── Water shader: caustics plus ripples where you move and click ──────── */
const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec3 uLight;
uniform vec4 uRipples[10];

float caustic(vec2 uv, float t) {
  vec2 p = mod(uv * 6.28318, 6.28318) - 250.0;
  vec2 i = p;
  float c = 1.0;
  float inten = 0.005;
  for (int n = 0; n < 5; n++) {
    float tt = t * (1.0 - (3.5 / float(n + 1)));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(p.x / (sin(i.x + tt) / inten), p.y / (cos(i.y + tt) / inten)));
  }
  c /= 5.0;
  c = 1.17 - pow(c, 1.4);
  return pow(abs(c), 8.0);
}

void main() {
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = frag / uRes;
  vec2 disp = vec2(0.0);
  float ring = 0.0;
  for (int k = 0; k < 10; k++) {
    vec4 r = uRipples[k];
    float age = uTime - r.z;
    if (r.w <= 0.0 || age < 0.0 || age > 3.5) continue;
    vec2 d = frag - r.xy;
    float dist = length(d) + 0.001;
    float front = age * 320.0;
    float band = exp(-pow((dist - front) / 26.0, 2.0)) * exp(-age * 1.3) * r.w;
    disp += (d / dist) * band * 18.0;
    ring += band;
  }
  float scale = 1.0 / min(uRes.x, uRes.y);
  vec2 cuv = (frag + disp) * scale * 1.35;
  float c = caustic(cuv, uTime * 0.32 + 23.0);
  vec3 base = mix(uBottom, uTop, smoothstep(0.0, 1.0, uv.y));
  float depthFade = 0.25 + 0.75 * uv.y;
  vec3 col = base + uLight * c * 0.42 * depthFade;
  col += uLight * exp(-length(frag - uMouse) * scale * 4.0) * 0.07;
  col += uLight * ring * 0.18;
  gl_FragColor = vec4(col, 1.0);
}`;

const PALETTE = {
  dark: { top: [0.23, 0.12, 0.43], bottom: [0.078, 0.043, 0.14], light: [0.95, 0.86, 1.0] },
  light: { top: [0.86, 0.78, 1.0], bottom: [0.97, 0.955, 1.0], light: [1.0, 1.0, 1.0] },
};

export function WaterShader() {
  const ref = useRef(null);
  const theme = useContext(ThemeContext);
  const themeRef = useRef(theme);
  const reduce = useReducedMotion();
  const drawRef = useRef(null);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = ref.current;
    const gl = canvas && (canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "low-power" }));
    if (!gl) return;
    const compile = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram();
    gl.attachShader(prog, vs); gl.attachShader(prog, fs); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const u = (n) => gl.getUniformLocation(prog, n);
    const uRes = u("uRes"), uTime = u("uTime"), uMouse = u("uMouse"), uTop = u("uTop"), uBottom = u("uBottom"), uLight = u("uLight"), uRipples = u("uRipples");

    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const ripples = new Float32Array(40);
    let next = 0, W = 1, H = 1, mouse = [-9999, -9999], visible = true, raf = 0, lastDrop = 0;
    const start = performance.now();
    const now = () => (performance.now() - start) / 1000;

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width * dpr)); H = Math.max(1, Math.round(r.height * dpr));
      canvas.width = W; canvas.height = H;
      gl.viewport(0, 0, W, H);
    };
    const addRipple = (cx, cy, strength) => {
      const r = canvas.getBoundingClientRect();
      ripples.set([(cx - r.left) * dpr, (r.bottom - cy) * dpr, now(), strength], next * 4);
      next = (next + 1) % 10;
    };
    const draw = () => {
      const pal = PALETTE[themeRef.current] || PALETTE.dark;
      gl.uniform2f(uRes, W, H);
      gl.uniform1f(uTime, now());
      gl.uniform2f(uMouse, mouse[0], mouse[1]);
      gl.uniform3fv(uTop, pal.top); gl.uniform3fv(uBottom, pal.bottom); gl.uniform3fv(uLight, pal.light);
      gl.uniform4fv(uRipples, ripples);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };
    const loop = () => {
      if (visible && !document.hidden) draw();
      raf = requestAnimationFrame(loop);
    };

    const host = canvas.parentElement;
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse = [(e.clientX - r.left) * dpr, (r.bottom - e.clientY) * dpr];
      const t = performance.now();
      if (t - lastDrop > 140) { addRipple(e.clientX, e.clientY, 0.45); lastDrop = t; }
    };
    const onDown = (e) => addRipple(e.clientX, e.clientY, 1.2);
    host.addEventListener("pointermove", onMove, { passive: true });
    host.addEventListener("pointerdown", onDown);
    const io = new IntersectionObserver((es) => { visible = es[0].isIntersecting; });
    io.observe(host);
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    drawRef.current = draw;
    if (reduce) draw();
    else raf = requestAnimationFrame(loop);
    canvas.classList.add("on");

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect(); ro.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerdown", onDown);
    };
  }, [reduce]);

  // With animation off the surface is drawn once, so draw it again when the theme changes.
  useEffect(() => { if (reduce && drawRef.current) drawRef.current(); }, [theme, reduce]);

  return <canvas ref={ref} className="water" aria-hidden="true" />;
}

/* ── Bubbles rising across the page ────────────────────────────────────── */
export function Bubbles() {
  const ref = useRef(null);
  const theme = useContext(ThemeContext);
  const themeRef = useRef(theme);
  const reduce = useReducedMotion();
  themeRef.current = theme;
  useEffect(() => {
    if (reduce) return;
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, list = [], raf = 0;
    const make = (anywhere) => ({
      x: Math.random() * W, y: anywhere ? Math.random() * H : H + 20,
      r: 1.5 + Math.random() * 5.5, v: 0.25 + Math.random() * 0.7, a: Math.random() * 6.28, s: 0.6 + Math.random() * 1.4,
    });
    const size = () => {
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      list = Array.from({ length: W < 700 ? 12 : 24 }, () => make(true));
    };
    const frame = () => {
      if (!document.hidden) {
        ctx.clearRect(0, 0, W, H);
        const light = themeRef.current === "light";
        const violet = light ? "rgba(124,58,237,0.32)" : "rgba(200,170,255,0.3)";
        const pink = light ? "rgba(219,39,119,0.3)" : "rgba(255,122,198,0.3)";
        const shine = light ? "rgba(255,255,255,0.85)" : "rgba(243,232,255,0.55)";
        for (let i = 0; i < list.length; i++) {
          const b = list[i];
          b.y -= b.v; b.a += 0.02 * b.s;
          const x = b.x + Math.sin(b.a) * 6 * b.s;
          if (b.y < -20) list[i] = make(false);
          ctx.beginPath(); ctx.arc(x, b.y, b.r, 0, Math.PI * 2);
          ctx.strokeStyle = i % 3 ? violet : pink; ctx.lineWidth = 1; ctx.stroke();
          ctx.beginPath(); ctx.arc(x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.28, 0, Math.PI * 2);
          ctx.fillStyle = shine; ctx.fill();
        }
      }
      raf = requestAnimationFrame(frame);
    };
    size();
    window.addEventListener("resize", size);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", size); };
  }, [reduce]);
  return <canvas ref={ref} className="bubbles" aria-hidden="true" />;
}

/* ── Bubble cursor ─────────────────────────────────────────────────────── */
export function Cursor() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.6 });
  const [mode, setMode] = useState({ kind: "", label: "" });
  const enabled = finePointer && !reduce;

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add("has-cursor");
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    const over = (e) => {
      const tagged = e.target.closest("[data-cursor]");
      if (tagged) { setMode({ kind: "view", label: tagged.dataset.cursor }); return; }
      setMode({ kind: e.target.closest("a, button") ? "link" : "", label: "" });
    };
    const leave = () => { x.set(-100); y.set(-100); };
    window.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerleave", leave);
    return () => {
      document.documentElement.classList.remove("has-cursor");
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerleave", leave);
    };
  }, [enabled, x, y]);

  if (!enabled) return null;
  return (
    <div className={`cursor ${mode.kind ? `is-${mode.kind}` : ""}`} aria-hidden="true">
      <motion.span className="cursor-ring" style={{ x: rx, y: ry }} />
      <motion.span className="cursor-dot" style={{ x, y }} />
      <motion.span className="cursor-label" style={{ x: rx, y: ry }}>{mode.label}</motion.span>
    </div>
  );
}

/* ── Depth gauge and the darkening as you dive ─────────────────────────── */
export function Depth() {
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 30 });
  const abyss = useTransform(smooth, [0, 0.8], [0, 1]);
  const [meters, setMeters] = useState(0);
  const [zone, setZone] = useState("Surface");
  useMotionValueEvent(smooth, "change", (v) => setMeters(Math.round(v * 240)));
  useEffect(() => {
    const zones = Array.from(document.querySelectorAll("[data-zone]"));
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setZone(e.target.dataset.zone); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    zones.forEach((z) => io.observe(z));
    return () => io.disconnect();
  }, []);
  return (
    <>
      <motion.div className="abyss" aria-hidden="true" style={{ opacity: abyss }} />
      <div className="gauge" aria-hidden="true">
        <span className="gauge-zone">{zone}</span>
        <div className="gauge-track"><motion.span className="gauge-fill" style={{ scaleY: smooth }} /></div>
        <span className="gauge-num">{meters} m</span>
      </div>
    </>
  );
}
