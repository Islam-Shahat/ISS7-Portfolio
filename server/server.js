const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Load .env locally if available (from server dir or root dir)
try {
  require('dotenv').config({ path: path.join(__dirname, '.env') });
  require('dotenv').config({ path: path.join(__dirname, '../.env') });
} catch (e) {}

const connectDB = require('./config/db');
const User = require('./models/User');
const Project = require('./models/Project');
const Experience = require('./models/Experience');
const Education = require('./models/Education');
const Volunteering = require('./models/Volunteering');
const Certificate = require('./models/Certificate');
const Skill = require('./models/Skill');
const CV = require('./models/CV');
const Testimonial = require('./models/Testimonial');
const SiteContent = require('./models/SiteContent');

// Initialize Express App
const app = express();
app.set('trust proxy', 1);

// 1. HTTP Security Headers with Helmet
app.use(helmet({
  contentSecurityPolicy: false, // Prevents breaking CDNs (Google Fonts, RemixIcons, Swiper, GSAP, etc.)
  crossOriginEmbedderPolicy: false
}));

// 2. Strict Whitelist CORS Policy
const allowedOrigins = [
  'https://eslam-yasser-portfolio.vercel.app',
  'https://eslamyasser.github.io',
  'http://localhost:5000',
  'http://localhost:5500',
  'http://localhost:5501',
  'http://127.0.0.1:5500',
  'http://127.0.0.1:5501',
  'http://localhost:3000',
  'http://localhost:5173'
];

if (process.env.ALLOWED_ORIGINS && process.env.ALLOWED_ORIGINS !== '*') {
  process.env.ALLOWED_ORIGINS.split(',').forEach(o => {
    const trimmed = o.trim();
    if (trimmed && !allowedOrigins.includes(trimmed)) allowedOrigins.push(trimmed);
  });
}

if (process.env.VERCEL_URL) {
  const vercelOrigin = `https://${process.env.VERCEL_URL}`;
  if (!allowedOrigins.includes(vercelOrigin)) allowedOrigins.push(vercelOrigin);
}

app.use(cors({
  origin: function (origin, callback) {
    if (
      !origin ||
      allowedOrigins.includes(origin) ||
      origin.endsWith('.vercel.app') ||
      process.env.ALLOWED_ORIGINS === '*' ||
      process.env.NODE_ENV !== 'production'
    ) {
      callback(null, true);
    } else {
      callback(new Error('CORS policy: Access denied for this origin.'));
    }
  },
  credentials: true
}));

// 3. API Global Rate Limiter (300 requests per 15 mins per IP)
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests from this IP. Please try again after 15 minutes.' }
});
app.use('/api', globalApiLimiter);

// 4. Strict Rate Limiter for Authentication to prevent brute-force attacks
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many login attempts. Please wait 15 minutes.' }
});
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/admin/login', authLimiter);

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Request Logger for Audit and Live Debugging
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} - Status: ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// Serve Static Assets & Uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/assets', express.static(path.join(__dirname, '../client/public/assets')));
app.use('/assets', express.static(path.join(__dirname, '../client/assets')));
app.use(express.static(path.join(__dirname, '../client/public')));
app.use(express.static(path.join(__dirname, '../client')));

// Database Connection & Initial Seeding
let isDbConnected = false;
let hasSeeded = false;

connectDB().then(connected => {
  isDbConnected = connected;
  if (connected && !hasSeeded) {
    hasSeeded = true;
    seedInitialData();
  }
});

// Middleware to ensure Database is connected on Serverless invocations (Vercel)
app.use(async (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    try {
      const ok = await connectDB();
      if (ok && !hasSeeded) {
        hasSeeded = true;
        seedInitialData();
      }
    } catch (e) {}
  }
  next();
});

