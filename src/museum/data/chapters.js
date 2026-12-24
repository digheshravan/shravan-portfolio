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

// Each skill names the places it was used: project ids, 'experience' or
// 'recognition'. Leave the second value out when nothing on the site shows it.
export const SKILLS = [
  [
    'Software',
    [
      ['Java', ['car-rental']],
      ['Python', ['docmind', 'ipo-risk-decoder']],
      ['React', ['docmind']],
      ['Angular', ['car-rental']],
      ['Flutter', ['medislot', 'experience']],
      ['Dart', ['medislot']],
      ['Spring Boot', ['car-rental']],
    ],
  ],
  [
    'Intelligence',
    [
      ['Machine learning'],
      ['Generative AI', ['docmind']],
      ['Retrieval', ['docmind', 'experience']],
      ['Document analysis', ['docmind', 'ipo-risk-decoder']],
    ],
  ],
  [
    'Data',
    [
      ['SQL', ['medislot', 'car-rental']],
      ['Visualisation'],
      ['Financial analysis'],
      ['Bloomberg Market Concepts', ['recognition']],
    ],
  ],
  [
    'Engineering',
    [
      ['Git and GitHub', ['docmind', 'medislot', 'car-rental']],
      ['REST APIs', ['docmind', 'car-rental']],
    ],
  ],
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

// Add `link` to an entry to show its certificate.
export const RECOGNITION = [
  {
    when: '2026',
    title: 'Bloomberg certificates',
    detail: 'Market Concepts, Finance Fundamentals and Spreadsheet Analysis',
  },
  {
    when: '2025',
    title: 'Smart India Hackathon',
    detail: 'Selected in the first round at college level',
  },
  {
    when: '2022',
    title: 'UI/UX design',
    detail:
      'Six weeks of Figma, design systems and responsive design, ending in a capstone project',
  },
]

export const EDUCATION = [
  {
    when: '2024–2028',
    title: 'MBA Tech, Computer Engineering',
    detail: 'Mukesh Patel School of Technology Management & Engineering, NMIMS Mumbai',
  },
  {
    when: '2021–2024',
    title: 'Diploma, Computer Engineering',
    detail: 'Pravin Patil College of Diploma Engineering & Technology',
  },
  { when: '2020–2021', title: 'SSC', detail: 'Sardar Vallabhbhai Patel Vidyalaya' },
]
