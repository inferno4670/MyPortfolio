/**
 * Single source of truth for public content.
 * Facts come from the PRD. Anything the owner has not supplied is `null`
 * and renders as a marked placeholder instead of being invented.
 */

export type Chapter = {
  id: string;
  number: string;
  title: string;
  kicker: string;
};

export const siteConfig = {
  name: "Rehan Aslam Khan",
  shortName: "RAK",
  role: "Backend engineering · Cloud · Distributed systems",
  description:
    "Rehan Aslam Khan — B.Tech. Electrical and Computer Engineering at Anjuman-I-Islam's Kalsekar Technical Campus. Backend and cloud engineering, with an interest in the systems in between.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  institution: "Anjuman-I-Islam's Kalsekar Technical Campus",
  degree: "B.Tech. Electrical and Computer Engineering",
};

export const chapters: Chapter[] = [
  { id: "introduction", number: "01", title: "Introduction", kicker: "Orientation" },
  { id: "journey", number: "02", title: "The Journey", kicker: "Background" },
  { id: "mindset", number: "03", title: "The Mindset", kicker: "Approach" },
  { id: "work", number: "04", title: "Selected Work", kicker: "Case studies" },
  { id: "universe", number: "05", title: "Technical Universe", kicker: "Inventory" },
  { id: "beyond", number: "06", title: "Beyond Engineering", kicker: "Direction" },
  { id: "connect", number: "07", title: "Let's Connect", kicker: "Contact" },
];

export const chapter = (id: string): Chapter =>
  chapters.find((c) => c.id === id) ?? chapters[0];

/* ------------------------------------------------------------------ */
/* 02 — Journey                                                        */
/* ------------------------------------------------------------------ */

export type JourneyEntry = {
  title: string;
  tag: string;
  summary: string;
  detail: string[];
};

