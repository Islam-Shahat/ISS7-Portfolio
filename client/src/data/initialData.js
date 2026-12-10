export const initialServices = [
  {
    num: '01',
    title: 'MERN Stack Web Development',
    desc: 'High-performance web applications built end to end with React, Node.js, Express and MongoDB — clean, maintainable and ready to grow.',
    tags: ['React', 'TypeScript', 'Node.js', 'Express.js', 'MongoDB']
  },
  {
    num: '02',
    title: 'Backend & API Architecture',
    desc: 'Secure server-side logic and RESTful APIs with JWT authentication, role-based access control, middleware design and rate limiting.',
    tags: ['REST APIs', 'JWT', 'RBAC', 'Middleware', 'Rate limiting']
  },
  {
    num: '03',
    title: 'Databases & Core CS Systems',
    desc: 'Well-structured data models in MongoDB and SQL, backed by solid foundations in data structures, algorithms and object-oriented design.',
    tags: ['MongoDB', 'SQL', 'Data Structures', 'OOP', 'C++']
  },
  {
    num: '04',
    title: 'Web Development Instruction',
    desc: 'Practical, example-driven sessions on HTML, CSS, JavaScript and core CS concepts for university students.',
    tags: ['HTML', 'CSS', 'JavaScript', 'Mentoring']
  }
];

export const initialProjects = [
  {
    _id: 'proj-1',
    no: '01',
    type: 'MERN Stack',
    accent: '205 100% 62%',
    title: 'Aqarlo Luxe',
    subtitle: 'Real Estate Management System',
    description: 'A scalable real estate platform on the MERN stack with a clean, maintainable architecture, a freemium model with secure payment integration, a structured MongoDB design and Git-based workflow.',
    tags: ['React', 'Node.js', 'MongoDB', 'Payments'],
    codeUrl: 'https://github.com/Islam-Shahat',
    liveUrl: '',
    coverImage: '/assets/img/aqario.webp',
    mockType: 'web'
  },
  {
    _id: 'proj-2',
    no: '02',
    type: 'MERN Stack',
    accent: '28 100% 60%',
    title: 'Foodio',
    subtitle: 'University Food Delivery Platform',
    description: 'A food-delivery app connecting local restaurants with university students — cart system, favorites management and a modular project structure built for high scalability.',
    tags: ['React', 'Node.js', 'REST APIs', 'TypeScript'],
    codeUrl: 'https://github.com/Islam-Shahat',
    liveUrl: '',
    coverImage: '/assets/img/RWD.webp',
    mockType: 'phone'
  },
  {
    _id: 'proj-3',
    no: '03',
    type: 'Backend & Cloud',
    accent: '150 80% 52%',
    title: 'Scalable RESTful Backend',
    subtitle: 'Node.js & MongoDB core engine',
    description: 'High-performance REST API services with role-based access control, authentication using JWT and BcryptJS, automated rate limiting and Cloudinary media pipelines.',
    tags: ['Node.js', 'Express.js', 'MongoDB', 'JWT', 'Cloudinary'],
    codeUrl: 'https://github.com/Islam-Shahat',
    liveUrl: '',
    coverImage: '/assets/img/backend_api.webp',
    mockType: 'term'
  }
];

export const initialStackLayers = [
  {
    tag: 'UI layer',
    name: 'React',
    accent: '262 90% 72%',
    desc: 'Components, routing and forms in TypeScript, laid out responsively so the app feels the same on a phone and a desktop.',
    tags: ['React', 'TypeScript', 'Bootstrap', 'Responsive UI']
  },
  {
    tag: 'API layer',
    name: 'Express',
    accent: '205 100% 62%',
    desc: 'Routes and middleware that expose clean RESTful endpoints, protected with JWT authentication, role-based access control and rate limiting.',
    tags: ['Express.js', 'REST APIs', 'JWT', 'RBAC', 'Rate limiting', 'Postman']
  },
  {
    tag: 'Runtime',
    name: 'Node.js',
    accent: '150 80% 52%',
    desc: 'Server-side JavaScript that runs the business logic, hashes credentials with BcryptJS and handles media uploads through Cloudinary.',
    tags: ['Node.js', 'BcryptJS', 'Cloudinary']
  },
  {
    tag: 'Data layer',
    name: 'MongoDB',
    accent: '178 90% 58%',
    desc: 'Structured document models and queries, backed by SQL fundamentals and a solid grounding in data structures.',
    tags: ['MongoDB', 'SQL', 'Data Structures']
  }
];

