/**
 * Knowledge the assistant answers from.
 *
 * loadKnowledge() reads your existing API (/api/about, /api/projects, /api/skills,
 * /api/experience, /api/education, /api/contact) so the bot always matches what you
 * edit in the admin panel. If the API is unreachable, defaultKnowledge (a copy of the
 * live data at build time) is used so the bot still works.
 */

export interface KProject {
  name: string;
  category: string; // "Individual" | "Group"
  short: string;
  long: string;
  photo: string;
  github: string;
  live: string;
  tech: string[];
  featured: boolean;
}
export interface KSkill { name: string; category: string; level: string; desc: string }
export interface KJob { company: string; role: string; start: string; end: string; current: boolean; desc: string }
export interface KEdu { institution: string; degree: string; start: string; end: string; desc: string }

export interface Knowledge {
  name: string;
  headline: string;
  location: string;
  about: string[];
  badges: string[];
  resumeLink: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  whatsapp: string;
  openTo: string;
  projects: KProject[];
  skills: KSkill[];
  jobs: KJob[];
  education: KEdu[];
  certifications: string[];
  cv: { summary: string; lines: { label: string; items: string }[] };
}

export const defaultKnowledge: Knowledge = {
  name: 'Kavindu Sandaruwan',
  headline: 'Full-Stack & DevOps Engineer',
  location: 'Colombo, Sri Lanka',
  about: [
    "Kavindu Sandaruwan is a Full-Stack Developer and Computer Science graduate (BSc Hons, University of Plymouth, delivered via NSBM Green University, Sri Lanka), with hands-on industry experience as a System Development Trainee at Toyota Lanka.",
    'His focus sits at the intersection of full-stack development and DevOps engineering. He builds and ships real-world applications end to end, from responsive, well-structured frontends to scalable backend architecture, working with containerization, CI/CD pipelines and cloud-native infrastructure so that what he builds is reliable in production, not just in a demo.',
    'He approaches every project the same way: understand the problem thoroughly, design for maintainability, and prioritize systems that hold up under real-world conditions.'
  ],
  badges: ['Research', 'AI', 'Cloud', 'Full Stack', 'DevOps'],
  resumeLink:
    'https://4jjhg0uz8srnotqs.public.blob.vercel-storage.com/portfolio/1787110940001-cme9y2yf0-eTGO9HLxlLyEaB1di0zyrrKHCXoU7D.pdf',
  email: 'kavindu2003sandaruwan@gmail.com',
  phone: '+94 74 225 6408',
  github: 'https://github.com/Kavindu200385',
  linkedin: 'https://www.linkedin.com/in/kavindu-sandaruwan-54354128a/',
  whatsapp: 'https://wa.me/94742256408',
  openTo: 'Open to opportunities in cloud infrastructure, DevOps and full-stack engineering: full-time roles, internships and interesting projects.',
  projects: [
    {
      name: 'Sales Installment Management System', category: 'Individual',
      short: 'A full-stack sales and installment management platform with RBAC, payments, reminders, and reporting.',
      long: 'A NestJS backend API and a React 18 + Vite frontend built to manage installment-based sales end to end: JWT auth with role-based access control (Owner, Super Admin, Admin, Ref), customer management, registration approvals, payment tracking and history, card issue tracking and returns, scheduled reminders, and reporting dashboards with analytics.',
      photo: '/photos/sales-installment-management-system.png',
      github: 'https://github.com/Kavindu200385/Sales-Installment-Management-System.git', live: 'https://ahasnamarketing.site/',
      tech: ['NestJS', 'TypeORM', 'MySQL', 'PostgreSQL', 'JWT', 'Passport', 'class-validator', 'Swagger', 'React 18', 'TypeScript', 'Vite', 'React Router', 'Tailwind CSS', 'Radix UI', 'Recharts', 'React Hook Form', 'Zod'],
      featured: true
    },
    {
      name: 'Sitrep — Weekly Report Generator & Team Dashboard', category: 'Individual',
      short: 'An internal weekly-reporting tool with manager approval workflows, team dashboards, and an AI assistant for querying report data.',
      long: 'An internal weekly-reporting tool with manager approval workflows, team dashboards, and an AI assistant for querying report data.',
      photo: '', github: 'https://github.com/Kavindu200385/Weekly-Report-Generator-Team-Dashboard.git', live: '',
      tech: ['React', 'TypeScript', 'NestJS', 'TypeORM', 'MySQL'], featured: true
    },
    {
      name: 'Movie Explorer – Discover Your Favorite Films', category: 'Individual',
      short: 'A responsive movie discovery app backed by the TMDb API.',
      long: 'A responsive movie discovery app backed by the TMDb API, built with React, TypeScript, Vite and Material-UI, deployed on Vercel.',
      photo: '', github: 'https://github.com/Kavindu200385/MovieExplorerWebApp.git', live: 'https://movie-explorer-beige-delta.vercel.app/',
      tech: ['React', 'TypeScript', 'Vite', 'Material-UI v5', 'React Router v6', 'Axios', 'Context API', 'TMDb API', 'Vercel'], featured: true
    },
    {
      name: 'CMRAS - AI-Powered Child Malnutrition Risk Assessment System', category: 'Individual',
      short: 'AI-powered child malnutrition screening platform (React, Flask, MySQL) with XGBoost and Logistic Regression models. His final year project.',
      long: 'His final-year research project: a child malnutrition risk assessment platform built with React, Flask and MySQL. XGBoost and Logistic Regression models are trained on WHO growth standards (XGBoost reached 99.83% accuracy) and the work was written up as an IEEE-format conference paper.',
      photo: '', github: 'https://github.com/Kavindu200385/child-malnutrition-ai.git', live: '',
      tech: ['React', 'Python', 'Flask', 'MySQL', 'SQLAlchemy', 'JWT', 'Colab'], featured: true
    },
    {
      name: 'TechWave - Modern Laptop E-commerce Platform', category: 'Group',
      short: 'A fully functional, modern laptop e-commerce platform built with React, TypeScript, NestJS, and MySQL.',
      long: 'A full-stack laptop storefront: dark-themed React 18 + TypeScript front end (Vite, Tailwind, Framer Motion, Zustand), cart and wishlist, orders, reviews, payments, a real-time AI support chatbot and an admin dashboard. The NestJS back end exposes a secure REST API with JWT and Passport.js on MySQL via TypeORM.',
      photo: '/photos/techwave.jpeg', github: 'https://github.com/Kavindu200385/TechWave-Modern-Laptop-E-commerce-Platform', live: '',
      tech: ['React', 'TypeScript', 'Vite', 'Tailwind CSS', 'Framer Motion', 'React Router', 'Zustand', 'Axios', 'NestJS', 'TypeORM', 'MySQL', 'JWT', 'Passport.js', 'class-validator'], featured: true
    },
    {
      name: 'FindWORK WebApp', category: 'Group',
      short: 'A full-stack job discovery platform connecting job seekers with employers.',
      long: 'A job discovery platform for job seekers, employers, freelancers and contractors, with real-time filtering and a responsive dashboard. Kavindu owned the DevOps side: a Docker-based environment and CI/CD pipeline.',
      photo: '', github: 'https://github.com/plymouth-projects/findwork-webapp.git', live: 'https://findwork-webapp.vercel.app/',
      tech: ['React', 'Node.js', 'MongoDB', 'Tailwind'], featured: false
    },
    {
      name: 'KaviCode Portfolio', category: 'Individual',
      short: 'A dark, motion-rich developer portfolio showcasing projects, skills, and experience.',
      long: 'His personal portfolio website, built with React, Vite, TypeScript, Framer Motion and Tailwind CSS.',
      photo: '', github: 'https://github.com/Kavindu200385/Portofolio', live: 'https://kavicode.vercel.app',
      tech: ['React', 'Vite', 'TypeScript', 'Framer Motion', 'Tailwind CSS'], featured: false
    },
    {
      name: 'Travel Agency Website', category: 'Group',
      short: 'A travel agency system for browsing destinations, making bookings, and managing inquiries via phpMyAdmin and Gmail.',
      long: 'A complete e-commerce solution for a travel agency: customers browse destinations, book tours and send inquiries that are emailed to the agency; bookings are managed in phpMyAdmin.',
      photo: '/photos/travel-agency-website.png', github: 'https://github.com/Kavindu200385/Travel-Agency-Website', live: '',
      tech: ['HTML', 'CSS', 'JavaScript', 'PHP', 'MySQL'], featured: false
    },
    {
      name: 'Vehicle Parts Inventory System', category: 'Individual',
      short: 'A full-stack web app to manage vehicle parts with CRUD, filtering, and real-time stock updates.',
      long: 'Inventory management for vehicle parts: full CRUD, search and filters by name, type or status, and live stock status. REST API on Node.js, Express and MySQL with a React front end.',
      photo: '/photos/vehicle-parts-inventory.jpeg', github: 'https://github.com/Kavindu200385/Vehicle-Parts-Inventory-System', live: '',
      tech: ['React', 'Axios', 'CSS', 'Node.js', 'Express', 'MySQL'], featured: false
    },
    {
      name: 'Furni - Furniture Ecommerce Website (Frontend Demo)', category: 'Individual',
      short: 'A modern, responsive furniture ecommerce frontend built with React, TypeScript, and Tailwind CSS.',
      long: 'A frontend-only furniture store demo with a cart, mock authentication, a filterable catalog and a demo admin dashboard.',
      photo: '/photos/furni.jpeg', github: 'https://github.com/Kavindu200385/Furni-Furniture-Ecommerce-Website', live: '',
      tech: ['React', 'TypeScript', 'Tailwind CSS', 'Radix UI', 'Vite', 'Lucide React', 'React Query', 'React Router'], featured: false
    }
  ],
  skills: [
    ['GitHub', 'Tools', 'Advanced', 'Version control, collaboration, and code review on GitHub'],
    ['GitHub Actions', 'DevOps', 'Advanced', 'CI/CD pipelines and automated workflows'],
    ['cPanel', 'Tools', 'Intermediate', 'Web hosting, domains, and server management'],
    ['MySQL', 'Backend', 'Advanced', 'Relational databases and SQL-backed applications'],
    ['Tailwind CSS', 'Frontend', 'Advanced', 'Utility-first styling and responsive layouts'],
    ['React', 'Frontend', 'Advanced', 'Component-based UI development'],
    ['NestJS', 'Backend', 'Advanced', 'Structured Node APIs with TypeScript and decorators'],
    ['Node.js', 'Backend', 'Advanced', 'Server-side JavaScript and runtime tooling'],
    ['Figma', 'Tools', 'Intermediate', 'UI/UX design, prototypes, and design handoff'],
    ['Cursor', 'Tools', 'Advanced', 'AI-assisted development in the editor'],
    ['HTML', 'Frontend', 'Advanced', 'Semantic markup and accessible page structure'],
    ['CSS', 'Frontend', 'Advanced', 'Layouts, responsive design, and modern styling'],
    ['JavaScript', 'Frontend', 'Advanced', 'Core language for web apps and Node tooling'],
    ['Docker', 'DevOps', 'Advanced', 'Container images and repeatable deployments'],
    ['Python', 'Backend', 'Intermediate', 'Scripting, APIs, and data-focused tooling']
  ].map(([name, category, level, desc]) => ({ name, category, level, desc })),
  jobs: [
    {
      company: 'Galileo Ventures (Pvt) Ltd', role: 'Junior Full-Stack Web Developer', start: 'October 2026', end: '', current: true,
      desc: 'Building and maintaining web applications across the full stack as part of a product team in Colombo.'
    },
    {
      company: 'Toyota Lanka', role: 'Software Engineering Intern', start: 'June 2025', end: 'July 2026', current: false,
      desc: 'Full-stack development traineeship contributing to the AutoStream digital platform and supporting deployment and maintenance across systems including Pulse Check, CRM, and Dealer Management. Worked in an Agile/Scrum environment using Git, with a focus on debugging, performance improvements, and technical documentation.'
    },
    {
      company: 'Toyota Lanka — VCMS (AutoStream)', role: 'Sales Intern', start: 'June 2025', end: 'October 2025', current: false,
      desc: 'Connected car dealerships and individual sellers with the AutoStream platform, managed vehicle details and listings, and built client relationships.'
    },
    {
      company: 'Cargills Food City - Hanwella', role: 'Part-Time Worker', start: 'August 2024', end: 'December 2024', current: false,
      desc: 'Assisted customers, maintained store organization and supported inventory in a fast-paced retail environment.'
    }
  ],
  education: [
    {
      institution: 'University of Plymouth via NSBM Green University, Sri Lanka', degree: 'BSc (Hons) Computer Science',
      start: 'October 2023', end: 'December 2026',
      desc: 'Awarded a Bachelor of Science (Honours) in Computer Science with Second Class Honours (Upper Division). Strong foundations in software engineering, OOP, web development, databases and computer science principles, with exposure to cloud computing, DevOps and AI through academic projects and research.'
    }
  ],
  certifications: ['Multicloud Network Associate', 'Networking Basics', 'LFS162 (DevOps and Site Reliability Engineering)', 'IEEE membership'],
  cv: {
    summary:
      'A dependable, detail-oriented full-stack software engineer (React, TypeScript, NestJS) who enjoys solving real problems with clean, practical code, takes ownership of features end to end, and stays calm when something breaks in production.',
    lines: [
      { label: 'Languages', items: 'JavaScript, TypeScript, Python, SQL, HTML, CSS' },
      { label: 'Frontend', items: 'React.js, Next.js, Tailwind CSS, Bootstrap' },
      { label: 'Backend', items: 'NestJS, Node.js, Express.js, REST APIs' },
      { label: 'DevOps', items: 'Docker, GitHub Actions, CI/CD, Linux VPS' },
      { label: 'Databases', items: 'MySQL, MongoDB' },
      { label: 'Tools', items: 'Git, GitHub, Figma, VS Code, Agile/Scrum' },
      { label: 'AI tools', items: 'ChatGPT, Claude, Cursor, GitHub Copilot, prompt engineering' }
    ]
  }
};

