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
  { id: "kenpay", label: "KenPay" },
  { id: "helloparts", label: "HelloParts" },
  { id: "experience", label: "Experience" },
  { id: "work", label: "Work" },
  { id: "contact", label: "Contact" },
];

export const marquee = [
  "Ruby on Rails", "Node.js", "TypeScript", "NestJS", "PostgreSQL", "AWS ECS Fargate",
  "SNS · SQS", "Lambda", "Stripe", "PayPal", "Pusher", "Redis", "Docker",
];

export const about =
  "Eight years of backend work, mostly Ruby on Rails and Node.js. Three of them inside the automotive parts trade, where a VIN, a part number and a dealer's stock file have to agree. Now fintech, where every cent has to land in the right ledger account. I like the parts of a system where orders and money change hands, and I take them from the schema to production on AWS.";

export const facts = [
  { value: 8, suffix: " years", label: "building backends" },
  { value: 6, suffix: "M+", label: "parts in the HelloParts catalog" },
  { value: 20, suffix: "+", label: "dealer integrations" },
  { value: 4, prefix: "8 h → ", suffix: " min", label: "catalogue import after moving it to Lambda" },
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
      { h: "Payouts, KYC, reconciliation", p: "Withdrawals through PayPal Payouts and Stripe Connect, KYC with admin review, transaction limits, and a reconciliation service that checks our records against the providers.", chips: ["Payouts", "KYC", "Reconciliation"] },
    ],
  },
  also: ["Warehousing and CRM", "Healthcare apps", "Outdoor and travel apps", "Enterprise events", "A/B testing"],
};

// VIN structure (ISO 3779). The sample is made up for illustration.
export const vin = {
  sample: "WDD2050421F123456",
  parts: [
    { from: 0, to: 3, name: "WMI", label: "World manufacturer identifier", note: "Tells you the brand and country. This is how the platform knew which brand's catalogue to search." },
    { from: 3, to: 8, name: "VDS", label: "Vehicle descriptor", note: "Model, body and engine. Used to check that a requested part really fits this vehicle." },
    { from: 8, to: 9, name: "Check", label: "Check digit", note: "A checksum over the other 16 characters, so a mistyped VIN is caught before it reaches a dealer." },
    { from: 9, to: 10, name: "Year", label: "Model year", note: "One character for the model year. Parts can change between years of the same model." },
    { from: 10, to: 11, name: "Plant", label: "Assembly plant", note: "Where the car was built. Some parts differ by plant." },
    { from: 11, to: 17, name: "Serial", label: "Serial number", note: "Identifies the single vehicle." },
  ],
};

// Example journal entries. Amounts are illustrative; the account structure is the real idea.
export const journals = [
  {
    id: "topup",
    label: "Card top-up",
    story: "A customer tops up $100 by card. Stripe charges a $3.20 fee, held in a clearing account until the real fee is confirmed.",
    rows: [
      { account: "Stripe receivable", dr: 100, cr: 0 },
      { account: "Customer wallet", dr: 0, cr: 100 },
      { account: "Processor fees", dr: 3.2, cr: 0 },
      { account: "Fees payable (clearing)", dr: 0, cr: 3.2 },
    ],
  },
  {
    id: "transfer",
    label: "Wallet transfer",
    story: "A customer sends $50 to a vendor. The sender pays a $1 commission on top, so the vendor receives the full $50.",
    rows: [
      { account: "Sender wallet", dr: 50, cr: 0 },
      { account: "Vendor wallet", dr: 0, cr: 50 },
      { account: "Sender wallet", dr: 1, cr: 0 },
      { account: "Commission revenue", dr: 0, cr: 1 },
    ],
  },
  {
    id: "withdraw",
    label: "Withdrawal",
    story: "A vendor withdraws $80 by PayPal. The points go on hold first and only leave once the payout is paid; a failed payout returns them.",
    rows: [
      { account: "Vendor wallet", dr: 80, cr: 0 },
      { account: "Payouts on hold", dr: 0, cr: 80 },
      { account: "Payouts on hold", dr: 80, cr: 0 },
      { account: "PayPal balance", dr: 0, cr: 80 },
    ],
  },
];

