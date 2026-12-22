// Every place the tour stops, in scroll order. Stops 4 to 7 are the projects.
export const STOPS = [
  'Home',
  'About',
  'Skills',
  'Project grounds',
  'DocMind',
  'IPO Risk Decoder',
  'MediSlot',
  'Car rental',
  'Experience',
  'Recognition',
  'Education',
  'Contact',
]

/** Page sections, each with the stop it starts at. */
export const CHAPTERS = [
  { id: 'home', stop: 0 },
  { id: 'about', stop: 1 },
  { id: 'skills', stop: 2 },
  { id: 'map', stop: 3 },
  { id: 'experience', stop: 8 },
  { id: 'recognition', stop: 9 },
  { id: 'education', stop: 10 },
  { id: 'contact', stop: 11 },
]

export const NAV = [
  { label: 'About', stop: 1 },
  { label: 'Skills', stop: 2 },
  { label: 'Projects', stop: 3 },
  { label: 'Experience', stop: 8 },
  { label: 'Contact', stop: 11 },
]

export const LINKS = {
  email: 'dighe.shravan2005@gmail.com',
  github: 'https://github.com/digheshravan/',
  linkedin: 'https://www.linkedin.com/in/shravan-dige-655506234/',
  resume: '/Shravan-Dige-CV.pdf',
}

export const ABOUT = [
  'I’m Shravan, a software developer in Mumbai. I build web and mobile apps and work with AI.',
  'I like building tools that let people check the work. In DocMind, that means putting two contract clauses side by side so the reader can see exactly what changed.',
  'Outside of software, I’m a car enthusiast. I’m especially fond of BMW, Audi and Lamborghini.',
]

export const SKILLS = [
  ['Software', 'Java, Python, React, Angular, Flutter, Dart and Spring Boot'],
  ['Intelligence', 'Machine learning, generative AI, retrieval and document analysis'],
  ['Data', 'SQL, visualisation, financial analysis and Bloomberg Market Concepts'],
  ['Engineering practice', 'Git, GitHub and REST API development'],
]

// Role and general responsibilities only. Never add the internship's project
// name, product details or repository here.
export const EXPERIENCE = {
  period: 'May – July 2026',
  company: 'Tyrannix',
  role: 'Flutter Developer Intern · Mumbai',
  body: [
    'During my eight-week internship, I built Flutter interface components and connected them to application state using Riverpod.',
    'I also worked on retrieving relevant source material to support AI-generated answers.',
  ],
}

export const RECOGNITION = [
  ['2026 · Bloomberg', 'Market Concepts, Finance Fundamentals and Spreadsheet Analysis'],
  ['2025 · Smart India Hackathon', 'Selected in the first round at college level'],
  [
    '2022 · UI/UX design',
    'Six weeks of Figma, design systems and responsive design, ending in a capstone project',
  ],
]

export const EDUCATION = [
  [
    '2024–2028 · MBA Tech',
    'Computer Engineering at Mukesh Patel School of Technology Management & Engineering, NMIMS Mumbai',
  ],
  [
    '2021–2024 · Diploma',
    'Computer Engineering at Pravin Patil College of Diploma Engineering & Technology',
  ],
  ['2020–2021 · SSC', 'Sardar Vallabhbhai Patel Vidyalaya'],
]