// Helper function to seed initial admin user & default records from JSON files
async function seedInitialData() {
  try {
    // 1. Seed / Ensure Admin User
    const adminEmail = (process.env.ADMIN_EMAIL || '').toLowerCase().trim();
    const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim();
    const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH || (process.env.ADMIN_PASSWORD ? bcrypt.hashSync(process.env.ADMIN_PASSWORD, 10) : '');

    if (!adminEmail || !adminPasswordHash) {
      console.warn('[Seed] ADMIN_EMAIL or ADMIN_PASSWORD_HASH not configured in environment. Skipping admin seed.');
      return;
    }

    let admin = await User.findOne({
      $or: [{ email: adminEmail }, { username: adminUsername }]
    });

    if (!admin) {
      admin = new User({
        username: adminUsername,
        email: adminEmail,
        password: adminPasswordHash,
        role: 'admin'
      });
      await admin.save();
      console.log(`[Seed] Admin User Created -> Username: "${adminUsername}", Email: "${adminEmail}"`);
    } else {
      let needsSave = false;
      if (!admin.email) {
        admin.email = adminEmail;
        needsSave = true;
      }
      if (adminPasswordHash && admin.password !== adminPasswordHash) {
        admin.password = adminPasswordHash;
        needsSave = true;
      }
      if (needsSave) {
        await admin.save();
        console.log(`[Seed] Admin User Updated -> Email & Hash synchronized.`);
      }
    }

    // 2. Seed Projects
    const projectCount = await Project.countDocuments();
    if (projectCount === 0) {
      const projectsJsonPath = fs.existsSync(path.join(__dirname, 'data/projects.json'))
        ? path.join(__dirname, 'data/projects.json')
        : path.join(__dirname, '../client/public/assets/data/projects.json');
      if (fs.existsSync(projectsJsonPath)) {
        const initialProjects = JSON.parse(fs.readFileSync(projectsJsonPath, 'utf8'));
        for (let i = 0; i < initialProjects.length; i++) {
          const item = initialProjects[i];
          const cover = item.coverImage || item.image || 'assets/img/backend_api.webp';
          const gal = item.gallery || item.images || [cover];
          await Project.create({
            title: item.title,
            category: item.category,
            subtitle: item.subtitle || '',
            description: item.description,
            date: item.date || '2026',
            coverImage: cover,
            image: cover,
            gallery: gal,
            images: gal,
            technologies: item.technologies || [],
            demo: item.demo || '',
            github: item.github || '',
            status: 'published',
            orderIndex: item.orderIndex || (i + 1)
          });
        }
        console.log(`[Seed] Imported ${initialProjects.length} projects.`);
      }
    }

    // 3. Seed Work Data (Experience, Education, Volunteering, Certificates)
    const workJsonPath = fs.existsSync(path.join(__dirname, 'data/work.json'))
      ? path.join(__dirname, 'data/work.json')
      : path.join(__dirname, '../client/public/assets/data/work.json');
    if (fs.existsSync(workJsonPath)) {
      const workData = JSON.parse(fs.readFileSync(workJsonPath, 'utf8'));

      if (await Experience.countDocuments() === 0 && workData.experience) {
        for (let i = 0; i < workData.experience.length; i++) {
          const item = workData.experience[i];
          const dates = item.year ? item.year.split('-') : ['2026', 'Present'];
          await Experience.create({
            title: item.title,
            company: item.subtitle || 'Company',
            startDate: dates[0] ? dates[0].trim() : '2026',
            endDate: dates[1] ? dates[1].trim() : 'Present',
            description: item.description || '',
            orderIndex: i + 1
          });
        }
        console.log('[Seed] Imported Experience records.');
      }

      if (await Education.countDocuments() === 0 && workData.education) {
        for (let i = 0; i < workData.education.length; i++) {
          const item = workData.education[i];
          const dates = item.year ? item.year.split('-') : ['2024', '2028'];
          await Education.create({
            degree: item.degree || item.title || 'Bachelor’s Degree in Computers and Information',
            institution: item.institution || item.subtitle || 'Qena University',
            startDate: item.startDate || (dates[0] ? dates[0].trim() : '2024'),
            endDate: item.endDate || (dates[1] ? dates[1].trim() : '2028'),
            description: item.description || '',
            orderIndex: item.orderIndex || (i + 1)
          });
        }
        console.log('[Seed] Imported Education records.');
      }

      if (await Volunteering.countDocuments() === 0 && workData.volunteering) {
        for (let i = 0; i < workData.volunteering.length; i++) {
          const item = workData.volunteering[i];
          const dates = item.year ? item.year.split('-') : ['2026', 'Present'];
          await Volunteering.create({
            role: item.role || item.title || 'Volunteer',
            organization: item.organization || item.subtitle || 'Community',
            startDate: item.startDate || (dates[0] ? dates[0].trim() : '2026'),
            endDate: item.endDate || (dates[1] ? dates[1].trim() : 'Present'),
            description: item.description || '',
            orderIndex: item.orderIndex || (i + 1)
          });
        }
        console.log('[Seed] Imported Volunteering records.');
      }

      if (await Certificate.countDocuments() === 0 && workData.certificates) {
        for (let i = 0; i < workData.certificates.length; i++) {
          const item = workData.certificates[i];
          await Certificate.create({
            name: item.title || item.name,
            issuer: item.subtitle || item.issuer || 'NTI',
            issueDate: item.year || item.issueDate || '2026',
            credentialId: item.credentialId || '',
            description: item.description || '',
            image: item.image || '',
            pdfFile: item.pdfFile || '',
            originalPdfName: item.originalPdfName || '',
            orderIndex: item.orderIndex || (i + 1)
          });
        }
        console.log('[Seed] Imported Certificate records.');
      }
    }

    // 4. Seed Active CV if empty
    if (await CV.countDocuments() === 0) {
      await CV.create({
        name: 'Islam_El-Shahat_CV.pdf',
        version: 'v2.0',
        pdfFile: '/assets/pdf/EslamCV.pdf',
        originalName: 'Islam_El-Shahat_CV.pdf',
        fileSize: 74803,
        active: true
      });
      console.log('[Seed] Created default Active CV record.');
    }

    // 5. Seed Testimonials if empty
    if (await Testimonial.countDocuments() === 0) {
      const testimonialsJsonPath = path.join(__dirname, '../client/assets/data/testimonials.json');
      const initialTestimonials = fs.existsSync(testimonialsJsonPath)
        ? JSON.parse(fs.readFileSync(testimonialsJsonPath, 'utf8'))
        : [
            {
              content: 'Islam is an exceptionally talented Full-Stack engineer. His command of the MERN stack and his understanding of REST API architecture elevated our platform significantly.',
              name: 'Ahmed Mansour',
              role: 'Senior Engineering Manager · Support Community',
              company: 'Support Community',
              orderIndex: 1
            },
            {
              content: 'Outstanding technical competence and dedication. He showed remarkable problem-solving ability and real leadership during our academic and technical training.',
              name: 'Dr. Tarek El-Sayed',
              role: 'Academic Supervisor · Qena University',
              company: 'Qena University',
              orderIndex: 2
            },
            {
              content: 'Working with Islam on our platform was a breeze. He turned complex business workflows into fast, intuitive interfaces and delivered ahead of the deadline.',
              name: 'Omar Abdelaziz',
              role: 'Product Lead & Founder · Arabic Block Real Estate',
              company: 'Arabic Block Real Estate',
              orderIndex: 3
            }
          ];
      for (let i = 0; i < initialTestimonials.length; i++) {
        const t = initialTestimonials[i];
        await Testimonial.create({
          name: t.name || t.author || 'Client',
          role: t.role || 'Partner',
          content: t.content || t.quote || '',
          company: t.company || '',
          orderIndex: t.orderIndex || (i + 1)
        });
      }
      console.log('[Seed] Imported Testimonials records.');
    }

    // 6. Seed Skills if empty
    if (await Skill.countDocuments() === 0) {
      const defaultSkills = [
        { name: 'React', category: 'frontend', level: 'Advanced', proficiency: 90, icon: 'ri-reactjs-line', orderIndex: 1 },
        { name: 'TypeScript', category: 'frontend', level: 'Advanced', proficiency: 88, icon: 'ri-javascript-line', orderIndex: 2 },
        { name: 'JavaScript', category: 'frontend', level: 'Advanced', proficiency: 92, icon: 'ri-javascript-fill', orderIndex: 3 },
        { name: 'HTML5 & CSS3', category: 'frontend', level: 'Advanced', proficiency: 95, icon: 'ri-html5-line', orderIndex: 4 },
        { name: 'Bootstrap & Tailwind', category: 'frontend', level: 'Intermediate', proficiency: 85, icon: 'ri-layout-line', orderIndex: 5 },
        { name: 'Node.js', category: 'backend', level: 'Advanced', proficiency: 92, icon: 'ri-nodejs-line', orderIndex: 6 },
        { name: 'Express.js', category: 'backend', level: 'Advanced', proficiency: 90, icon: 'ri-server-line', orderIndex: 7 },
        { name: 'MongoDB', category: 'backend', level: 'Advanced', proficiency: 88, icon: 'ri-database-2-line', orderIndex: 8 },
        { name: 'REST APIs & JWT', category: 'backend', level: 'Advanced', proficiency: 90, icon: 'ri-shield-keyhole-line', orderIndex: 9 },
        { name: 'Data Structures & Algorithms', category: 'tools', level: 'Advanced', proficiency: 88, icon: 'ri-git-branch-line', orderIndex: 10 },
        { name: 'C++ & OOP', category: 'tools', level: 'Advanced', proficiency: 85, icon: 'ri-terminal-box-line', orderIndex: 11 },
        { name: 'Python', category: 'tools', level: 'Intermediate', proficiency: 80, icon: 'ri-code-box-line', orderIndex: 12 },
        { name: 'Git & GitHub', category: 'tools', level: 'Advanced', proficiency: 90, icon: 'ri-github-fill', orderIndex: 13 },
        { name: 'Cloudinary CDN', category: 'tools', level: 'Advanced', proficiency: 85, icon: 'ri-cloud-line', orderIndex: 14 }
      ];
      await Skill.insertMany(defaultSkills);
      console.log('[Seed] Imported default Skills records.');
    }

    // 7. Seed SiteContent (About, Stats, Services, StackLayers, BentoSkills) if empty
    if (await SiteContent.countDocuments() === 0) {
      const siteSections = [
        {
          key: 'about',
          data: {
            kickerNum: '01',
            kickerLabel: 'About',
            title: 'Engineering scalable digital solutions.',
            badge: 'Computer Science · Qena University',
            paragraph: "I'm a Full-Stack Web Developer specializing in the MERN stack and a Computer and information student at Qena University. I build end-to-end web applications, from intuitive and responsive user interfaces with React to robust backend systems using Node.js, Express.js, and MongoDB || SQL. Beyond development, I work as a Web Development Instructor at Support Web Program, helping CS students turn theoretical concepts into practical skills through hands-on learning. I'm passionate about building reliable software, solving real-world problems, and continuously growing as a developer.",
            languages: [
              { name: 'Arabic', level: 'Native' },
              { name: 'English', level: 'Conversational' }
            ]
          }
        },
        {
          key: 'stats',
          data: [
            { target: 50, suffix: '+', label: 'Students taught' },
            { target: 10, suffix: '+', label: 'Projects built' },
            { target: 4, suffix: '', label: 'Core MERN technologies' }
          ]
        },
        {
          key: 'services',
          data: [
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
          ]
        },
        {
          key: 'stackLayers',
          data: [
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
          ]
        },
        {
          key: 'bentoSkills',
          data: {
            frontend: {
              title: 'Frontend',
              icon: 'code',
              skills: [
                { name: 'React', core: true },
                { name: 'TypeScript', core: true },
                { name: 'JavaScript', core: false },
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
                { name: 'REST APIs', core: false },
                { name: 'JWT Auth', core: false },
                { name: 'RBAC', core: false }
              ]
            },
            foundations: {
              title: 'CS & Tools',
              icon: 'cap',
              skills: [
                { name: 'Data Structures', core: true },
                { name: 'OOP', core: false },
                { name: 'C++', core: false },
                { name: 'Python', core: false },
                { name: 'SQL', core: false },
                { name: 'Git & GitHub', core: false },
                { name: 'Postman', core: false }
              ]
            }
          }
        }
      ];
      await SiteContent.insertMany(siteSections);
      console.log('[Seed] Imported SiteContent sections.');
    }

  } catch (error) {
    console.error('[Seed Error]:', error.message);
  }
}