export const arch = {
  columns: [
    { title: "Internet", nodes: [
      { id: "users", name: "Customers and vendors", sub: "user app" },
      { id: "admins", name: "Admins", sub: "admin panel" },
      { id: "providers", name: "Stripe · PayPal · Telegram", sub: "signed webhooks", tone: "sky" },
    ] },
    { title: "Public subnets", nodes: [
      { id: "alb", name: "Application Load Balancer", sub: "HTTPS · host-based routing for kenpay.co", tone: "key" },
      { id: "rule", name: "Payment API locked down", sub: "only signed webhooks and our services pass", tone: "shield" },
      { id: "nat", name: "NAT gateway", sub: "outbound to Stripe, PayPal, email" },
    ] },
    { title: "Private subnets · ECS Fargate", code: "dpay-prod", wide: true, nodes: [
      { id: "userapi", name: "user-api", mono: true },
      { id: "payapi", name: "payment-api", mono: true },
      { id: "adminapi", name: "admin-api", mono: true },
      { id: "worker", name: "payment worker", sub: "pg-boss jobs", mono: true },
      { id: "recon", name: "reconciliation", mono: true },
      { id: "fe", name: "user app · admin app", mono: true },
    ] },
    { title: "Data and platform", nodes: [
      { id: "rds", name: "RDS PostgreSQL", sub: "a database per service · bastion", tone: "key" },
      { id: "s3", name: "S3, private", sub: "pre-signed URLs · gateway endpoint" },
      { id: "secrets", name: "Secrets Manager · IAM", sub: "injected into tasks" },
      { id: "cw", name: "CloudWatch · Budgets", sub: "logs and cost tracking" },
    ] },
  ],
  traces: [
    { id: "topup", label: "Card top-up", steps: [
      { node: "users", text: "A customer starts a top-up in the user app." },
      { node: "alb", text: "The load balancer routes kenpay.co traffic over HTTPS." },
      { node: "userapi", text: "user-api checks the session and forwards to the payment service." },
      { node: "payapi", text: "payment-api creates the payment with an idempotency key." },
      { node: "nat", text: "It calls Stripe or PayPal through the NAT gateway." },
      { node: "providers", text: "The provider confirms and sends a signed webhook." },
      { node: "rule", text: "Only signed webhooks may reach the payment service." },
      { node: "worker", text: "The worker processes the webhook from the pg-boss queue." },
      { node: "rds", text: "The ledger records balanced entries and the wallet is credited." },
    ] },
    { id: "withdraw", label: "Withdrawal", steps: [
      { node: "users", text: "A vendor asks to withdraw points." },
      { node: "alb", text: "The request arrives through the load balancer." },
      { node: "userapi", text: "user-api checks the session and eligibility rules." },
      { node: "payapi", text: "payment-api puts the points on hold." },
      { node: "rds", text: "The hold is a ledger entry, so the balance can't be spent twice." },
      { node: "worker", text: "A scheduled job sends the payout." },
      { node: "nat", text: "It reaches PayPal Payouts or Stripe Connect through NAT." },
      { node: "recon", text: "Reconciliation checks our records against the provider's." },
    ] },
    { id: "admin", label: "Admin review", steps: [
      { node: "admins", text: "An admin opens the admin panel." },
      { node: "alb", text: "Host-based routing sends it to the admin app." },
      { node: "adminapi", text: "admin-api checks the admin's role." },
      { node: "s3", text: "KYC files open through short-lived pre-signed URLs." },
      { node: "rds", text: "Decisions are saved in the admin database." },
      { node: "cw", text: "Every service logs to CloudWatch." },
    ] },
  ],
  infra: [
    ["Microservices on", "ECS Fargate", ": three APIs, a payment worker, a reconciliation service and two frontends."],
    ["A custom", "VPC", " with services and the database in private subnets, and a NAT gateway for outbound calls."],
    ["An", "Application Load Balancer", " with HTTPS and host-based routing, and rules that keep the payment service off the public internet."],
    ["", "RDS PostgreSQL", " with a database per service, and a bastion host for admin access."],
    ["Images on", "ECR", " with a deploy script, versioned task definitions and rolling deployments."],
    ["Secrets in", "Secrets Manager", ", IAM task roles, a private S3 bucket for KYC files, CloudWatch logs and Budgets."],
    ["Cost work:", "right-sized", " Fargate tasks, removed an unused RDS instance and stopped idle services."],
  ],
  payments: [
    ["", "Stripe and PayPal", " top-ups and payment links, with verified webhooks processed by a worker through pg-boss."],
    ["A", "double-entry ledger", ", including processor fees through a clearing account, reviewed with a chartered accountant."],
    ["", "Idempotent", " processing: duplicate webhook protection, idempotency keys and row locks against double spending."],
    ["", "Scheduled jobs", " for webhook sweeps, stale payments, fee backfills, payout sync and reconciliation."],
    ["Point transfers with commission,", "PayPal Payouts", " withdrawals with eligibility rules, KYC review and Telegram alerts."],
    ["Security:", "JWT sessions", ", Cloudflare Turnstile, role-based access and usernames instead of emails."],
  ],
};

