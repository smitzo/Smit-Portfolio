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

export const navItems = [
  ["Experience", "#experience"],
  ["Work", "#projects"],
  ["About", "#about"],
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
    eyebrow: "Freight-bill validation",
    status: "In progress",
    state: "progress",
    featured: true,
    accent: "#337d5d",
    githubHref: "https://github.com/smitzo/Finance_Agent",
    liveHref: "https://freightflow-ai-steel.vercel.app",
    screenshot: "/project-screenshots/finance-agent.png",
    screenshotAlt: "Finance Agent deployed landing page",
    description:
      "A multi-tenant finance platform for validating carrier bills against contracts, shipments, and bills of lading through deterministic checks and audit-friendly workflows.",
    tags: ["FastAPI", "PostgreSQL", "LangGraph", "Neo4j", "Python"],
  },
  claimProcessor: {
    order: 20,
    showProject: true,
    showDemo: true,
    title: "Mediclaim OS",
    icon: FileJson2,
    eyebrow: "Document automation",
    status: "Delivered",
    state: "completed",
    accent: "#7654b4",
    githubHref: "https://github.com/smitzo/Document-Processor",
    liveHref: "",
    description:
      "A medical-claim PDF service that classifies pages, routes relevant content through dedicated extraction steps, and returns one structured JSON response.",
    tags: ["FastAPI", "LangGraph", "Python"],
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
    description:
      "A synthetic data platform for relational, document, and graph datasets. It preserves keys and relationships, supports deterministic runs and validation, and keeps AI-assisted plans reviewable before generation.",
    tags: ["Python", "FastAPI", "PostgreSQL", "Next.js", "LLM workflows"],
  },
  urlShortener: {
    order: 40,
    showProject: true,
    showDemo: true,
    title: "URL Shortener",
    icon: Link2,
    eyebrow: "Production-minded link service",
    status: "Active build",
    state: "progress",
    accent: "#0c8ea0",
    githubHref: "https://github.com/smitzo/URL-Shortner",
    description:
      "A full-stack URL shortener with custom codes, safe-target checks, protected click analytics, CSV exports, audit history, rate limits, and a Dockerized PostgreSQL runtime.",
    tags: ["Node.js", "Express", "TypeScript", "Prisma", "PostgreSQL"],
  },
  fuelUp: {
    order: 50,
    showProject: true,
    showDemo: false,
    title: "Fuel Up",
    icon: Fuel,
    eyebrow: "Fuel and route planner",
    status: "Shipped",
    state: "completed",
    accent: "#c16b2f",
    githubHref: "https://github.com/smitzo/FuelUp",
    liveHref: "https://fuel-up-sigma.vercel.app/",
    screenshot: "/project-screenshots/fuel-up.png",
    screenshotAlt: "Fuel Up route-planning interface",
    description:
      "A route planner for U.S. truckers that compares routes and recommends fuel stops using station prices, vehicle range, and trip constraints, with Redis caching and map visualization.",
    tags: ["Django", "Next.js", "TypeScript", "Redis", "Docker"],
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
    githubHref: "https://github.com/smitzo/Employee-Data-Analytics-App",
    liveHref: "https://employee-data-analytics-app.vercel.app/",
    screenshot: "/project-screenshots/workpulse.png",
    screenshotAlt: "Workpulse demo admin dashboard",
    description:
      "An analytics application for exploring employee performance data through filters, drill-down views, and reporting flows built around structured spreadsheets.",
    tags: ["Django", "Next.js", "PostgreSQL", "Python"],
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
    screenshot: "/project-screenshots/clipboard-v2.png",
    screenshotAlt: "Clipboard deployed room-sharing interface",
    description:
      "A temporary-room clipboard for moving text between devices. Room IDs and QR codes make joining quick, while participants can copy, update, or delete shared content.",
    tags: ["Node.js", "React", "WebSockets"],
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
    highlights: [
      {
        label: "Japan",
        title: "Trusted timestamps for scanned bills",
        body: "Tamper-evident storage for scanned bills and receipts. Each original file is hashed and timestamped by an RFC 3161 authority, so an auditor can later prove those exact bytes existed at that time.",
        details: [
          "Originals are protected from edits; a corrected scan is linked to the version it replaces.",
          "Timestamp requests are queued, so uploads finish while the authority works, and rate-limited calls are retried.",
          "A token only counts when it matches the file's digest. If Odoo misses the authority's reply, it can recover the cached timestamp.",
        ],
        tags: ["RFC 3161", "SHA-256", "Job queue", "Python"],
      },
      {
        label: "Greece",
        title: "B2G e-invoicing",
        body: "Implemented e-invoicing for Greek businesses that bill government customers, so their public-sector invoices are issued electronically from Odoo Accounting.",
        tags: ["E-invoicing", "Localisation", "Odoo ORM"],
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
      "Built an employee management and analytics for a manufacturing firm",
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
  {
    order: 40,
    type: "recognition",
    title: "Taking on the harder brief.",
    quote: "The design held up all the way through.",
    author: "Fifi",
    attribution: "Founder, Maxed",
    description:
      "I chose the crypto tax brief for Maxed’s Founding Engineer interview. I wasn’t selected, but the founder recognised my domain-aware design, edge-case testing, and attention to production reliability. That feedback is a milestone I’m proud of.",
    highlights: ["Edge cases first", "Extensible design", "Production reliability"],
    postId: "2095768795310960886",
    postUrl: "https://x.com/smitjoshi28/status/2095768795310960886",
    image: "/achievements/maxed-founder-feedback.png",
  },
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
