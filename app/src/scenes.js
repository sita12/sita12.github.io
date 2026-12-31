// Each scene is one big flower photo. Titles sit on the flowers' hearts (x/y are % of the
// photo); clicking a title opens its details. Content comes from data.js so facts stay in one place.
import { domainFlowers, education, experience, hpCards, kenpayStack, person, projects, skills } from "./data.js";

// Cut-out flower heads. hx/hy is the flower's heart (% of the image), where its title sits.
const F = {
  cosmos: { src: "/tech/co-deerx.webp", hx: 50, hy: 54, name: "An isometric payments platform: cloud, server, card, database, queue and phone wired to a hub" },
  cosmosPink: { src: "/tech/co-microsoft.webp", hx: 50, hy: 54, name: "An isometric workspace: code window, server, database and analytics wired to a hub" },
  rose: { src: "/tech/co-tai.webp", hx: 50, hy: 54, name: "An isometric GraphQL API: a graph, services, a database and code wired to a hub" },
  gerbera: { src: "/tech/co-gogroup.webp", hx: 50, hy: 54, name: "Isometric microservices: servers, cloud, queue, database and analytics wired to a hub" },
  gerberaPeach: { src: "/tech/contact.webp", hx: 50, hy: 54, name: "An isometric hub of connected services" },
  ranunculus: { src: "/tech/co-kotuko.webp", hx: 50, hy: 54, name: "An isometric event platform: phones, server, notifications, queue and database wired to a hub" },
  ranunculusRose: { src: "/tech/contact.webp", hx: 50, hy: 54, name: "An isometric hub of connected services" },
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
      link: e.url ? { href: e.url, label: new URL(e.url).hostname.replace(/^www\./, "") } : undefined,
    },
  };
};

const jobFlowers = [F.cosmos, F.gerbera, F.rose, F.ranunculus, F.cosmosPink];
export const companies = experience.map((e, i) => job(e, jobFlowers[i % jobFlowers.length]));

// Small flowers circling the hero flower.
export const heroOrbit = ["server", "db", "cloud", "queue", "code", "card"].map((n) => ({ src: `/tech/orbit-${n}.webp` }));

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
    id: "more",
    label: "More work",
    word: "More",
    hint: "Three more products I've built on.",
    h: 46,
    mobile: { h: 150, spots: [{ x: 36, y: 28, size: 62 }, { x: 64, y: 76, size: 58 }, { x: 36, y: 122, size: 58 }] },
    flowers: [
      {
        x: 19, y: 22, size: 32, flower: F.ranunculusRose,
        item: {
          id: "vcare", title: "V-Care", kicker: "Healthcare · Kotuko", summary: project("V-Care").text,
          points: domain("healthcare").points, chips: project("V-Care").stack,
          link: { href: "https://kotuko.it/bandi/", label: "kotuko.it" }, image: "/domains/healthcare.webp", alt: "Hospitals connected by data links sharing lab tests, imaging, prescriptions and notes",
        },
      },
      {
        x: 50, y: 24, size: 30, flower: F.gerberaPeach,
        item: {
          id: "warehousing1", title: "Warehousing1", kicker: "Logistics · Gogroup", summary: domain("warehousing").summary,
          points: domain("warehousing").points, chips: project("Warehousing1").stack,
          link: { href: "https://warehousing1.com/", label: "warehousing1.com" }, image: "/domains/warehousing.webp", alt: "A warehouse with robots moving boxes and live dashboards above the shelves",
        },
      },
      {
        x: 81, y: 22, size: 31, flower: F.cosmosPink,
        item: {
          id: "mountain", title: "Mountain Guide", kicker: "Outdoors · Kotuko", summary: project("Mountain Guide").text,
          points: ["Worked on the Mountain Guide backend in Ruby on Rails and PostgreSQL, with PayPal payments."],
          chips: project("Mountain Guide").stack,
          link: { href: "https://apps.apple.com/us/app/mountain-guide/id1553738583", label: "the App Store" },
        },
      },
    ],
  },
];

