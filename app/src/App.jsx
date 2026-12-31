import { useEffect } from "react";
import { LayoutGroup, MotionConfig, useReducedMotion } from "framer-motion";
import Lenis from "lenis";
import { ThemeContext, useTheme } from "./theme.js";
import { Nav } from "./components/Nav.jsx";
import { Contact } from "./components/Sections.jsx";
import { HeroFlower, PetalRain, Timeline } from "./components/FlowerScene.jsx";
import { about, companies, domainItems, heroOrbit, hpStory, kenpayStory, workItems } from "./scenes.js";
import { MoneyFlow, Story } from "./components/Story.jsx";
import { DomainsEditorial, HeroTech, SelectedWork, TechMap } from "./components/Tech.jsx";
import { skills } from "./data.js";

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
  // No intro screen: the page is ready as soon as it mounts.
  const loaded = true;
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
          <Nav theme={theme} onToggleTheme={toggleTheme} />
          <PetalRain />
          <main id="main">
            <HeroFlower about={about} orbit={heroOrbit} decor={<HeroTech />} />
            <DomainsEditorial items={domainItems} />
            <Timeline companies={companies} />
            <SelectedWork items={workItems} />
            <Story story={kenpayStory} backdrop={<MoneyFlow />} />
            <Story story={hpStory} />
            <TechMap skills={skills} />
            <Contact />
          </main>
        </LayoutGroup>
      </MotionConfig>
    </ThemeContext.Provider>
  );
}