export const initialBentoSkills = {
  frontend: {
    title: 'Frontend',
    icon: 'code',
    skills: [
      { name: 'React', core: true },
      { name: 'TypeScript', core: true },
      { name: 'JavaScript', core: true },
      { name: 'Tailwind CSS', core: true },
      { name: 'Next.js', core: false },
      { name: 'HTML5', core: false },
      { name: 'CSS3', core: false },
      { name: 'Bootstrap', core: false },
      { name: 'Responsive UI', core: false }
    ]
  },
  backend: {
    title: 'Backend',
    icon: 'server',
    skills: [
      { name: 'Node.js', core: true },
      { name: 'Express.js', core: true },
      { name: 'MongoDB', core: true },
      { name: 'Mongoose', core: false },
      { name: 'REST APIs', core: true },
      { name: 'JWT Auth', core: false },
      { name: 'RBAC', core: false },
      { name: 'Socket.io', core: false }
    ]
  },
  foundations: {
    title: 'CS & Tools',
    icon: 'cap',
    skills: [
      { name: 'Data Structures', core: true },
      { name: 'Algorithms', core: true },
      { name: 'OOP', core: false },
      { name: 'C++', core: false },
      { name: 'Python', core: false },
      { name: 'SQL', core: false },
      { name: 'Problem Solving', core: false }
    ]
  },
  workflow: {
    title: 'Workflow',
    icon: 'shield',
    skills: [
      { name: 'Git & GitHub', core: true },
      { name: 'Postman', core: false },
      { name: 'Cloudinary', core: false },
      { name: 'Docker', core: false },
      { name: 'Vercel', core: false },
      { name: 'CI/CD', core: false }
    ]
  }
};

export const initialExperiences = [
  {
    _id: 'exp-1',
    time: 'June 2026 — Present',
    title: 'Web Development Instructor',
    org: 'Support Web Program · Qena, Egypt',
    desc: 'Practical sessions on HTML, CSS and JavaScript for CS students, simplifying programming concepts through hands-on examples.'
  }
];

export const initialEducation = [
  {
    _id: 'edu-1',
    time: 'In progress',
    title: 'B.Sc. in Computer Science',
    org: 'Faculty of Computers & Information · Qena University',
    desc: 'Core coursework in data structures, algorithms, OOP with C++, databases and web engineering.'
  }
];

export const initialVolunteering = [
  {
    _id: 'vol-1',
    time: 'Present',
    title: 'Head of PR Team',
    org: 'Students for Egypt · Faculty of Computers & Information',
    desc: 'Leading the public relations team and student communications for the Faculty of Computers and Information.'
  },
  {
    _id: 'vol-2',
    time: 'Present',
    title: 'Content Data Collector',
    org: 'ClassMate Platform',
    desc: 'Collecting, structuring and organizing educational data and content resources for the platform.'
  }
];

export const initialCertificates = [];

export const initialTestimonials = [
  {
    _id: 'test-1',
    quote: 'Islam is an exceptionally talented Full-Stack engineer. His command of the MERN stack and his understanding of REST API architecture elevated our platform significantly.',
    author: 'Ahmed Mansour',
    role: 'Senior Engineering Manager · Support Community',
    initials: 'AM'
  },
  {
    _id: 'test-2',
    quote: 'Outstanding technical competence and dedication. He showed remarkable problem-solving ability and real leadership during our academic and technical training.',
    author: 'Dr. Tarek El-Sayed',
    role: 'Academic Supervisor · Qena University',
    initials: 'TE'
  },
  {
    _id: 'test-3',
    quote: 'Working with Islam on our platform was a breeze. He turned complex business workflows into fast, intuitive interfaces and delivered ahead of the deadline.',
    author: 'Omar Abdelaziz',
    role: 'Product Lead & Founder · Arabic Block Real Estate',
    initials: 'OA'
  }
];

export const initialStats = [
  { target: 50, suffix: '+', label: 'Students taught' },
  { target: 10, suffix: '+', label: 'Projects built' },
  { target: 4, suffix: '', label: 'Core MERN technologies' }
];
