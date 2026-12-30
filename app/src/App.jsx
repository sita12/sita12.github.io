import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { ThemeContext, useTheme } from "./theme.js";
import { Bubbles, Cursor, Depth, Loader } from "./components/Effects.jsx";
import { Nav } from "./components/Nav.jsx";
import { About, Contact, Education, Experience, Hero, Marquee, Skills, Work } from "./components/Sections.jsx";
import { Domains } from "./components/Domains.jsx";
import { KenPay } from "./components/KenPay.jsx";
import { HelloParts } from "./components/HelloParts.jsx";

function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    window.__lenis = lenis;
    document.documentElement.classList.add("lenis");
    let raf = requestAnimationFrame(function loop(t) { lenis.raf(t); raf = requestAnimationFrame(loop); });
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.__lenis = null; document.documentElement.classList.remove("lenis"); };
  }, [enabled]);
}

export default function App() {
  const reduce = useReducedMotion();
  const [theme, toggleTheme] = useTheme();
  const [loaded, setLoaded] = useState(false);
  const done = useCallback(() => setLoaded(true), []);
  useSmoothScroll(!reduce);

  // Land on the right section when the page opens with a #hash.
  useEffect(() => {
    if (!loaded || !location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView(), 50);
  }, [loaded]);

  return (
    <ThemeContext.Provider value={theme}>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <a className="skip" href="#main">Skip to content</a>
          <AnimatePresence>{!loaded && <Loader key="loader" onDone={done} />}</AnimatePresence>
          <Depth />
          <Bubbles />
          <Cursor />
          <Nav theme={theme} onToggleTheme={toggleTheme} />
          <main id="main">
            <Hero ready={loaded} />
            <Marquee />
            <About />
            <Domains />
            <KenPay />
            <HelloParts />
            <Experience />
            <Work />
            <Skills />
            <Education />
            <Contact />
          </main>
        </LayoutGroup>
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
