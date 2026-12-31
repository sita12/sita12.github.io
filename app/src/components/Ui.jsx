import { Fragment, useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

export const ease = [0.22, 1, 0.36, 1];
export const finePointer = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;

/** Fades and lifts its children in the first time they scroll into view. */
export function Reveal({ as = "div", children, delay = 0, y = 40, className, ...rest }) {
  const M = motion[as];
  return (
    <M
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, ease, delay }}
      {...rest}
    >
      {children}
    </M>
  );
}

const wordVariants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 1.05, ease } },
};

/** A heading whose words rise out of a mask. `parts` marks which words are italic accent. */
export function SplitHeading({ as = "h2", parts, className }) {
  const M = motion[as];
  const label = parts.map((p) => p.t).join(" ");
  return (
    <M
      className={className}
      aria-label={label}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "0px 0px -10% 0px" }}
      transition={{ staggerChildren: 0.06 }}
    >
      {parts.flatMap((part, pi) =>
        part.t.split(" ").map((w, wi) => {
          const inner = (
            <motion.span className="word-in" variants={wordVariants}>
              {w}
            </motion.span>
          );
          return (
            <Fragment key={`${pi}-${wi}`}>
              <span className="word" aria-hidden="true">{part.em ? <em>{inner}</em> : inner}</span>{" "}
            </Fragment>
          );
        }),
      )}
    </M>
  );
}

/** Pulls its child toward the pointer a little, then springs back. */
export function Magnetic({ children, strength = 0.3, className }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 16, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 220, damping: 16, mass: 0.4 });
  if (!finePointer || reduce) return <span className={`magnet ${className || ""}`}>{children}</span>;
  return (
    <motion.span
      ref={ref}
      className={`magnet ${className || ""}`}
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength * 1.3);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}
    >
      {children}
    </motion.span>
  );
}

/** Counts from 0 to `value` once it is on screen. */
export function CountUp({ value, prefix = "", suffix = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? value : 0);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, value, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, reduce, value]);
  return (
    <span ref={ref} className="num">
      {prefix}
      {n.toLocaleString("en-US")}
      {suffix}
    </span>
  );
}

export function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="icon">
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

/** A small five-petal flower, used as the brand mark. */
export function Flower({ className }) {
  return (
    <svg viewBox="-12 -12 24 24" aria-hidden="true" className={className}>
      {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cx="0" cy="-5.6" rx="3.6" ry="5.4" transform={`rotate(${r})`} />)}
      <circle r="2.8" className="flower-core" />
    </svg>
  );
}

export function Drop({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M12 3c3.2 4.4 5.6 7.4 5.6 10.6a5.6 5.6 0 0 1-11.2 0C6.4 10.4 8.8 7.4 12 3z" />
    </svg>
  );
}

/** Smooth-scrolls to a section, through Lenis when it is running. */
export function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = window.__lenis;
  if (lenis) lenis.scrollTo(el, { offset: id === "top" ? 0 : -72, duration: 1.4 });
  else el.scrollIntoView({ behavior: "smooth" });
  history.replaceState(null, "", `#${id}`);
}
