/** Public site copy. Verify changes against the published résumé and repositories. */

export const PROFILE = {
  first: 'Shravan',
  last: 'Dige',
  role: 'Software & AI Engineer',
  tagline: 'I build software that reads and reasons over real documents',
  degree: 'MBA Tech — Computer Engineering',
  school: 'NMIMS Mumbai',
  cohort: 'Class of 2028',
  location: 'Mumbai, India',
  timezone: 'Asia/Kolkata',
  email: 'dighe.shravan2005@gmail.com',
  phone: '+91 85918 98527',
  phoneHref: '+918591898527',
  linkedin: 'https://www.linkedin.com/in/shravan-dige-655506234/',
  github: 'https://github.com/digheshravan',
  resume: '/Shravan-Dige-CV.pdf',
  statement:
    "I'm an MBA Tech student at NMIMS Mumbai, pairing Computer Engineering with a management stream in Business, IT & Analytics. I started with a diploma before the degree, so the keyboard came before the theory. The pattern across what I've built since — a RAG assistant shipped professionally at a startup, a document-intelligence platform, and now an LLM pipeline reading IPO filings the way an analyst would — is software that reads and reasons over real documents. That intersection, engineering meeting generative AI meeting the data and finance literacy the management stream teaches, is where I'm taking the work next.",
}

// The hero's three claims, each cited to the work that backs it — the
// site's signature: a claim only gets a citation mark when there is evidence
// on this page to point at. Notes name real projects only.
export const HERO_CLAIMS = [
  { text: 'RAG pipelines', note: 'DocMind', href: '#work' },
  { text: 'LLM tooling', note: 'IPO Prospectus Risk Decoder, in development', href: '#work' },
  { text: 'full-stack products', note: 'MediSlot · Car Rental Management System', href: '#work' },
]

export const STATS = [
  { value: '4', label: 'Products built' },
  { value: '4', label: 'Domains in play' },
  { value: 'SIH', label: "'25 college round" },
  { value: '2028', label: 'MBA Tech, NMIMS' },
]

export const MARQUEE = [
  'Generative AI',
  'RAG',
  'Python',
  'Flutter',
  'Spring Boot',
  'Angular',
  'Google Gemini',
  'Groq · Llama 3.3',
  'REST APIs',
  'Data Analysis',
]

/**
 * The intersection the whole site is organised around: Engineering, AI,
 * Data and Management aren't separate interests, they're four views of the
 * same MBA Tech degree — the engineering stream, the AI/GenAI work built on
 * top of it, the data literacy, and the Business/IT & Analytics management
 * stream that decides which of it is worth building.
 */
export const DOMAINS = [
  {
    id: '01',
    title: 'Engineering',
    body: "Full-stack builds across web, mobile and this site's own WebGL layer — chosen per problem, not per habit.",
    cite: { note: 'MediSlot and the Car Rental Management System, in Projects', href: '#work' },
  },
  {
    id: '02',
    title: 'AI',
    body: 'I build retrieval systems for document analysis and research synthesis.',
    cite: { note: 'DocMind, in Projects', href: '#work' },
  },
  {
    id: '03',
    title: 'Data',
    body: "SQL, analysis and Bloomberg's market-data coursework — the measurement layer behind every product decision.",
    cite: { note: 'Bloomberg certifications, in Recognition', href: '#recognition' },
  },
  {
    id: '04',
    title: 'Management',
    body: "MBA Tech's Business, IT & Analytics stream, sitting in the same semesters as data structures — a feature gets asked what it costs and who it's for.",
    cite: { note: 'MBA Tech, Computer Engineering, in Education', href: '#education' },
  },
]

/** Grouped by what I can be handed rather than by where I read about it —
 *  CV-accurate, four categories: what I build with, what I build on top of
 *  that, what I measure with, and how I work. */
export const SKILLS = [
  {
    id: '01',
    group: 'Software',
    blurb: 'The languages and frameworks every shipped product is built from.',
    items: ['Java', 'Python', 'React', 'Angular', 'Flutter / Dart', 'Spring Boot'],
    shown: { note: 'Used in DocMind, MediSlot and the Car Rental Management System', href: '#work' },
  },
  {
    id: '02',
    group: 'Intelligence',
    blurb: 'Models wired into products, with retrieval and failure modes designed for.',
    items: ['Artificial Intelligence & ML', 'Generative AI & RAG', 'LLM applications', 'Document intelligence'],
    shown: { note: 'Used in DocMind', href: '#work' },
  },
  {
    id: '03',
    group: 'Data',
    blurb: 'The management-stream half of the degree — measurement, not just code.',
    items: ['SQL', 'Data Analysis & Visualization', 'Bloomberg Market Concepts', 'Financial data'],
    shown: { note: 'Certified through Bloomberg, in Recognition', href: '#recognition' },
  },
  {
    id: '04',
    group: 'Engineering practice',
    blurb: 'How the work actually gets built and shipped.',
    items: ['Git & GitHub', 'REST API Development'],
    shown: { note: 'Every repository is public on GitHub', href: 'https://github.com/digheshravan' },
  },
]

