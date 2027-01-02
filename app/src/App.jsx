import { useEffect } from "react";
import { LayoutGroup, MotionConfig, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { ThemeContext, useTheme } from "./theme.js";
import { Nav } from "./components/Nav.jsx";
import { Contact } from "./components/Sections.jsx";
import { HeroFlower, PetalRain } from "./components/FlowerScene.jsx";
import { about, companies, domainItems, heroOrbit, hpStory, kenpayStory, workItems } from "./scenes.js";
import { MoneyFlow } from "./components/Story.jsx";
import { Hero3D } from "./components/Hero3D.jsx";
import { HeroTech } from "./components/Tech.jsx";
import { Domains, Experience, Mail3D, ProjectStory, Skills, Work } from "./components/Sections3D.jsx";
import { useCan3D } from "./components/Burst.jsx";
import { scrollToId } from "./components/Ui.jsx";
import { skills } from "./data.js";

function useSmoothScroll(enabled) {
  useEffect(() => {
    if (!enabled) return;
    const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.85, smoothWheel: true });
    window.__lenis = lenis;
    document.documentElement.classList.add("lenis");
    let raf = requestAnimationFrame(function loop(t) { lenis.raf(t); raf = requestAnimationFrame(loop); });
    return () => { cancelAnimationFrame(raf); lenis.destroy(); window.__lenis = null; document.documentElement.classList.remove("lenis"); };
  }, [enabled]);
}

export default function App() {
  const reduce = useReducedMotion();
  const solid = useCan3D();
  const [theme, toggleTheme] = useTheme();
  // No intro screen: the page is ready as soon as it mounts.
  const loaded = true;
  useSmoothScroll(!reduce);

  // Land on the right section when the page opens with a #hash.
  useEffect(() => {
    if (!loaded || !location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => scrollToId(el.id), 50);
  }, [loaded]);

  return (
    <ThemeContext.Provider value={theme}>
      <MotionConfig reducedMotion="user">
        <LayoutGroup>
          <a className="skip" href="#main">Skip to content</a>
          <Nav theme={theme} onToggleTheme={toggleTheme} />
          <PetalRain />
          <main id="main">
            {solid ? <Hero3D about={about} /> : <HeroFlower about={about} orbit={heroOrbit} decor={<HeroTech />} />}
            <Domains items={domainItems} />
            <Experience companies={companies} />
            <Work items={workItems} />
            <ProjectStory story={kenpayStory} backdrop={<MoneyFlow />} />
            <ProjectStory story={hpStory} />
            <Skills skills={skills} />
            <Contact art={solid ? <Mail3D /> : null} />
          </main>
        </LayoutGroup>
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