export const journey: JourneyEntry[] = [
  {
    title: "A foundation in two disciplines",
    tag: "Education",
    summary: "Electrical and Computer Engineering, Anjuman-I-Islam's Kalsekar Technical Campus.",
    detail: [
      "The degree sits between circuits and code. That is where my interest actually formed: understanding the physical layer first, then building the software that gives it behaviour.",
      "Electronics made me comfortable with constraints — power, timing, tolerances. Computer engineering gave me a place to build with them.",
    ],
  },
  {
    title: "Toward backend engineering",
    tag: "Craft",
    summary: "Python, SQL and FastAPI as the working toolset.",
    detail: [
      "Backend work suits how I think: it is mostly about structure and consequences. A schema decision, a validation rule or an error response outlives the screen it was written for.",
      "I am deliberately learning the parts that are easy to skip — explicit API contracts, data modelling, request validation and predictable failure.",
    ],
  },
  {
    title: "Morphix",
    tag: "Project",
    summary: "A hardware-led system built around sensing and control.",
    detail: [
      "The project that joined the two halves of the degree: embedded acquisition, physical behaviour and the software layer that makes the system legible.",
      "Most of the learning came from the seam between domains, not from either one on its own.",
    ],
  },
  {
    title: "Tech Auction",
    tag: "Project",
    summary: "A multi-role auction application with server-enforced permissions.",
    detail: [
      "A full application rather than a demo: accounts, teams, administrative workflows and an auction whose state has to remain correct under concurrent bids.",
      "This is where I started treating authorization as a first-class design problem instead of a UI concern.",
    ],
  },
  {
    title: "The direction",
    tag: "Next",
    summary: "Cloud engineering now; distributed systems as the longer horizon.",
    detail: [
      "Deployment, infrastructure and observability are the current focus: understanding what happens to software once it leaves a local machine.",
      "Distributed systems is the natural continuation — the same questions of state, consistency and failure, at a larger scale.",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 03 — Mindset                                                         */
/* ------------------------------------------------------------------ */

export type Principle = {
  title: string;
  body: string;
};

export const principles: Principle[] = [
  {
    title: "Read the system before writing the code.",
    body: "I start with the entities and the relationships between them. When the data model is honest, most of the application stops being ambiguous.",
  },
  {
    title: "Design for the failure case.",
    body: "A request that cannot be served still has to answer clearly. Timeouts, partial writes and permission errors are part of the interface, not an afterthought.",
  },
  {
    title: "Keep the contract explicit.",
    body: "Typed schemas, validated input and errors that say what happened. The next person to use the API should not need me to explain it.",
  },
  {
    title: "Leave it legible.",
    body: "Modular layers, consistent naming, and no clever abstractions that only the author can follow. Maintainability is a design constraint.",
  },
];

/* ------------------------------------------------------------------ */
/* 04 — Selected work                                                   */
/* ------------------------------------------------------------------ */

export type ProjectSection = {
  title: string;
  body: string[];
  note?: string;
};

export type Project = {
  id: string;
  index: string;
  title: string;
  discipline: string;
  summary: string;
  stack: string[];
  status: string | null;
  links: { label: string; href: string }[];
  architecture: "morphix" | "auction";
  image?: string | null;
  sections: ProjectSection[];
};

export const projects: Project[] = [
  {
    id: "morphix",
    index: "01",
    title: "Morphix",
    discipline: "Hardware · Embedded · Software",
    summary:
      "A hardware-led system built around sensing and control, with a software layer that makes physical behaviour observable.",
    stack: ["Embedded systems", "Sensor integration", "Python", "Hardware / software interface"],
    status: null,
    links: [],
    architecture: "morphix",
    sections: [
      {
        title: "Overview",
        body: [
          "Morphix is a hardware-and-software build in which physical input is acquired at the embedded layer, processed, and then exposed through software so the system's state can be observed and controlled.",
          "It is the project that made the two halves of my degree one system rather than two syllabi.",
        ],
      },
      {
        title: "Problem",
        body: [
          "Hardware projects often stop at a demonstration: a reading appears, a component moves, the build is declared finished. The behaviour is visible but not explainable.",
          "Morphix is an attempt to close that gap — a device whose state can be read, reasoned about and acted on, rather than only watched.",
        ],
      },
      {
        title: "Architecture",
        body: [
          "The system is layered so that each part can be tested alone: sensing at the edge, an embedded control layer, a software layer that holds state and rules, and an interface for observation.",
          "The interesting engineering is translation. Electrical behaviour is continuous and noisy; software expects discrete, valid values.",
        ],
        note: "Component list, firmware detail and wiring documentation are pending owner confirmation.",
      },
      {
        title: "Implementation",
        body: [
          "Sensor acquisition and conditioning at the device boundary.",
          "An embedded control loop that turns readings into stable, meaningful state.",
          "A data path from device to software layer, with explicit handling of missing or invalid readings.",
          "An interface layer that surfaces live state instead of raw numbers alone.",
        ],
        note: "Specific components, boards and protocols to be confirmed by the owner.",
      },
      {
        title: "Challenges",
        body: [
          "Noise, timing and calibration: a value that looks correct in isolation can be wrong in context. Filtering and validation mattered as much as the application logic.",
          "Working across layers means debugging at the boundary — deciding whether a bad value came from the sensor, the control loop or the software above it.",
        ],
      },
      {
        title: "Status",
        body: [
          "Status, verified outcomes, repository and demonstration media are pending owner confirmation. They will be published here once documented.",
        ],
      },
    ],
  },
  {
    id: "tech-auction",
    index: "02",
    title: "Tech Auction",
    discipline: "Backend · Full-stack · Authorization",
    summary:
      "An auction platform with multiple participant roles, server-enforced permissions and administrative workflows.",
    stack: ["Python", "FastAPI", "PostgreSQL", "Supabase", "REST APIs"],
    status: null,
    links: [],
    architecture: "auction",
    sections: [
      {
        title: "Overview",
        body: [
          "Tech Auction is a web application for running auctions with more than one kind of participant: bidders, teams and administrators. It covers the full path from account creation to an administrative workflow.",
          "The build is an argument about where authority belongs: in the API and the database, never in the browser.",
        ],
      },
      {
        title: "Problem",
        body: [
          "An auction is a concurrency problem wearing a product interface. Two bids arriving at once must resolve into one correct state, and a role must only see and do what it is permitted to.",
          "Most auction tutorials solve the screen. The real work is the invariant underneath it.",
        ],
      },
      {
        title: "Architecture",
        body: [
          "A client layer for public and administrative interfaces, a FastAPI service layer that owns validation and business rules, and PostgreSQL as the single source of truth.",
          "Authentication establishes identity; authorization decides what that identity may do. Both are enforced on the server for every protected operation.",
        ],
        note: "Detailed endpoint and schema documentation pending owner confirmation.",
      },
      {
        title: "Data model",
        body: [
          "Core entities: accounts, roles, auction lots, bids and teams. Relationships and permission edges are expressed in the schema rather than in scattered UI conditionals.",
          "Foreign keys and explicit deletion behaviour keep the record consistent when a lot closes or a participant leaves a team.",
        ],
      },
      {
        title: "Challenges",
        body: [
          "Authorization is the hard part. Every endpoint needs the same answer to 'who is asking, and what are they allowed to do?' — consistently, on the server.",
          "Concurrent bidding forces a decision about state: validate and write atomically, and make the losing case an explicit, understandable response.",
        ],
      },
      {
        title: "Status",
        body: [
          "Status, verified outcomes, repository and demonstration links are pending owner confirmation. They will be published here once documented.",
        ],
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* 05 — Technical universe                                              */
/* ------------------------------------------------------------------ */

export type TechStatus = "Working" | "Building" | "Learning" | "Exploring";

export type Technology = {
  name: string;
  category: string;
  status: TechStatus;
  note: string;
  project?: string;
};

export type TechCategory = {
  name: string;
  description: string;
};

export const techCategories: TechCategory[] = [
  { name: "Programming", description: "The languages I reach for first." },
  { name: "Backend", description: "Services, contracts and server-side logic." },
  { name: "Data", description: "Schemas and the systems that hold them." },
  { name: "Cloud & DevOps", description: "Getting software off a local machine." },
  { name: "System design", description: "Structure before syntax." },
  { name: "Embedded", description: "Where software meets the physical layer." },
];

export const technologies: Technology[] = [
  {
    name: "Python",
    category: "Programming",
    status: "Working",
    note: "My primary language for services and scripting: readable, expressive, and honest about its trade-offs.",
  },
  {
    name: "Java",
    category: "Programming",
    status: "Building",
    note: "Object-oriented fundamentals and structure. Useful for understanding the conventions larger codebases inherit.",
  },
  {
    name: "SQL",
    category: "Programming",
    status: "Working",
    note: "Queries, joins and schema work. The part of the stack I enjoy most — it is where the data model becomes concrete.",
  },
  {
    name: "FastAPI",
    category: "Backend",
    status: "Building",
    note: "My default framework for REST services: typed request and response models, dependency-based validation, generated API documentation.",
    project: "Tech Auction",
  },
  {
    name: "REST APIs",
    category: "Backend",
    status: "Building",
    note: "Resource-oriented endpoints with explicit schemas, consistent errors and versioned contracts.",
    project: "Tech Auction",
  },
  {
    name: "Pydantic",
    category: "Backend",
    status: "Building",
    note: "Schema validation at the boundary. Input that does not fit the contract fails early and clearly.",
  },
  {
    name: "Authentication",
    category: "Backend",
    status: "Learning",
    note: "Sessions, password hashing and the difference between proving identity and granting permission.",
    project: "Tech Auction",
  },
  {
    name: "PostgreSQL",
    category: "Data",
    status: "Building",
    note: "Relational modelling with primary keys, foreign keys, indexes and constraints that make invalid states hard to store.",
    project: "Tech Auction",
  },
  {
    name: "Supabase",
    category: "Data",
    status: "Building",
    note: "Managed PostgreSQL and supporting platform services, with the application backend kept in charge of business logic.",
    project: "Tech Auction",
  },
  {
    name: "Docker",
    category: "Cloud & DevOps",
    status: "Learning",
    note: "Reproducible environments: the same application, the same dependencies, anywhere it runs.",
  },
  {
    name: "AWS",
    category: "Cloud & DevOps",
    status: "Learning",
    note: "Fundamentals of compute, storage and networking — learning what deployment actually costs and constrains.",
  },
  {
    name: "API design",
    category: "System design",
    status: "Building",
    note: "Thinking in contracts: resources, status codes, pagination, idempotency and errors a client can act on.",
  },
  {
    name: "Data modelling",
    category: "System design",
    status: "Building",
    note: "Entities, relationships and deletion behaviour decided before the first endpoint is written.",
  },
  {
    name: "Distributed systems",
    category: "System design",
    status: "Exploring",
    note: "The longer-term direction: consistency, partitioning and failure as a normal operating condition.",
  },
  {
    name: "Embedded systems",
    category: "Embedded",
    status: "Building",
    note: "Firmware-level constraints — timing, memory, noisy signals — and the discipline they impose on the layers above.",
    project: "Morphix",
  },
  {
    name: "Sensor integration",
    category: "Embedded",
    status: "Building",
    note: "Acquiring physical input, conditioning it, and deciding what counts as a valid reading.",
    project: "Morphix",
  },
  {
    name: "Hardware / software interface",
    category: "Embedded",
    status: "Building",
    note: "The translation layer between continuous electrical behaviour and discrete software state.",
    project: "Morphix",
  },
];

/* ------------------------------------------------------------------ */
/* 06 — Beyond engineering                                              */
/* ------------------------------------------------------------------ */

export type Exploration = {
  label: string;
  note: string;
};

export const explorations: Exploration[] = [
  {
    label: "Cloud architecture",
    note: "How deployment, networking and infrastructure change the software decisions made before them.",
  },
  {
    label: "Distributed systems",
    note: "Consistency, partitioning and failure — the questions that stay interesting at scale.",
  },
  {
    label: "Embedded software",
    note: "The other half of the stack: constrained environments where correctness is physical.",
  },
];

/* ------------------------------------------------------------------ */
/* 07 — Contact                                                        */
/* ------------------------------------------------------------------ */

export type Contact = {
  email: string | null;
  github: string | null;
  linkedin: string | null;
  resume: string | null;
};

export const contact: Contact = {
  email: null,
  github: null,
  linkedin: null,
  resume: null,
};
