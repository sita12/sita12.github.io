// Everything the page says lives here, so the facts match the resume in one place.

export const person = {
  name: "Sita Neupane",
  role: "Senior Backend Engineer",
  summary: "7+ years building automotive and fintech backends in Ruby on Rails, Node.js, TypeScript and AWS.",
  email: "sitaneupane5700@gmail.com",
  github: "https://github.com/sita12",
  linkedin: "https://linkedin.com/in/sita-neupane-324755159/",
  resume: "/Sita-Neupane-Resume.pdf",
};

export const nav = [
  { id: "work", label: "Work" },
  { id: "experience", label: "Experience" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

export const about = [
  "I build the backend systems that move orders and money.",
  "Three years in automotive parts, where a VIN, a part number and a dealer's stock file have to agree, and now fintech, where every cent lands in the right ledger account.",
  "I take features from the database schema to production on AWS.",
];

export const featured = [
  {
    id: "kenpay",
    name: "KenPay",
    org: "DeerX",
    when: "Jan 2026 – Present",
    url: "https://kenpay.co",
    line: "US points wallet and payments platform.",
    bullets: [
      "Set up the production architecture on AWS: ECS Fargate, VPC, Application Load Balancer, RDS PostgreSQL, S3, Secrets Manager and CloudWatch.",
      "Integrated Stripe and PayPal top-ups and payment links, with verified, idempotent webhook processing through a background worker.",
      "Built a double-entry ledger, reviewed with a chartered accountant.",
      "Built PayPal payouts, KYC review, point transfers and a reconciliation service.",
    ],
    chips: ["NestJS", "TypeScript", "PostgreSQL", "AWS", "Stripe", "PayPal", "Docker"],
  },
  {
    id: "helloparts",
    name: "HelloParts",
    org: "Gogroup",
    when: "Nov 2022 – Oct 2025",
    url: "https://helloparts.com/",
    line: "Automotive parts catalog and ordering platform, from VIN to delivery.",
    bullets: [
      "Built VIN-based parts ordering in Ruby on Rails and Node.js, connecting workshops, DMS systems, insurance partners and 20+ dealers.",
      "Integrated dealers through live APIs and SFTP catalogue files, feeding a catalog of 6M+ parts.",
      "Moved the heaviest catalogue import to AWS Lambda with bulk writes, cutting a run from over 8 hours to under 4 minutes.",
      "Built event-driven pricing with SNS and SQS, with live results to workshops through Pusher.",
    ],
    chips: ["Ruby on Rails", "Node.js", "PostgreSQL", "AWS Lambda", "SNS · SQS", "Pusher"],
  },
];

export const experience = [
  { when: "Jan 2026 – Present", role: "Senior Software Engineer", org: "DeerX", text: "Built the payments platform and AWS architecture for", links: [{ href: "https://kenpay.co", label: "KenPay" }] },
  { when: "Nov 2022 – Oct 2025", role: "Senior Software Engineer", org: "Gogroup, Germany", text: "Built parts ordering for", links: [{ href: "https://helloparts.com/", label: "HelloParts" }, { href: "https://warehousing1.com/", label: "Warehousing1" }], tail: "CRM and A/B testing." },
  { when: "Jul 2022 – Dec 2022", role: "Senior Software Engineer", org: "Tai, Nepal", text: "Designed a GraphQL API in Rails and added sign-in with AWS Cognito." },
  { when: "Nov 2018 – Feb 2022", role: "Software Engineer", org: "Kotuko, Italy", text: "Built an event platform for Tommy Hilfiger, LG and HDI, plus", links: [{ href: "https://kotuko.it/bandi/", label: "V-Care" }, { href: "https://apps.apple.com/us/app/mountain-guide/id1553738583", label: "Mountain Guide" }] },
  { when: "Feb 2018 – Jun 2018", role: "Software Engineer Intern", org: "Microsoft Innovation Center, Kathmandu", text: "Built Rails and PostgreSQL features with code reviews and pair programming." },
];

export const skills = [
  { h: "Languages", items: ["Ruby", "TypeScript", "JavaScript"] },
  { h: "Frameworks", items: ["Ruby on Rails", "Node.js", "NestJS", "Express", "Next.js", "React"] },
  { h: "AWS", items: ["ECS Fargate", "EC2", "ECR", "Lambda", "SNS", "SQS", "RDS", "S3", "Load Balancer", "VPC", "CloudWatch", "Secrets Manager"] },
  { h: "Databases", items: ["PostgreSQL", "Redis", "Drizzle ORM", "Sidekiq", "pg-boss"] },
  { h: "Payments and integrations", items: ["Stripe", "PayPal", "Pusher", "Pipedrive", "SFTP", "Telegram Bot API", "Webhooks"] },
];

export const education = [
  { h: "Master of Computing", p: "Lincoln University, 2023" },
  { h: "B.Sc. Computer Science and Information Technology", p: "Tribhuvan University, 2018" },
];
