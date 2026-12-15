import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  BarChart3,
  Bot,
  BriefcaseBusiness,
  Code2,
  Database,
  FileJson2,
  Fuel,
  GraduationCap,
  Handshake,
  Layers3,
  Link2,
  Lightbulb,
  Network,
  ShieldCheck,
  Trophy,
  UsersRound,
  Volleyball,
} from "lucide-react";

export const profile = {
  name: "Smit Joshi",
  role: "Software Developer",
  location: "Gandhinagar, Gujarat, India",
  email: "joshismit2812@gmail.com",
  linkedin: "https://linkedin.com/in/smit-joshi-ab1062224",
  github: "https://github.com/smitzo",
  odooGithub: "https://github.com/smjo-odoo",
  odoo: "https://www.odoo.com",
  // Set to a file in public/, for example "/smit-joshi-resume.pdf", to show the Résumé button.
  resumeHref: "",
};

// Section links start with "/" so they also work from the blog routes.
export const navItems = [
  ["Experience", "/#experience"],
  ["Work", "/#projects"],
  ["Blogs", "/blogs"],
  ["About", "/#about"],
  ["Contact", "#contact"],
];

// Lower order numbers appear first. Leave gaps to move one card between two others.
// Achievements are hidden by setting order to null.
function orderedCards(cards) {
  return cards
    .filter((card) => Number.isFinite(card.order))
    .sort((a, b) => a.order - b.order);
}

