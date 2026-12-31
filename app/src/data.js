// Everything the page says lives here, so the facts match the resume in one place.

export const person = {
  name: "Sita Neupane",
  role: "Senior Backend Engineer",
  email: "sitaneupane5700@gmail.com",
  github: "https://github.com/sita12",
  linkedin: "https://linkedin.com/in/sita-neupane-324755159/",
  resume: "/Sita-Neupane-Resume.pdf",
};

export const nav = [
  { id: "domains", label: "Domains" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
]

export const marquee = [
  "Ruby on Rails", "Node.js", "TypeScript", "NestJS", "PostgreSQL", "AWS ECS Fargate",
  "SNS · SQS", "Lambda", "Stripe", "PayPal", "Pusher", "Redis", "Docker",
];

// The flowers in the Domains section: each opens to show what I did there.
// Photos are from Unsplash (Unsplash License).
export const domainFlowers = [
  {
    id: "automotive",
    title: "Automotive",
    where: "Gogroup · HelloParts",
    image: "/domains/automotive.webp",
    alt: "A see-through car showing its engine, with brake discs, gears and other parts laid out beside it",
    summary: "A parts catalog and ordering platform connecting workshops, DMS systems, insurance partners and more than 20 dealers.",
    points: [
      "Decoding the brand from a VIN and checking that requested part numbers really fit that vehicle.",
      "Brands, distributors, suppliers and dealers: live price and stock APIs for some, SFTP catalogue files for others.",
      "A catalog of over 6 million parts that keeps OEM, genuine and aftermarket parts apart.",
      "Workshops on a DMS, insurance partners, and every order status flowing back to the DMS.",
    ],
    chips: ["VIN decoding", "20+ dealers", "6M+ parts", "DMS", "Insurance"],
    link: { href: "https://helloparts.com/", label: "helloparts.com" },
  },
  {
    id: "fintech",
    title: "Fintech",
    where: "DeerX · KenPay",
    image: "/domains/fintech.webp",
    alt: "A payment card sending money into a wallet on a phone",
    summary: "A US points wallet and payments platform: card and PayPal top-ups, payment links, wallet transfers and vendor payouts.",
    points: [
      "A double-entry ledger where debits always equal credits, reviewed with a chartered accountant.",
      "Stripe and PayPal top-ups and payment links, with verified webhooks processed by a background worker.",
      "Idempotency keys and row locks, so a payment is never applied twice and a balance is never spent twice.",
      "PayPal payouts, KYC review, transaction limits and a reconciliation service.",
    ],
    chips: ["Ledger", "Stripe", "PayPal", "Payouts", "KYC"],
    link: { href: "https://kenpay.co", label: "kenpay.co" },
  },
  {
    id: "warehousing",
    title: "Warehousing",
    where: "Gogroup · Warehousing1",
    image: "/domains/warehousing.webp",
    alt: "A warehouse with robots moving boxes and live dashboards above the shelves",
    summary: "A platform that matches customers with partner warehouses, with separate customer and partner platforms.",
    points: [
      "Integrated Pipedrive CRM with the customer and partner platforms.",
      "Set up A/B testing with Split on the customer platform.",
      "Built on Ruby on Rails and PostgreSQL.",
    ],
    chips: ["Ruby on Rails", "Pipedrive CRM", "Split A/B tests"],
    link: { href: "https://warehousing1.com/", label: "warehousing1.com" },
  },
  {
    id: "healthcare",
    title: "Healthcare",
    where: "Kotuko · V-Care",
    image: "/domains/healthcare.webp",
    alt: "Hospitals connected by data links sharing lab tests, imaging, prescriptions and notes",
    summary: "A child health app that keeps a child's records and gives parents health suggestions.",
    points: [
      "Worked on the V-Care backend in Ruby on Rails and PostgreSQL.",
      "Child health records and personalised suggestions for parents.",
    ],
    chips: ["Ruby on Rails", "PostgreSQL", "Health records"],
    link: { href: "https://kotuko.it/bandi/", label: "kotuko.it" },
  },
];

export const domains = {
  automotive: {
    title: "Automotive",
    where: "Gogroup · 3 years",
    cards: [
      { h: "VIN and part numbers", p: "Decoding the brand from a VIN and checking that the requested part numbers really belong to that vehicle, across brands and model years.", chips: ["VIN decoding", "Part compatibility", "OEM numbers"] },
      { h: "Dealers, brands and suppliers", p: "How brands, distributors, suppliers and local dealers relate, and how each one exposes price and stock: live APIs for some, SFTP files for others.", chips: ["20+ dealer APIs", "SFTP catalogues", "Stock sync"] },
      { h: "Genuine vs aftermarket", p: "A catalog of over 6 million parts that keeps OEM, genuine and aftermarket parts apart, with dealer-specific prices and availability.", chips: ["Parts catalog", "Normalisation", "Pricing rules"] },
      { h: "Workshops, DMS and insurance", p: "Workshops run on a DMS that places the order. Insurance partners need the right price and availability mapped, and every status change flows back to the DMS.", chips: ["DMS", "Workshop flows", "Insurance"] },
    ],
  },
  fintech: {
    title: "Fintech",
    where: "DeerX · KenPay",
    cards: [
      { h: "Double-entry ledger", p: "Journals and ledger entries where debits always equal credits, including processor fees through a fees-payable clearing account, reviewed with a chartered accountant.", chips: ["Journals", "Clearing accounts", "Fee accounting"] },
      { h: "Payment providers", p: "Stripe and PayPal for top-ups and payment links, with verified webhooks processed asynchronously by a dedicated worker.", chips: ["Stripe", "PayPal", "Webhooks"] },
      { h: "Money safety", p: "Duplicate webhook protection, idempotency keys and row locking, so the same payment is never applied twice and a balance is never spent twice.", chips: ["Idempotency", "Row locks", "Double spend"] },
      { h: "Payouts, KYC, reconciliation", p: "Withdrawals through PayPal Payouts, KYC with admin review, transaction limits, and a reconciliation service that checks our records against the providers.", chips: ["Payouts", "KYC", "Reconciliation"] },
    ],
  },
  also: ["Warehousing and CRM", "Healthcare apps", "Outdoor and travel apps", "Enterprise events", "A/B testing"],
};

// What KenPay runs on: services only, a few words each.
export const kenpayStack = [
  { h: "AWS", note: "Production infrastructure", items: ["ECS Fargate", "ECR", "VPC", "Load Balancer", "RDS PostgreSQL", "S3", "Secrets Manager", "CloudWatch"] },
  { h: "Payments", note: "Top-ups, payment links and payouts", items: ["Stripe", "PayPal", "Double-entry ledger", "Reconciliation"] },
  { h: "Backend", note: "APIs, worker and background jobs", items: ["NestJS", "TypeScript", "PostgreSQL", "pg-boss", "Docker", "Telegram Bot API"] },
];

export const hpCards = [
  { h: "Two kinds of dealers", p: "API dealers are asked for price and stock live. Catalogue dealers send big parts and stock files over SFTP, which pipelines fetch, normalise and load into a catalog of over 6 million parts." },
  { h: "Ingestion at scale", p: "Moving the heaviest catalogue import to AWS Lambda with bulk database writes cut a run from over 8 hours to under 4 minutes. Queries are tuned for millions of rows." },
  { h: "Order lifecycle", p: "Confirmation, cancellation, delivery and status updates. Dealers call our API, and we forward each change to the DMS by webhook so workshop, dealer and DMS stay in sync." },
  { h: "Architecture", p: "Microservices on EC2 and ECS, SNS and SQS to decouple workflows, Lambda where serverless fits, and dealer workloads on separate consumers so they never block the main app." },
];

export const experience = [
  { when: "Jan 2026 – Present", role: "Senior Software Engineer", org: "DeerX", url: "https://deerx.io", text: "Production AWS architecture and payments backend for KenPay: ECS Fargate, VPC, ALB, RDS, Stripe, PayPal and a double-entry ledger.", link: { href: "https://kenpay.co", label: "kenpay.co" } },
  { when: "Nov 2022 – Oct 2025", role: "Senior Software Engineer", org: "Gogroup, Germany", url: "https://www.gogroup.co/", text: "HelloParts and Warehousing1 in Ruby on Rails and Node.js: VIN-based ordering, 20+ dealer integrations, a 6M+ part catalog, SNS and SQS pricing, Pusher, insurance and workshop flows." },
  { when: "Jul 2022 – Dec 2022", role: "Senior Software Engineer", org: "Tai, Nepal", url: "https://tai.co.jp/en/news_category/terakoya/", text: "A GraphQL API in Rails over several services, sign-in with AWS Cognito and Google, and wider RSpec coverage." },
  { when: "Nov 2018 – Feb 2022", role: "Software Engineer", org: "Kotuko, Italy", url: "https://www.kotuko.com.np/", text: "An event platform for clients including Tommy Hilfiger, LG and HDI, plus the V-Care and Mountain Guide apps. Rails, PostgreSQL, Redis, Sidekiq, PayPal, OneSignal and FCM." },
  { when: "Feb 2018 – Jun 2018", role: "Software Engineer Intern", org: "Microsoft Innovation Center, Kathmandu", text: "Features and database queries in Rails and PostgreSQL, with code reviews and pair programming." },
];

export const projects = [
  { name: "KenPay", tag: "Fintech · DeerX", url: "https://kenpay.co", visit: "kenpay.co", text: "US points wallet and payments platform: card and PayPal top-ups, payment links, a double-entry ledger and payouts.", stack: ["NestJS", "Stripe", "PayPal", "ECS Fargate"], hue: 178 },
  { name: "HelloParts", tag: "Automotive · Gogroup", url: "https://helloparts.com/", visit: "helloparts.com", text: "Parts catalog and ordering platform connecting workshops, DMS systems, insurance partners and 20+ dealers.", stack: ["Rails", "Node.js", "SNS · SQS", "Pusher"], hue: 205 },
  { name: "Warehousing1", tag: "Logistics · Gogroup", url: "https://warehousing1.com/", visit: "warehousing1.com", text: "Matches customers with partner warehouses. Pipedrive CRM integration and A/B testing with Split.", stack: ["Rails", "Pipedrive", "Split"], hue: 190 },
  { name: "V-Care", tag: "Healthcare · Kotuko", url: "https://kotuko.it/bandi/", visit: "kotuko.it", text: "A child health app that keeps a child's records and gives parents health suggestions.", stack: ["Rails", "PostgreSQL"], hue: 165 },
  { name: "Mountain Guide", tag: "Outdoors · Kotuko", url: "https://apps.apple.com/us/app/mountain-guide/id1553738583", visit: "App Store", text: "Connects people with certified mountain guides in the Aosta Valley for climbing, trekking and ski mountaineering.", stack: ["Rails", "PostgreSQL", "PayPal"], hue: 215 },
  { name: "Enterprise events", tag: "Events · Kotuko", text: "Event management for clients including Tommy Hilfiger, LG and HDI. Rails with Redis and Sidekiq, PayPal and push notifications.", stack: ["Rails", "Sidekiq", "OneSignal"], hue: 195 },
];

export const skills = [
  { h: "Languages and frameworks", items: ["Ruby", "Ruby on Rails", "TypeScript", "JavaScript", "Node.js", "NestJS", "Express", "Next.js", "React"] },
  { h: "AWS", items: ["ECS Fargate", "EC2", "ECR", "ALB", "VPC", "RDS", "S3", "Lambda", "SNS", "SQS", "Secrets Manager", "CloudWatch", "IAM", "SES", "Cognito"] },
  { h: "Data and queues", items: ["PostgreSQL", "Redis", "Drizzle ORM", "Sidekiq", "pg-boss", "SNS and SQS"] },
  { h: "Payments and integrations", items: ["Stripe", "PayPal Checkout", "PayPal Payouts", "Pusher", "Pipedrive", "SFTP", "Telegram Bot API", "Cloudflare Turnstile"] },
  { h: "APIs and DevOps", items: ["REST", "GraphQL", "Webhooks", "OpenAPI", "JWT", "Docker", "Jenkins", "GitHub"] },
  { h: "Testing and monitoring", items: ["RSpec", "Factory Bot", "Jest", "New Relic", "CloudWatch", "Pino"] },
];

export const education = [
  { h: "Master of Computing", p: "Lincoln University · 2023" },
  { h: "B.Sc. Computer Science and Information Technology", p: "Tribhuvan University · 2018" },
];

export const community = [
  { h: "Microsoft Student Partner", p: "Organised an Azure Bootcamp for 200+ students and ran technology workshops." },
  { h: "Hult Prize Campus Representative", p: "Ran the campus round of the startup competition and mentored student teams." },
];
