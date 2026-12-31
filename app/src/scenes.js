// Each scene is one big flower photo. Titles sit on the flowers' hearts (x/y are % of the
// photo); clicking a title opens its details. Content comes from data.js so facts stay in one place.
import { domainFlowers, education, experience, hpCards, kenpayStack, person, projects, skills } from "./data.js";

// Cut-out flower heads. hx/hy is the flower's heart (% of the image), where its title sits.
const F = {
  cosmos: { src: "/flowers/cosmos.webp", hx: 47, hy: 48, name: "A lavender cosmos" },
  cosmosPink: { src: "/flowers/cosmos-pink.webp", hx: 47, hy: 48, name: "A pink cosmos" },
  rose: { src: "/flowers/rose-pink.webp", hx: 51, hy: 47, name: "A pale pink garden rose" },
  gerbera: { src: "/flowers/gerbera-yellow.webp", hx: 50, hy: 48, name: "A yellow gerbera" },
  gerberaPeach: { src: "/flowers/gerbera-peach.webp", hx: 50, hy: 48, name: "A peach gerbera" },
  ranunculus: { src: "/flowers/ranunculus.webp", hx: 53, hy: 45, name: "A coral ranunculus" },
  ranunculusRose: { src: "/flowers/ranunculus-rose.webp", hx: 53, hy: 45, name: "A rose pink ranunculus" },
};

const domain = (id) => domainFlowers.find((d) => d.id === id);
const project = (name) => projects.find((p) => p.name === name);

export const about = {
  id: "about",
  title: person.name,
  kicker: person.role,
  tagline: "Senior software developer · Ruby on Rails 8+ yrs · Node.js 4+ yrs · AWS 3+ yrs",
  summary: "Senior software developer with 8+ years of Ruby on Rails and 4+ years of Node.js, working across automotive, fintech, warehousing, healthcare and more.",
  points: [
    "Now at DeerX on KenPay: production AWS architecture, Stripe and PayPal payments, a double-entry ledger and PayPal payouts.",
    "Before that, three years at Gogroup on HelloParts: VIN-based parts ordering with 20+ dealers and a 6M+ part catalog.",
    ...education.map((e) => `${e.h}, ${e.p.replace(" · ", ", ")}.`),
  ],
  chips: ["Ruby on Rails", "Node.js", "TypeScript", "AWS", "PostgreSQL", "Stripe", "PayPal"],
  image: "/profile.jpeg",
  alt: "Portrait of Sita Neupane",
  actions: [
    { href: person.resume, label: "Download resume", download: true, primary: true },
    { href: person.linkedin, label: "LinkedIn" },
    { href: person.github, label: "GitHub" },
    { href: `mailto:${person.email}`, label: "Email" },
  ],
};

const fromDomain = (id) => {
  const d = domain(id);
  return { id: d.id, title: d.title, kicker: d.where, summary: d.summary, points: d.points, chips: d.chips, link: d.link, image: d.image, alt: d.alt };
};

// The companies, newest first, for the experience timeline.
const job = (e, flower) => {
  const [org, place = ""] = e.org.split(", ");
  const work = projects.filter((p) => p.tag.endsWith(`· ${org}`));
  return {
    flower, when: e.when, role: e.role, place,
    item: {
      id: `co-${org.toLowerCase().replace(/[^a-z]+/g, "-")}`, title: org, kicker: [e.role, place, e.when].filter(Boolean).join(" · "), summary: e.text,
      points: work.map((p) => `${p.name}: ${p.text}`), chips: [...new Set(work.flatMap((p) => p.stack))],
      link: e.url ? { href: e.url, label: e.url.replace("https://", "") } : undefined,
    },
  };
};

const jobFlowers = [F.cosmos, F.gerbera, F.rose, F.ranunculus, F.cosmosPink];
export const companies = experience.map((e, i) => job(e, jobFlowers[i % jobFlowers.length]));

// Small flowers circling the hero flower.
export const heroOrbit = [F.cosmos, F.gerbera, F.ranunculusRose, F.rose, F.cosmosPink, F.gerberaPeach];

// Contact: each flower is a way to reach you.
export const contactFlowers = {
  h: 50,
  mobile: { h: 100, spots: [{ x: 30, y: 28, size: 54 }, { x: 72, y: 30, size: 48 }, { x: 30, y: 74, size: 48 }, { x: 72, y: 76, size: 54 }] },
  flowers: [
    { x: 17, y: 24, size: 32, flower: F.cosmosPink, item: { id: "c-email", title: "Email", href: `mailto:${person.email}` } },
    { x: 40, y: 27, size: 28, flower: F.gerbera, item: { id: "c-linkedin", title: "LinkedIn", href: person.linkedin } },
    { x: 62, y: 23, size: 31, flower: F.ranunculusRose, item: { id: "c-github", title: "GitHub", href: person.github } },
    { x: 84, y: 26, size: 28, flower: F.rose, item: { id: "c-resume", title: "Resume", href: person.resume, download: true } },
  ],
};

