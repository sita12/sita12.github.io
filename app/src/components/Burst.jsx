import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { scrollToId } from "./Ui.jsx";

/* The page side of a 3D section: a pinned stage, its heading, and a label for every piece. */

let works;
/** True when the visitor's browser can draw 3D and has not asked for less motion. */
export function useCan3D() {
  const reduce = useReducedMotion();
  if (works === undefined) {
    try { const c = document.createElement("canvas").getContext("webgl2"); works = !!c; c?.getExtension("WEBGL_lose_context")?.loseContext(); } catch (e) { works = false; }
  }
  return works && !reduce;
}

/** Keeps the 3D alive only while the section is near the screen. */
export function useStage(host, view, config) {
  const [open, setOpen] = useState(false);
  const live = useRef({ active: null });
  const setup = useRef(config);
  useEffect(() => {
    if (!host.current || !view.current) return;
    let stop = null, near = false, gone = false;
    const watch = new IntersectionObserver(async ([e]) => {
      near = e.isIntersecting;
      if (!near) { stop?.(); stop = null; return; }
      const { mount } = await import("./stage3d.js");
      if (near && !gone && !stop) stop = mount({ ...setup.current, host: host.current, view: view.current, live: live.current, onOpen: setOpen });
    }, { rootMargin: "1100px" });
    watch.observe(host.current);
    return () => { gone = true; watch.disconnect(); stop?.(); };
  }, [host, view]);
  return { open, live };
}

const curve = ([x1, y1], [x2, y2], bend) => `M${x1} ${y1} Q${(x1 + x2) / 2 - (y2 - y1) * bend} ${(y1 + y2) / 2 + (x2 - x1) * bend} ${x2} ${y2}`;

export function Links({ nodes, links, active, spot }) {
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  return (
    <svg className={`bx-links ${spot}`} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      {links.map(([a, b], i) => {
        const d = curve(by[a][spot], by[b][spot], i % 2 ? 0.1 : -0.1);
        return <g key={a + b} className={`t-${by[b].tint} ${active?.includes(a) || active?.includes(b) ? "on" : ""}`}><path pathLength="1" className="bx-wire" d={d} /><path className="bx-flow" d={d} /></g>;
      })}
    </svg>
  );
}

export function Burst({ id, label, className = "", head, nodes, links = [], pose, active = null, onPick, pressable = false, children }) {
  const host = useRef(null), view = useRef(null);
  const { open, live } = useStage(host, view, { nodes, pose, mode: "pin" });
  useEffect(() => { live.current.active = active; });
  return (
    <section id={id} ref={host} className={`bx ${className} ${open ? "open" : ""}`} aria-label={label} data-pinned="">
      <div className="bx-stage">
        {links.length > 0 && ["desk", "mob"].map((s) => <Links key={s} nodes={nodes} links={links} active={active} spot={s} />)}
        <div ref={view} className="bx-view" aria-hidden="true" />
        {head}
        <ul className="bx-nodes">
          {nodes.map((n, i) => (
            <li key={n.id} className={`t-${n.tint} ${n.side || "under"} ${active?.includes(n.id) ? "on" : ""}`}
              style={{ "--x": n.desk[0], "--y": n.desk[1], "--s": n.size, "--mx": n.mob[0], "--my": n.mob[1], "--ms": n.sizeMob, "--i": i }}>
              <button type="button" onClick={(e) => onPick(n, e)} onFocus={() => { if (!open) scrollToId(id); }}
                aria-haspopup={pressable ? undefined : "dialog"} aria-pressed={pressable ? !!active?.includes(n.id) : undefined}>
                <span className="xray-chip">{n.when && <em>{n.when}</em>}<b>{n.name}</b>{n.does && <span>{n.does}</span>}</span>
                {n.text && <span className="bx-text">{n.text}</span>}
              </button>
            </li>
          ))}
        </ul>
        {children}
      </div>
    </section>
  );
}