/* ---------------------------------------------------------------- loader */

type Json = Record<string, unknown>;
const s = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const arr = (v: unknown): Json[] => (Array.isArray(v) ? (v as Json[]) : []);
const strs = (v: unknown): string[] => (Array.isArray(v) ? v.map((x) => s(x)).filter(Boolean) : []);

async function getJson(url: string, ms = 6000): Promise<unknown> {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(url, { signal: ctl.signal });
    if (!r.ok) return null;
    const txt = await r.text();
    return txt ? JSON.parse(txt) : null;
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

const byOrder = (a: Json, b: Json) => Number(a.order ?? 0) - Number(b.order ?? 0);
const range = (m: unknown, y: unknown) => [s(m), s(y)].filter(Boolean).join(' ');

/** Fetch the live data and merge it over the defaults. Never throws. */
export async function loadKnowledge(apiBase = ''): Promise<Knowledge> {
  const base = apiBase.replace(/\/$/, '');
  const d = defaultKnowledge;
  const [about, contact, projects, skills, experience, education] = await Promise.all(
    ['about', 'contact', 'projects', 'skills', 'experience', 'education'].map((p) => getJson(`${base}/api/${p}`))
  );
  const k: Knowledge = { ...d };

  if (about && typeof about === 'object') {
    const a = about as Json;
    const paras = [s(a.paragraph1), s(a.paragraph2), s(a.paragraph3)].filter(Boolean);
    if (paras.length) k.about = paras;
    const badges = arr(a.badges).map((b) => s(b.label)).filter(Boolean);
    if (badges.length) k.badges = badges;
    if (s(a.resumeLink)) k.resumeLink = s(a.resumeLink);
    if (s(a.linkedinLink)) k.linkedin = s(a.linkedinLink);
    if (s(a.name)) k.name = s(a.name);
  }
  if (contact && typeof contact === 'object') {
    const c = contact as Json;
    k.email = s(c.email) || k.email;
    k.phone = s(c.phone) || k.phone;
    k.github = s(c.github) || k.github;
    k.linkedin = s(c.linkedin) || k.linkedin;
    k.whatsapp = s(c.whatsapp) || k.whatsapp;
    k.openTo = s(c.sectionDescription) || k.openTo;
  }
  const p = arr(projects).sort(byOrder);
  if (p.length) {
    k.projects = p.map((x) => ({
      name: s(x.name), category: s(x.category) || 'Individual', short: s(x.shortDescription), long: s(x.description) || s(x.shortDescription),
      photo: s(x.mainPhoto), github: s(x.githubLink) === '#' ? '' : s(x.githubLink), live: s(x.liveDemoLink) === '#' ? '' : s(x.liveDemoLink),
      tech: strs(x.techStack), featured: Boolean(x.featured)
    })).filter((x) => x.name);
  }
  const sk = arr(skills).sort(byOrder);
  if (sk.length) k.skills = sk.map((x) => ({ name: s(x.name), category: s(x.category) || 'Tools', level: s(x.proficiency), desc: s(x.description) })).filter((x) => x.name);
  const ex = arr(experience).sort(byOrder);
  if (ex.length) {
    k.jobs = ex.map((x) => ({
      company: s(x.company), role: s(x.role), start: range(x.startMonth, x.startYear), end: range(x.endMonth, x.endYear),
      current: Boolean(x.isCurrent), desc: s(x.description)
    })).filter((x) => x.company);
  }
  const ed = arr(education).sort(byOrder);
  if (ed.length) {
    k.education = ed.map((x) => ({
      institution: s(x.institution), degree: s(x.degree), start: range(x.startMonth, x.startYear), end: range(x.endMonth, x.endYear), desc: s(x.description)
    })).filter((x) => x.institution);
  }
  return k;
}