// Project cards are ordered for AI and backend engineering roles.
//   showProject: false  removes the card entirely.
//   showDemo: false     keeps the card and source link but hides an unreliable live demo.
export const projectCatalog = {
  financeAgent: {
    order: 10,
    showProject: true,
    showDemo: true,
    title: "Finance Agent",
    icon: Bot,
    eyebrow: "Agentic freight-bill audit",
    status: "Live",
    state: "completed",
    featured: true,
    accent: "#337d5d",
    githubHref: "https://github.com/smitzo/Finance_Agent",
    liveHref: "https://freightflow-ai-steel.vercel.app",
    screenshot: "/project-screenshots/finance-agent.png",
    screenshotAlt: "Finance Agent deployed landing page",
    walkthrough: {
      src: "/project-videos/finance-agent.mp4",
      poster: "/project-videos/finance-agent.jpg",
    },
    description:
      "A multi-tenant audit platform that checks carrier freight bills against contracts, shipments and bills of lading, then approves, disputes or escalates each bill.",
    highlights: [
      "Deterministic rule checks decide first. The LLM is consulted only for fuzzy carrier or overlapping-contract matches, with a rules fallback.",
      "Human review runs through LangGraph interrupts, with state checkpointed in PostgreSQL so a paused bill resumes in the same thread.",
      "Idempotent ingestion per tenant, processed by Celery workers with Neo4j evidence lookups.",
    ],
    flow: [
      "FastAPI ingest",
      "Celery worker",
      "Postgres + Neo4j context",
      "Rules, then LLM",
      "Approve / dispute / review",
    ],
    tags: ["FastAPI", "LangGraph", "PostgreSQL", "Neo4j", "Celery"],
  },
  claimProcessor: {
    order: 20,
    showProject: true,
    showDemo: true,
    title: "Mediclaim OS",
    icon: FileJson2,
    eyebrow: "LLM document pipeline",
    status: "Live",
    state: "completed",
    accent: "#7654b4",
    githubHref: "https://github.com/smitzo/Mediclaim-OS",
    liveHref: "https://mediclaim-os.vercel.app/",
    screenshot: "/project-screenshots/mediclaim-os-landing.png",
    screenshotAlt: "Mediclaim OS landing page: values read from a claim, each with its page number, beside the hospital bill",
    walkthrough: {
      src: "/project-videos/mediclaim-os.mp4",
      poster: "/project-videos/mediclaim-os.jpg",
    },
    description:
      "Turns a medical-claim PDF into one validated JSON record covering patient identity, discharge summary and itemised bill.",
    highlights: [
      "Hybrid page classifier: text heuristics first, the LLM only for pages it cannot place.",
      "A per-run LLM call and token budget shared safely across parallel LangGraph extraction agents.",
      "Idempotency keys, a durable outbox for job dispatch, Decimal money handling, and CI over tests, migrations and Playwright.",
    ],
    flow: [
      "Upload PDF",
      "Durable job + outbox",
      "Page segregator",
      "ID / discharge / bill agents",
      "Validated JSON",
    ],
    tags: ["FastAPI", "LangGraph", "Celery", "PostgreSQL", "Python"],
  },
  databoom: {
    order: 30,
    showProject: true,
    showDemo: true,
    title: "DataBoom",
    icon: Network,
    eyebrow: "Synthetic data platform",
    status: "Active build",
    state: "progress",
    accent: "#6d5dfc",
    githubHref: "https://github.com/smitzo/DataBoom",
    screenshot: "/project-screenshots/databoom.png",
    screenshotAlt: "DataBoom landing page with a synthetic data run dashboard",
    description:
      "Generates synthetic relational, document and graph datasets from PostgreSQL schemas, so teams can test on realistic data instead of production copies.",
    highlights: [
      "The foreign-key graph is topologically ordered, so parent rows exist before children and every key stays valid.",
      "LLM generation plans are strictly validated and reviewed before use, with a deterministic planner as fallback.",
      "Seeded, reproducible runs, with Gaussian-copula and GMM synthesis benchmarked up to 1M rows.",
    ],
    flow: [
      "Schema or live introspection",
      "Reviewed generation plan",
      "Seeded rows in FK order",
      "CSV / JSON / SQL export",
      "Validation report",
    ],
    tags: ["Python", "FastAPI", "PostgreSQL", "Next.js", "LLM planning"],
  },
  urlShortener: {
    order: 40,
    showProject: true,
    showDemo: true,
    title: "URL Shortener",
    icon: Link2,
    eyebrow: "Secure link service",
    status: "Active build",
    state: "progress",
    accent: "#0c8ea0",
    githubHref: "https://github.com/smitzo/URL-Shortner",
    screenshot: "/project-screenshots/url-shortener-landing.png",
    screenshotAlt: "URL Shortener landing page with a short link, click analytics and a QR code",
    description:
      "A short-link service with QR codes and click analytics, built with the abuse and security controls a public link service needs.",
    highlights: [
      "Rate limits on the API and on link creation; localhost and private-network targets are rejected.",
      "Per-link admin keys stored as SHA-256 hashes and compared in constant time to gate analytics and CSV export.",
      "Redirects return immediately while clicks are recorded in the background.",
    ],
    flow: [
      "Validated create",
      "nanoid code in Postgres",
      "302 redirect",
      "Background click record",
      "Key-gated analytics",
    ],
    tags: ["Node.js", "Express", "TypeScript", "Prisma", "PostgreSQL"],
  },
  fuelUp: {
    order: 50,
    showProject: false,
    showDemo: false,
    title: "Fuel Up",
    icon: Fuel,
    eyebrow: "Fuel and route planner",
    status: "In progress",
    state: "progress",
    accent: "#c16b2f",
    githubHref: "https://github.com/smitzo/FuelUp",
    liveHref: "https://fuel-up-sigma.vercel.app/",
    screenshot: "/project-screenshots/fuel-up.png",
    screenshotAlt: "Fuel Up route-planning interface",
    description:
      "Plans driving routes and recommends where to refuel, using vehicle range, reserve fuel and station prices.",
    highlights: [
      "Redis plan cache with a rebuild lock; keys are versioned by station snapshot and price watermark, so cached plans never outlive their prices.",
      "Decimal fuel-stop optimiser with rate limiting, price provenance and CI over 160+ tests.",
    ],
    tags: ["Django", "PostgreSQL", "Redis", "Next.js", "Docker"],
  },
  employeeAnalytics: {
    order: 60,
    showProject: true,
    showDemo: true,
    title: "Workpulse",
    icon: BarChart3,
    eyebrow: "Operational reporting",
    status: "Live",
    state: "completed",
    accent: "#a14875",
    githubHref: "https://github.com/smitzo/Workpulse",
    liveHref: "https://employee-data-analytics-app.vercel.app/",
    screenshot: "/project-screenshots/workpulse-landing.png",
    screenshotAlt: "Workpulse landing page with the work-health score, KPIs and department hours",
    description:
      "An employee work-log, attendance and analytics dashboard with data scoped to admins, managers and employees.",
    highlights: [
      "Role-scoped querysets so each user only aggregates the employees they are allowed to see.",
      "Heatmaps, ideal-versus-actual and trend analytics, with HTML report export.",
    ],
    tags: ["Django REST Framework", "PostgreSQL", "Next.js", "TypeScript"],
  },
  clipboard: {
    order: 70,
    showProject: true,
    showDemo: true,
    title: "Clipboard",
    icon: ShieldCheck,
    eyebrow: "Cross-device text sharing",
    status: "Live",
    state: "completed",
    accent: "#3478c9",
    githubHref: "https://github.com/smitzo/clipboard",
    liveHref: "https://clipboard-theta-eight.vercel.app",
    screenshot: "/project-screenshots/clipboard-landing.png",
    screenshotAlt: "Clipboard landing page showing a room shared from a laptop to a phone by QR code",
    description:
      "Temporary encrypted rooms for moving text between devices, joined by room ID or QR code.",
    highlights: [
      "Room content is encrypted in memory with AES-256-GCM, a fresh IV per write and auth-tag verification.",
      "Optimistic concurrency with ETags (412 on conflict), bounded in-memory storage and graceful shutdown.",
    ],
    tags: ["Node.js", "Express", "React", "Playwright"],
  },
  paintCostAnalytics: {
    order: 80,
    showProject: false,
    showDemo: true,
    title: "Paint Cost Analytics Tool",
    icon: BarChart3,
    eyebrow: "Manufacturing analytics",
    status: "Delivered",
    state: "completed",
    accent: "#9b663d",
    githubHref: "https://github.com/smitzo/Paint-Cost-Analysis-Tool",
    description:
      "A manufacturing profitability tool that turns Excel sheets into paint-cost comparisons and clearer margin reporting for operators.",
    tags: ["Python", "Pandas", "openpyxl", "Tkinter"],
  },
  navijob: {
    order: 90,
    showProject: false,
    showDemo: true,
    title: "Navijob",
    icon: BriefcaseBusiness,
    eyebrow: "Job platform",
    status: "In progress",
    state: "progress",
    accent: "#3b7195",
    description:
      "A candidate-focused job platform for role discovery, saved opportunities, and application workflows.",
    tags: ["Django", "Next.js", "PostgreSQL", "Python"],
  },
};