// Project stories with an interactive diagram. Positions are [x, y] in % of the diagram width.
export const kenpayStory = {
  id: "kenpay",
  kicker: "Fintech · DeerX · Jan 2026 – Present",
  title: "KenPay",
  text: project("KenPay").text,
  link: { href: "https://kenpay.co", label: "kenpay.co" },
  flower: F.cosmos,
  hint: "How money moves through KenPay. Tap any part.",
  diagram: {
    desk: { h: 50 },
    mob: { h: 98 },
    nodes: [
      { id: "customer", img: "/steps/customer.jpg", label: "Customer", line: "Signs up, tops up and pays.", desk: [7, 25], mob: [50, 5] },
      { id: "topup", img: "/steps/topup.jpg", label: "Top-up · Card or PayPal", line: "Card through Stripe, or PayPal. Money in becomes points.", desk: [27, 25], mob: [50, 19] },
      { id: "wallet", img: "/steps/wallet.jpg", label: "KenPay wallet", line: "Every user has a points balance to pay, send and receive.", desk: [49, 25], mob: [50, 38], main: true },
      { id: "vendor", img: "/steps/vendor.jpg", label: "Vendor", line: "Gets paid in points, from a wallet or a payment link.", desk: [71, 25], mob: [50, 66] },
      { id: "payout", img: "/steps/payout.jpg", label: "Payout · PayPal", line: "Vendors withdraw their balance through PayPal Payouts.", desk: [91, 25], mob: [50, 90] },
      { id: "transfer", img: "/steps/friends.jpg", label: "Another user", line: "Users send points to each other.", desk: [33, 45], mob: [16, 52] },
      { id: "ledger", img: "/steps/ledger.jpg", label: "Double-entry ledger", line: "Every movement is recorded on both sides and reconciled with Stripe and PayPal.", desk: [63, 45], mob: [84, 52] },
      { id: "paylink", img: "/steps/paylink.jpg", label: "Payment link", line: "Vendors share a link and customers pay it.", desk: [71, 6], mob: [16, 79] },
      { id: "admin", img: "/steps/admin.jpg", label: "Admin", line: "Reviews withdrawals and reports, with role-based permissions.", desk: [49, 6], mob: [84, 27] },
    ],
    links: [
      ["customer", "topup", { flow: true }], ["topup", "wallet", { flow: true }], ["wallet", "vendor", { flow: true }],
      ["vendor", "payout", { flow: true }], ["wallet", "transfer", { flow: true }], ["paylink", "vendor", { flow: true }],
      ["wallet", "ledger", { dashed: true }], ["admin", "wallet", { dashed: true }],
    ],
  },
};

export const hpStory = {
  id: "helloparts",
  kicker: "Automotive · Gogroup · Nov 2022 – Oct 2025",
  title: "HelloParts",
  text: project("HelloParts").text,
  link: { href: "https://helloparts.com/", label: "helloparts.com" },
  flower: F.gerbera,
  hint: "How an order travels. Tap any step.",
  diagram: {
    desk: { h: 40 },
    mob: { h: 96 },
    nodes: [
      { id: "workshop", img: "/steps/workshop.jpg", label: "Workshop", line: "Workshops find the right part and order it.", desk: [9, 11], mob: [26, 6] },
      { id: "insurance", img: "/steps/insurance.jpg", label: "Insurance", line: "Insurance partners and repair flows plug in here.", desk: [9, 31], mob: [74, 6] },
      { id: "hp", img: "/steps/parts.jpg", label: "HelloParts", line: "Rails and Node.js microservices, with SNS and SQS keeping workflows apart.", desk: [40, 21], mob: [50, 26], main: true },
      { id: "api", img: "/steps/dealer.jpg", label: "API dealers", line: "Asked for price and stock live.", desk: [72, 7], mob: [22, 50] },
      { id: "catalogue", img: "/steps/catalogue.jpg", label: "Catalogue dealers", line: "Part files over SFTP become a 6M+ part catalog. One import went from 8 hours to under 4 minutes.", desk: [72, 35], mob: [78, 50] },
      { id: "dms", img: "/steps/dms.jpg", label: "DMS", line: "Every order change is forwarded by webhook, so workshop, dealer and DMS stay in sync.", desk: [91, 21], mob: [50, 74] },
    ],
    links: [
      ["workshop", "hp", { flow: true }], ["insurance", "hp", { flow: true }], ["hp", "api", { flow: true }],
      ["hp", "catalogue", { flow: true }], ["hp", "dms", { flow: true }],
    ],
  },
};


// 001 Domains, shown as huge words.
export const domainItems = ["automotive", "fintech", "warehousing", "healthcare"].map(fromDomain);

// 003 Selected work: real screenshots of the live sites, in device frames.
const moreItem = (id) => scenes.find((sc) => sc.id === "more").flowers.find((f) => f.item.id === id).item;
export const workItems = [
  {
    id: "w-kenpay", title: "KenPay", kicker: "Fintech · DeerX", summary: project("KenPay").text,
    points: kenpayStack.map((g) => `${g.h}: ${g.items.join(", ")}.`), chips: project("KenPay").stack,
    link: { href: "https://kenpay.co", label: "kenpay.co" }, image: "/work/kenpay.webp", alt: "The KenPay home page",
    shot: "/work/kenpay.webp", device: "laptop", wide: true,
  },
  {
    id: "w-helloparts", title: "HelloParts", kicker: "Automotive · Gogroup", summary: project("HelloParts").text,
    points: hpCards.map((c) => `${c.h}: ${c.p}`), chips: project("HelloParts").stack,
    link: { href: "https://helloparts.com/", label: "helloparts.com" }, image: "/work/helloparts.webp", alt: "The HelloParts home page",
    shot: "/work/helloparts.webp", device: "laptop", wide: true,
  },
  { ...moreItem("warehousing1"), id: "w-warehousing1", image: "/work/warehousing1.webp", alt: "The Warehousing1 home page", shot: "/work/warehousing1.webp", device: "laptop" },
  { ...moreItem("vcare"), id: "w-vcare", shot: "/domains/healthcare.webp", device: "photo" },
  { ...moreItem("mountain"), id: "w-mountain", shot: "/work/mountain.webp", device: "phone" },
];