export const hpSteps = [
  { n: 1, h: "DMS", p: "sends a VIN and part numbers" },
  { n: 2, h: "VIN check", p: "brand found, parts validated" },
  { n: 3, h: "SNS topic", p: "request published" },
  { n: 4, h: "SQS queue", p: "decoupled, retried" },
  { n: 5, h: "Price and stock consumer", p: "API dealers live, catalogue dealers from the DB" },
  { n: 6, h: "Pusher", p: "workshop sees prices instantly" },
];

// Illustration of what a workshop sees. Dealers and prices are made up.
export const hpResults = [
  { dealer: "Dealer A", kind: "API", part: "Brake pads, front", type: "Genuine", price: "€84.90", stock: "In stock" },
  { dealer: "Dealer B", kind: "Catalogue", part: "Brake pads, front", type: "Aftermarket", price: "€52.40", stock: "In stock" },
  { dealer: "Dealer C", kind: "API", part: "Brake pads, front", type: "Genuine", price: "€88.10", stock: "2 days" },
  { dealer: "Dealer D", kind: "Catalogue", part: "Brake pads, front", type: "OEM", price: "€79.00", stock: "Low stock" },
];

export const hpCards = [
  { h: "Two kinds of dealers", p: "API dealers are asked for price and stock live. Catalogue dealers send big parts and stock files over SFTP, which pipelines fetch, normalise and load into a catalog of over 6 million parts." },
  { h: "Ingestion at scale", p: "Moving the heaviest catalogue import to AWS Lambda with bulk database writes cut a run from over 8 hours to under 4 minutes. Queries are tuned for millions of rows." },
  { h: "Order lifecycle", p: "Confirmation, cancellation, delivery and status updates. Dealers call our API, and we forward each change to the DMS by webhook so workshop, dealer and DMS stay in sync." },
  { h: "Architecture", p: "Microservices on EC2 and ECS, SNS and SQS to decouple workflows, Lambda where serverless fits, and dealer workloads on separate consumers so they never block the main app." },
];

export const experience = [
  { when: "Jan 2026 – Present", role: "Senior Software Engineer", org: "DeerX", url: "https://deerx.io", text: "Production AWS architecture and payments backend for KenPay: ECS Fargate, VPC, ALB, RDS, Stripe, PayPal and a double-entry ledger.", link: { href: "https://kenpay.co", label: "kenpay.co" } },
  { when: "Nov 2022 – Oct 2025", role: "Senior Software Engineer", org: "Gogroup, Germany", text: "HelloParts and Warehousing1 in Ruby on Rails and Node.js: VIN-based ordering, 20+ dealer integrations, a 6M+ part catalog, SNS and SQS pricing, Pusher, insurance and workshop flows." },
  { when: "Jul 2022 – Dec 2022", role: "Senior Software Engineer", org: "Tai, Nepal", text: "A GraphQL API in Rails over several services, sign-in with AWS Cognito and Google, and wider RSpec coverage." },
  { when: "Nov 2018 – Feb 2022", role: "Software Engineer", org: "Kotuko, Italy", text: "An event platform for clients including Tommy Hilfiger, LG and HDI, plus the V-Care and Mountain Guide apps. Rails, PostgreSQL, Redis, Sidekiq, PayPal, OneSignal and FCM." },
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
  { h: "AWS", items: ["ECS Fargate", "EC2", "ECR", "ALB", "VPC", "NAT gateway", "RDS", "S3", "Lambda", "SNS", "SQS", "Secrets Manager", "CloudWatch", "IAM", "SES", "Cognito"] },
  { h: "Data and queues", items: ["PostgreSQL", "Redis", "Drizzle ORM", "Sidekiq", "pg-boss", "SNS and SQS"] },
  { h: "Payments and integrations", items: ["Stripe", "Stripe Connect", "PayPal Checkout", "PayPal Payouts", "Pusher", "Pipedrive", "SFTP", "Telegram Bot API", "Cloudflare Turnstile"] },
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