export const projects = orderedCards(
  Object.entries(projectCatalog)
    .filter(([, project]) => project.showProject !== false)
    .map(([id, project]) => ({
      id,
      ...project,
      liveHref: project.showDemo === false ? "" : project.liveHref,
    })),
);

export const timeline = [
  {
    years: "Jan 2025 - Present",
    startDate: "2025-01-01",
    endDate: null,
    title: "Software Developer",
    org: "Odoo",
    orgHref: profile.odoo,
    team: "R&D Accounting & Invoicing",
    state: "progress",
    description:
      "I build accounting localisation in Python: turning a country's invoicing and record-keeping rules into Odoo features that stay correct when networks, providers and users don't behave.",
    icon: BriefcaseBusiness,
    // Always visible; the first one leads and takes the wider column.
    highlights: [
      {
        label: "Japan · In review",
        title: "Trusted timestamps for accounting documents",
        body: "Japanese law requires proof that a scanned bill has not changed. I'm building the Odoo module and the shared cloud service that timestamps documents for many customer databases through one rate-limited provider.",
        details: [
          "Fair scheduling: the database served least recently goes next, so one large batch cannot hold back everyone else.",
          "Durable queue: requests are stored first, then sent at the provider's pace. Rate-limited calls wait and retry automatically.",
          "Safe retries: resending a failed request reaches the same job, so a crash or lost reply never leaves a document with two timestamps.",
          "Every timestamp's signature, certificate chain and revocation status is verified before it is accepted.",
        ],
        tags: ["Python", "PostgreSQL", "Job queue", "Fair scheduling", "RFC 3161"],
      },
      {
        label: "Greece · Merged",
        title: "E-invoicing for government customers",
        body: "Implemented the Greek e-invoice format that businesses must use to bill the public sector through the Peppol network, with tests for invoices and credit notes.",
        tags: ["Peppol", "UBL XML", "E-invoicing"],
      },
      {
        label: "SQL · Merged",
        title: "Leaner tax-usage queries",
        body: "Rewrote the SQL that checks whether a tax is in use, so it filters records earlier across accounting, expenses, point of sale and purchase.",
        tags: ["PostgreSQL", "Query tuning", "Odoo ORM"],
      },
    ],
    points: [
      "Build tax reports and accounting integrations with the Odoo ORM and REST APIs.",
      "Contribute tests, fixes and technical documentation across the accounting localisations.",
    ],
    href: profile.odooGithub,
    action: "Open-source contributions",
  },
  {
    years: "Oct 2024 - Jan 2025",
    startDate: "2024-10-01",
    endDate: "2025-01-01",
    title: "Backend & Analytics Developer",
    org: "Freelance",
    state: "completed",
    description:
      "Backend-supported analytics for spreadsheet-heavy operational teams.",
    icon: Handshake,
    points: [
      "Built an employee management and analytics app for a manufacturing firm",
      "Built a paint-cost and profitability reporting tool for a manufacturing firm",
    ],
  },
  {
    years: "2021 - 2025",
    startDate: "2021-09-01",
    endDate: "2025-09-01",
    title: "B.E. Computer Engineering",
    org: "G H Patel College of Engineering & Technology",
    state: "education",
    description:
      "A project-led computer engineering foundation across software and robotics",
    icon: GraduationCap,
    points: [
      "CGPA 8.19/10",
      "GUJCOST grant recipient for a self-balancing robot prototype",
    ],
    coursework: [
      "Data Structures & Algorithms",
      "Operating Systems",
      "Computer Networks",
      "Databases",
      "Machine Learning",
      "NLP",
      "Big Data Analytics",
    ],
  },
];