// API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/projects', require('./routes/projectRoutes'));
app.use('/api/testimonials', require('./routes/testimonialRoutes'));
app.use('/api/experience', require('./routes/experienceRoutes'));
app.use('/api/experiences', require('./routes/experienceRoutes'));
app.use('/api/education', require('./routes/educationRoutes'));
app.use('/api/volunteering', require('./routes/volunteeringRoutes'));
app.use('/api/certificates', require('./routes/certificateRoutes'));
app.use('/api/cv', require('./routes/cvRoutes'));
app.use('/api/skills', require('./routes/skillRoutes'));
app.use('/api/files', require('./routes/fileRoutes'));
app.use('/api/inquiries', require('./routes/inquiryRoutes'));
app.use('/api/analytics', require('./routes/analyticsRoutes'));
app.use('/api/site-content', require('./routes/siteContentRoutes'));

// Serve React SPA bundle from client/dist if available
const clientDistPath = path.join(__dirname, '../client/dist');
const hasDist = fs.existsSync(clientDistPath);
if (hasDist) {
  app.use(express.static(clientDistPath));
}

// Single-page app fallback for all frontend routes (excluding /api and /uploads)
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api') || req.path.startsWith('/uploads')) {
    return next();
  }
  if (hasDist) {
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  }
  res.sendFile(path.join(__dirname, '../client/index.html'));
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({ success: false, message: err.message || 'Internal Server Error' });
});

// Start Server (Only when run directly and not in Vercel Serverless environment)
if (require.main === module && !process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`
=====================================================
🚀 Full-Stack Portfolio Server Running!
📡 PORT: http://localhost:${PORT}
🔐 Admin Dashboard: http://localhost:${PORT}/admin
=====================================================
    `);
  });
}

module.exports = app;
