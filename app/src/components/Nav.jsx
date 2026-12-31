import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { nav, person } from "../data.js";
import { Flower, Magnetic, ease, scrollToId } from "./Ui.jsx";

export function Nav({ theme, onToggleTheme }) {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setScrolled(y > 40);
    if (open) return;
    if (y > prev + 6 && y > 500) setHidden(true);
    else if (y < prev - 6) setHidden(false);
  });

  useEffect(() => {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: "-45% 0px -50% 0px" });
    nav.forEach((n) => { const el = document.getElementById(n.id); if (el) io.observe(el); });
    const top = document.getElementById("top");
    if (top) io.observe(top);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const esc = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const go = (id) => (e) => { e.preventDefault(); setOpen(false); scrollToId(id); };

  return (
    <>
      <motion.header
        className={`nav ${scrolled ? "scrolled" : ""}`}
        animate={{ y: hidden ? "-100%" : "0%" }}
        transition={{ duration: 0.45, ease }}
      >
        <div className="wrap nav-inner">
          <a className="brand" href="#top" onClick={go("top")} aria-label="Sita Neupane, back to top">
            <Flower className="brand-drop" />
            <span>Sita Neupane</span>
          </a>

          <nav aria-label="Sections" className="nav-links-wrap">
            <ul className="nav-links">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={go(n.id)} className={active === n.id ? "active" : ""} aria-current={active === n.id ? "true" : undefined}>
                    {active === n.id && <motion.span layoutId="nav-pill" className="nav-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                    <span className="nav-text">{n.label}</span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="nav-actions">
            <button className="icon-btn" type="button" onClick={onToggleTheme} aria-label={theme === "light" ? "Switch to the deep sea theme" : "Switch to the lagoon theme"}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.svg
                  key={theme}
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  initial={{ rotate: -90, scale: 0.4, opacity: 0 }}
                  animate={{ rotate: 0, scale: 1, opacity: 1 }}
                  exit={{ rotate: 90, scale: 0.4, opacity: 0 }}
                  transition={{ duration: 0.3, ease }}
                >
                  {theme === "light"
                    ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>
                    : <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />}
                </motion.svg>
              </AnimatePresence>
            </button>
            <Magnetic className="hide-sm">
              <a className="btn btn-small" href={person.resume} download>Resume</a>
            </Magnetic>
            <button className="icon-btn menu-btn" type="button" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <motion.path animate={{ d: open ? "M6 6L18 18" : "M4 8h16" }} transition={{ duration: 0.3, ease }} />
                <motion.path animate={{ d: open ? "M6 18L18 6" : "M4 16h16" }} transition={{ duration: 0.3, ease }} />
              </svg>
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            className="menu"
            initial={{ clipPath: "circle(0% at calc(100% - 40px) 38px)" }}
            animate={{ clipPath: "circle(150% at calc(100% - 40px) 38px)" }}
            exit={{ clipPath: "circle(0% at calc(100% - 40px) 38px)" }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
          >
            <ul>
              {nav.map((n, i) => (
                <motion.li key={n.id} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease }}>
                  <a href={`#${n.id}`} onClick={go(n.id)}><span>0{i + 1}</span>{n.label}</a>
                </motion.li>
              ))}
            </ul>
            <a className="btn" href={person.resume} download>Download resume</a>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