// The static build includes the residency photo once it is added to public/achievements.
const iCreatePhoto = ["jpg", "jpeg", "png", "webp"]
  .map((extension) => `/achievements/icreate.${extension}`)
  .find((src) => existsSync(join(process.cwd(), "public", src)));

export const achievements = orderedCards([
  {
    order: 10,
    year: "2023",
    title: "Smart India Hackathon 2023 Finalist",
    organization: "Smart India Hackathon",
    category: "National hackathon",
    description:
      "Reached the finalist stage of Smart India Hackathon 2023 as part of a team solving a real-world problem through technology.",
    image: "/Smartindiahackathon.jpeg",
    imageAlt: "Smit Joshi and the Geeks of AI team at the Smart India Hackathon 2023 Grand Finale",
    icon: Trophy,
    accent: "#6d5dfc",
    tags: ["National finalist", "Team innovation", "Problem solving"],
    href: "https://www.linkedin.com/posts/smit-joshi-ab1062224_smartindiahackathon2023-smartindiahackathon-ugcPost-7144565725276352512-_krg/",
    action: "View SIH journey",
  },
  {
    order: 20,
    year: "2023",
    title: "Robofest Gujarat 3.0 Finalist",
    organization: "Gujarat Council on Science and Technology",
    category: "National robotics competition",
    description:
      "Reached the Level 3 finalist stage of Robofest Gujarat 3.0 with a self-balancing robot prototype.",
    image: "/robofest3.jpeg",
    imageAlt: "Smit Joshi with his Robofest 3.0 finalist team",
    icon: Bot,
    accent: "#9b663d",
    tags: ["Level 3 finalist", "Self-balancing robot", "Prototype engineering"],
    href: "https://www.gcet.ac.in/achivement.php?year=MjAyMw%3D%3D",
    action: "View GCET recognition",
    platform: "Website",
    secondaryHref: "https://x.com/InfoGujcost/status/1678354294230364161/photo/4",
    secondaryAction: "Twitter post by GUJCOST",
    secondaryPlatform: "X",
  },
  {
    order: 30,
    year: "2024",
    title: "iCreate Idea Accelerator (Startup Incubator residency)",
    organization: "iCreate",
    category: "Startup accelerator",
    description:
      "Selected for the iCreate Idea Accelerator Program and received structured mentorship for developing an early-stage technology idea.",
    image: iCreatePhoto,
    imageAlt: "iCreate Idea Accelerator residency",
    icon: Lightbulb,
    accent: "#0c8ea0",
    tags: ["Idea validation", "Startup mentorship", "Innovation"],
    href: "https://www.linkedin.com/posts/smit-joshi-ab1062224_i-received-the-opportunity-of-having-a-1-share-7155177224197787649-4qfV/",
    action: "View iCreate experience",
  },
  // {
  //   order: 40,
  //   type: "recognition",
  //   title: "Taking on the harder brief.",
  //   quote: "The design held up all the way through.",
  //   author: "Fifi",
  //   attribution: "Founder, Maxed",
  //   description:
  //     "I chose the crypto tax brief for Maxed’s Founding Engineer interview. I wasn’t selected, but the founder recognised my domain-aware design, edge-case testing, and attention to production reliability. That feedback is a milestone I’m proud of.",
  //   highlights: ["Edge cases first", "Extensible design", "Production reliability"],
  //   postId: "2095768795310960886",
  //   postUrl: "https://x.com/smitjoshi28/status/2095768795310960886",
  //   image: "/achievements/maxed-founder-feedback.png",
  // },
  {
    order: 50,
    year: "2023",
    title: "CSI GCET Core Team Member",
    organization: "Computer Society of India, GCET Student Branch",
    category: "Student leadership",
    description:
      "Selected for the CSI GCET core team, helping manage technical and non-technical events and organize hackathons for the campus community.",
    icon: UsersRound,
    accent: "#a14875",
    tags: ["Event operations", "Hackathon organizing", "Team leadership"],
    href: "https://www.instagram.com/p/Cwt-Fz2LbwH/",
    action: "View CSI announcement",
    platform: "Instagram",
  },
]);

export const skills = [
  {
    title: "Backend systems",
    icon: Code2,
    featured: true,
    items: ["Python", "FastAPI", "Django", "Node.js", "REST APIs", "Odoo", "Pydantic", "SQLAlchemy"],
  },
  {
    title: "AI engineering",
    icon: Bot,
    featured: true,
    items: ["LangGraph", "LangChain", "RAG", "Prompt design", "Structured outputs"],
  },
  {
    title: "Data & storage",
    icon: Database,
    items: ["PostgreSQL", "Redis", "MongoDB", "Neo4j", "MySQL", "SQL", "Cypher"],
  },
  {
    title: "Delivery",
    icon: Layers3,
    items: ["Docker", "Linux", "Git", "GitHub Actions", "GCP", "AWS", "TypeScript", "Next.js"],
  },
];

export const hobbies = [
  {
    title: "Sports, music & exploration",
    icon: Volleyball,
    description:
      "I have captained a volleyball team and actively play table tennis and other sports to stay fresh, energetic, and lively.",
    interests: [
      "🏐 Volleyball",
      "🏓 Table tennis",
      "🥋 MMA beginner",
      "🎵 Musical instruments",
    ],
  },
];
