import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Burst, useCan3D, useStage } from "./Burst.jsx";
import { DomainsEditorial, SelectedWork, TechMap, usePanel } from "./Tech.jsx";
import { Timeline } from "./FlowerScene.jsx";
import { DomainsBox, ExperienceBox, SkillsBox } from "./OpeningBox.jsx";
import { Story } from "./Story.jsx";
import { ArrowIcon } from "./Ui.jsx";

/* Sections that open in 3D on scroll. Without 3D, or with reduced motion, the original
   section is shown instead. Places are in % of the screen: `desk` for wide screens, `mob` for phones. */

const Head = ({ title, hint }) => <header className="bx-head"><h2 className="xray-title">{title}</h2>{hint && <p>{hint}</p>}</header>;

/* A deck of real screens. */
const SCREENS = [
  { tint: "mint", desk: [30, 40], mob: [27, 31], size: 0.255, sizeMob: 0.28, turn: [0.16, 0.34] },
  { tint: "violet", desk: [70, 40], mob: [73, 31], size: 0.255, sizeMob: 0.28, turn: [0.16, -0.34] },
  { tint: "amber", desk: [17, 74], mob: [27, 55], size: 0.225, sizeMob: 0.28, turn: [0.16, 0.34] },
  { tint: "rose", desk: [50, 74], mob: [73, 55], size: 0.25, sizeMob: 0.29, turn: [0.12, -0.22] },
  { tint: "blue", desk: [83, 74], mob: [50, 79], size: 0.23, sizeMob: 0.28, turn: [0.12, -0.4] },
];
function Work3D({ items }) {
  const { show, panel } = usePanel();
  const nodes = items.map((w, i) => ({ ...SCREENS[i], id: w.id, object: w.device === "photo" ? "tablet" : w.device, args: { src: w.shot }, name: w.title, does: w.kicker, item: w, at: [0, 0, (2 - i) * 0.3], closed: i ? 0.8 : 1 }));
  return <><Burst id="work" label="Selected work" head={<Head title="Selected work" hint="Products I've built on. Tap any screen." />} nodes={nodes} pose={{ desk: [50, 59], mob: [50, 54], size: 0.4, sizeMob: 0.48, turn: [0.3, -0.5] }} onPick={(n, e) => show(n.item, e)} />{panel}</>;
}

/* KenPay and HelloParts: a wallet and a parcel that open into everything around them. */
const STORY = {
  customer: ["person", "rose", [9, 49.5], [18, 41]], topup: ["card", "blue", [29, 49.5], [50, 41]], wallet: ["wallet", "violet", [50, 49.5], [50, 57]],
  vendor: ["shop", "rose", [71, 49.5], [82, 57]], payout: ["payout", "mint", [91, 49.5], [82, 73]], transfer: ["people", "mint", [30, 71], [18, 57]],
  ledger: ["ledger", "amber", [68, 71], [50, 73]], paylink: ["paylink", "blue", [80, 25], [82, 41]], admin: ["admin", "violet", [57, 25], [18, 73]],
  workshop: ["workshop", "blue", [11, 49.5], [27, 41]], insurance: ["insurance", "amber", [23, 72], [73, 41]], hp: ["parcel", "rose", [45, 49.5], [27, 57]],
  api: ["shop", "violet", [67, 27], [73, 57]], catalogue: ["catalogue", "mint", [67, 72], [27, 73]], dms: ["dms", "blue", [89, 49.5], [73, 73]],
};
function Story3D({ story }) {
  const { nodes: parts, links } = story.diagram;
  const [active, setActive] = useState(parts.find((n) => n.main).id);
  const [touched, setTouched] = useState(false);
  // Until someone taps, walk through the parts so the story tells itself.
  useEffect(() => {
    if (touched) return;
    const t = setInterval(() => setActive((c) => parts[(parts.findIndex((n) => n.id === c) + 1) % parts.length].id), 2800);
    return () => clearInterval(t);
  }, [touched, parts]);
  const many = parts.length > 6;
  const nodes = [...parts].sort((a, b) => !!b.main - !!a.main).map((n, i) => {
    const [object, tint, desk, mob] = STORY[n.id];
    return { id: n.id, object, args: object === "shop" ? { tint } : {}, tint, desk, mob, name: n.label, at: n.main ? [0, 0, 0] : [0, -0.05, 0], closed: n.main ? 1 : 0.12, spin: n.main ? 0 : 2.4, size: n.main ? 0.22 : many ? 0.155 : 0.18, sizeMob: n.main ? 0.21 : many ? 0.17 : 0.2 };
  });
  const now = parts.find((n) => n.id === active);
  return (
    <Burst id={story.id} label={story.title} className="bx-story" nodes={nodes} links={links} active={[active]} pressable
      pose={{ desk: [50, 58], mob: [50, 60], size: 0.42, sizeMob: 0.56, turn: [0.3, -0.5] }}
      onPick={(n) => { setTouched(true); setActive(n.id); }}
      head={(
        <header className="bx-side">
          <p className="kicker">{story.kicker}</p>
          <h2 className="story-title">{story.title}</h2>
          <p className="story-text">{story.text}</p>
          <a className="inline-link" href={story.link.href} target="_blank" rel="noopener noreferrer">Visit {story.link.label} <ArrowIcon /></a>
        </header>
      )}>
      <Caption k={active} img={now.img} title={now.label} text={now.line} quiet={!touched} />
    </Burst>
  );
}

const Caption = ({ k, img, title, text, quiet }) => (
  <div className="bx-caption" aria-live={quiet ? "off" : "polite"}>
    <AnimatePresence mode="wait" initial={false}>
      <motion.p key={k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} transition={{ duration: 0.3 }}>
        {img && <img src={img} alt="" />}<span><strong>{title}</strong>{text}</span>
      </motion.p>
    </AnimatePresence>
  </div>
);

/* A letter opens as you reach the end of the page. */
const MAIL = [
  { id: "envelope", object: "envelope", at: [0, 0, 0], desk: [50, 68], mob: [50, 68], size: 0.42, sizeMob: 0.31, turn: [0.14, -0.3] },
];
export function Mail3D() {
  const view = useRef(null);
  useStage(view, view, { nodes: MAIL, pose: { desk: [50, 58], mob: [50, 60], size: 0.5, sizeMob: 0.42, turn: [0.14, -0.45] }, mode: "enter" });
  return <div ref={view} className="bx-mail" aria-hidden="true" />;
}

const either = (Solid, Flat) => function Either(props) { return useCan3D() ? <Solid {...props} /> : <Flat {...props} />; };
export const Domains = either(DomainsBox, DomainsEditorial);
export const Experience = either(ExperienceBox, Timeline);
export const Work = either(Work3D, SelectedWork);
export const ProjectStory = either(Story3D, Story);
export const Skills = either(SkillsBox, TechMap);