export const PROJECTS = [
  {
    // Verified against the public repository README: FastAPI/SQLAlchemy
    // backend, React/Vite frontend, Groq-hosted Llama 3.3, ChromaDB — nothing
    // here is asserted beyond what the repo documents.
    id: '01',
    slug: 'docmind',
    flagship: true,
    title: 'DocMind — AI Document Intelligence',
    kind: 'AI application · document intelligence platform',
    year: '2026',
    device: 'docmind',
    pipeline: ['Document', 'Retrieval', 'Reasoning', 'Analysis'],
    summary:
      'A document-intelligence platform that reads contracts and research the way an analyst would — scoring risk, comparing versions, and citing exactly where an answer came from.',
    highlights: [
      'Legal Intelligence Suite: contract and lease risk analysis with clause-level classification and side-by-side document comparison',
      'Research Synthesizer cross-references up to 15 academic papers at once, surfacing contradictions and research gaps automatically',
      'RAG-powered chat assistants grounded in the uploaded documents for both the legal and research modes, not general model knowledge',
      'FastAPI + SQLAlchemy backend serving a React/Vite frontend, with Groq-hosted Llama 3.3 for sub-2-second inference',
      'ChromaDB vector store with local all-MiniLM-L6-v2 embeddings — semantic search that keeps the document off a third-party index',
    ],
    stack: ['FastAPI', 'React', 'Groq · Llama 3.3', 'ChromaDB', 'RAG', 'Python'],
    repo: 'https://github.com/digheshravan/DocMind',
    metrics: [
      { k: 'Inference', v: '<2s avg', cite: true },
      { k: 'Modules', v: 'Legal · Research' },
      { k: 'Papers', v: 'Up to 15', cite: true },
    ],
    // The figures marked `cite` above are stated in the repository README.
    source: { note: 'Figures as stated in the DocMind README', href: 'https://github.com/digheshravan/DocMind#readme' },
  },
  {
    // No public repository yet — CV-sourced only. Wording stays general and
    // the project is marked "In development" rather than implying it ships.
    id: '02',
    slug: 'ipo-risk-decoder',
    flagship: true,
    title: 'IPO Prospectus Risk Decoder',
    kind: 'LLM research build · financial document intelligence',
    stage: 'In development',
    year: '2026',
    device: 'riskdecoder',
    pipeline: ['DRHP', 'Extraction', 'Risk factors', 'Scoring', 'Benchmarking', 'Insights'],
    summary:
      'An LLM pipeline that reads IPO prospectuses the way a skeptical analyst would — extracting risk factors from dense filings, scoring their severity, and flagging language that looks softened rather than disclosed.',
    highlights: [
      'Parses DRHP (Draft Red Herring Prospectus) filings and extracts the risk factors stated in dense regulatory language',
      'Scores each risk factor and benchmarks it against comparable filings, so severity reads as relative rather than a raw label',
      'Flags disclosures that look obscured or understated rather than plainly stated — the pattern most retail readers miss',
      'Applies the same document-reasoning approach as DocMind to an adversarial reading problem: filings written to satisfy disclosure law with the least possible alarm',
    ],
    stack: ['LLM Analysis', 'Python', 'Risk Scoring', 'Document Parsing'],
    repo: null,
    metrics: [
      { k: 'Input', v: 'DRHP filings' },
      { k: 'Output', v: 'Risk score · benchmark' },
    ],
  },
  {
    id: '03',
    slug: 'medislot',
    title: 'MediSlot — Doctor Appointment Application',
    kind: 'Cross-platform mobile application',
    year: '2025',
    device: 'phone',
    pipeline: ['Patient', 'Doctor', 'Clinic', 'Appointment'],
    summary:
      'A cross-platform care app that makes doctor discovery, scheduling and management feel instant — nearby doctors, live slots, one tap to confirm.',
    highlights: [
      'Location-aware doctor discovery, surfacing nearby practitioners by specialty and distance',
      'Multi-role authentication separating Doctor and Patient journeys',
      'Doctors publish and manage live appointment slots; patients confirm in a single tap',
      'Row-level security policies enforced at the database layer via Supabase',
    ],
    stack: ['Flutter', 'Dart', 'Supabase', 'PostgreSQL'],
    repo: 'https://github.com/digheshravan/doctor-apppointment-application',
    metrics: [
      { k: 'Platforms', v: 'iOS · Android' },
      { k: 'Roles', v: 'Doctor · Patient' },
      { k: 'Sync', v: 'Realtime' },
    ],
  },
  {
    id: '04',
    slug: 'car-rental',
    title: 'Car Rental Management System',
    kind: 'Full-stack web application',
    year: '2025',
    device: 'browser',
    pipeline: ['Frontend', 'API', 'Backend', 'Database'],
    summary:
      'End-to-end rental operations — inventory, bookings and billing — behind role-based access control.',
    highlights: [
      'Spring Boot REST API secured with JWT authentication',
      'Angular single-page frontend with Admin and Customer routes',
      'Normalised MySQL schema for inventory, bookings and billing',
      'Role-based access control across every protected endpoint',
    ],
    stack: ['Angular', 'Spring Boot', 'MySQL', 'JWT'],
    repo: 'https://github.com/digheshravan/Car_Rental_System',
    metrics: [
      { k: 'Architecture', v: 'SPA + REST' },
      { k: 'Auth', v: 'JWT' },
      { k: 'Roles', v: 'Admin · Customer' },
    ],
  },
]