// Each scene is a cluster of big flowers. x, y and size are in % of the cluster width; h is its height.
export const scenes = [
  {
    id: "domains",
    label: "Domain specialization",
    word: "Domains",
    hint: "Four industries I know from the inside.",
    h: 82,
    flowers: [
      { x: 28, y: 29, size: 46, flower: F.cosmosPink, item: fromDomain("fintech") },
      { x: 71, y: 27, size: 39, flower: F.gerberaPeach, item: fromDomain("automotive") },
      { x: 63, y: 62, size: 42, flower: F.ranunculus, item: fromDomain("warehousing") },
      { x: 25, y: 66, size: 33, flower: F.rose, item: fromDomain("healthcare") },
    ],
  },
  {
    id: "projects",
    label: "Projects",
    word: "Projects",
    hint: "Products I've built on.",
    h: 80,
    flowers: [
      {
        x: 30, y: 32, size: 48, flower: F.cosmos,
        item: {
          id: "kenpay", title: "KenPay", kicker: "Fintech · DeerX · Jan 2026 – Present", summary: project("KenPay").text,
          points: kenpayStack.map((g) => `${g.h}: ${g.items.join(", ")}.`), chips: project("KenPay").stack,
          link: { href: "https://kenpay.co", label: "kenpay.co" }, image: "/domains/fintech.jpg", alt: "Hands holding a phone with a banking app open",
        },
      },
      {
        x: 72, y: 38, size: 42, flower: F.gerbera,
        item: {
          id: "helloparts", title: "HelloParts", kicker: "Automotive · Gogroup · Nov 2022 – Oct 2025", summary: project("HelloParts").text,
          points: hpCards.map((c) => `${c.h}: ${c.p}`), chips: project("HelloParts").stack,
          link: { href: "https://helloparts.com/", label: "helloparts.com" }, image: "/domains/automotive.jpg", alt: "Close-up of a modern car headlight",
        },
      },
      {
        x: 43, y: 64, size: 34, flower: F.ranunculusRose,
        item: {
          id: "vcare", title: "V-Care", kicker: "Healthcare · Kotuko", summary: project("V-Care").text,
          points: domain("healthcare").points, chips: project("V-Care").stack,
          link: { href: "https://kotuko.it/bandi/", label: "kotuko.it" }, image: "/domains/healthcare.jpg", alt: "A stethoscope on a white desk",
        },
      },
    ],
  },
  {
    id: "more",
    label: "More work",
    word: "More",
    hint: "Two more I'm proud of.",
    h: 58,
    flowers: [
      {
        x: 33, y: 29, size: 48, flower: F.gerberaPeach,
        item: {
          id: "warehousing1", title: "Warehousing1", kicker: "Logistics · Gogroup", summary: domain("warehousing").summary,
          points: domain("warehousing").points, chips: project("Warehousing1").stack,
          link: { href: "https://warehousing1.com/", label: "warehousing1.com" }, image: "/domains/warehousing.jpg", alt: "A tall automated warehouse aisle",
        },
      },
      {
        x: 70, y: 31, size: 40, flower: F.cosmosPink,
        item: {
          id: "mountain", title: "Mountain Guide", kicker: "Outdoors · Kotuko", summary: project("Mountain Guide").text,
          points: ["Worked on the Mountain Guide backend in Ruby on Rails and PostgreSQL, with PayPal payments."],
          chips: project("Mountain Guide").stack,
          link: { href: "https://apps.apple.com/us/app/mountain-guide/id1553738583", label: "the App Store" },
        },
      },
    ],
  },
  {
    id: "skills",
    label: "Skills",
    word: "Skills",
    hint: "What I work with, and where I studied.",
    h: 58,
    flowers: [
      {
        x: 35, y: 29, size: 50, flower: F.rose,
        item: {
          id: "skills", title: "Skills", kicker: "What I work with",
          points: skills.map((g) => `${g.h}: ${g.items.join(", ")}.`),
        },
      },
      {
        x: 72, y: 31, size: 38, flower: F.gerbera,
        item: {
          id: "education", title: "Education", kicker: "Degrees",
          points: education.map((e) => `${e.h}, ${e.p.replace(" · ", ", ")}.`),
        },
      },
    ],
  },
];
