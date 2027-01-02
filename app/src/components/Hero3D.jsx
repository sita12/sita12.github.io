import { useEffect, useRef } from "react";
import { CodeCard, usePanel } from "./Tech.jsx";
import { TapBadge } from "./Ui.jsx";

/* The first screen in 3D: a laptop with the photo on its screen, and the pieces of a backend around it. */
export function Hero3D({ about }) {
  const host = useRef(null), view = useRef(null), heart = useRef(null);
  const { show, panel } = usePanel();
  useEffect(() => {
    let stop = null, near = false, gone = false;
    const watch = new IntersectionObserver(async ([e]) => {
      near = e.isIntersecting;
      if (!near) { stop?.(); stop = null; return; }
      const { mount } = await import("./heroModel.js");
      if (near && !gone && !stop) stop = mount({ host: host.current, view: view.current, heart: heart.current });
    }, { rootMargin: "500px" });
    watch.observe(host.current);
    return () => { gone = true; watch.disconnect(); stop?.(); };
  }, []);
  return (
    <section ref={host} className="h3d" id="top" aria-label="Introduction">
      <div className="h3d-stage">
        <div ref={view} className="h3d-view" aria-hidden="true" />
        <button ref={heart} type="button" className="h3d-heart" onClick={(e) => show(about, e)} aria-haspopup="dialog" aria-label={`Open ${about.title}'s introduction`}><TapBadge className="h3d-badge" /></button>
        <CodeCard />
        <div className="h3d-words">
          <h1 className="h3d-name">{about.title}</h1>
          <p className="h3d-role">{about.tagline || about.kicker}</p>
          <p className="h3d-tap">Tap my photo to meet me</p>
        </div>
      </div>
      {panel}
    </section>
  );
}