/** Professional experience approved for publication. */
export const EXPERIENCE = [
  {
    id: '01',
    role: 'Flutter Developer',
    org: 'Tyrannix Pvt. Ltd.',
    orgNote: 'A Mumbai startup studio that designs and ships its own digital products.',
    kind: 'Technical Internship',
    period: '18 May — 11 July 2026',
    duration: '8 weeks',
    location: 'Mumbai, India',
    summary: 'During my eight-week internship, I contributed to mobile development and retrieval-augmented generation.',
    highlights: [
      'Built reusable Flutter interface components and connected them to application state with Riverpod.',
      'Worked on retrieving relevant source material to support AI-generated answers.',
    ],
    stack: ['Flutter', 'Dart', 'Riverpod', 'Firebase'],
  },
]

export const EDUCATION = [
  {
    year: '2024 — 2028',
    title: 'MBA Tech, Computer Engineering',
    org: 'Mukesh Patel School of Technology Management & Engineering',
    board: 'NMIMS Mumbai',
    note: 'A five-year integrated degree pairing core computer engineering with a management stream in Business, IT & Analytics.',
    status: 'In progress',
  },
  {
    year: '2021 — 2024',
    title: 'Diploma, Computer Engineering',
    org: 'Pravin Patil College of Diploma Engineering & Technology',
    board: 'MSBTE',
    note: 'Foundations in programming, databases and software engineering practice.',
    status: 'Completed',
  },
  {
    year: '2020 — 2021',
    title: 'SSC, Class X',
    org: 'Sardar Vallabhbhai Patel Vidyalaya',
    board: 'MSBSHSE',
    note: 'Where the first line of code happened.',
    status: 'Completed',
  },
]

export const RECOGNITION = [
  {
    year: '2025',
    title: 'Smart India Hackathon',
    subtitle: 'Selected at College Level — Round 1',
    body: 'Competed among top national student innovators building technology-driven solutions to real-world problems. 27 September 2025.',
    tag: 'Hackathon',
  },
  {
    year: '2026',
    title: 'Bloomberg Certifications',
    subtitle: 'Market Concepts · Finance Fundamentals · Spreadsheet Analysis',
    body: 'Three Bloomberg credentials covering market structure, financial fundamentals and spreadsheet-based analysis — the data/finance layer behind the MBA Tech management stream.',
    tag: 'Certification',
  },
  {
    year: '2022',
    title: 'UI/UX Design Certification',
    subtitle: 'Six-week intensive programme',
    body: 'UI/UX fundamentals, Figma, design systems, responsive web and app design, closing with a hands-on capstone project.',
    tag: 'Certification',
  },
]

// Plain labels, the words a recruiter scans a nav for — not the section
// headlines' own voice ("Craft", "Path"), which read as clever, not clear.
export const NAV = [
  { label: 'Home', href: '#hero' },
  { label: 'About', href: '#about' },
  { label: 'Skills', href: '#skills' },
  { label: 'Projects', href: '#work' },
  { label: 'Experience', href: '#journey' },
  { label: 'Contact', href: '#contact' },
]
