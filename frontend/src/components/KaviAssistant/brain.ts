/**
 * The assistant's "brain": turns a question into a reply using only the Knowledge object.
 * No external AI service, no API keys. It answers about Kavindu's profile, projects,
 * skills, experience, education, certifications, contact details and CV.
 */
import type { KJob, KProject, Knowledge } from './knowledge';

export interface Action { label: string; href: string; kind?: 'primary' | 'ghost'; download?: boolean }
export interface Reply {
  text: string;            // supports **bold** and lines starting with "• "
  chips?: string[];        // follow-up suggestions
  actions?: Action[];      // buttons (CV, GitHub, contact...)
  cards?: KProject[];      // project cards
}
export interface Ctx { lastProject?: string }

const norm = (t: string) =>
  t.toLowerCase().replace(/[‘’']/g, '').replace(/[^a-z0-9+#.\s/]/g, ' ').replace(/\s+/g, ' ').trim();
const compact = (t: string) => t.toLowerCase().replace(/[^a-z0-9+#]/g, '');

const GENERIC = new Set(['system', 'website', 'webapp', 'management', 'platform', 'modern', 'application', 'project', 'frontend', 'demo', 'discover', 'your', 'favorite', 'films']);
const EXTRA_ALIASES: Record<string, string[]> = {
  cmras: ['malnutrition', 'child malnutrition', 'final year project', 'research project'],
  furni: ['furniture'],
  'kavicode portfolio': ['kavicode', 'this website', 'this site', 'portfolio site', 'portfolio website'],
  'sales installment management system': ['installment', 'installments', 'sales installment'],
  'findwork webapp': ['findwork', 'find work', 'job platform'],
  'movie explorer': ['movie', 'movies', 'tmdb'],
  'vehicle parts inventory system': ['vehicle', 'inventory', 'vehicle parts'],
  'travel agency website': ['travel', 'travel agency'],
  sitrep: ['weekly report', 'report generator', 'team dashboard'],
  'techwave': ['techwave', 'tech wave', 'laptop', 'laptop store']
};

function head(name: string) { return name.split(/\s[-–—:]\s/)[0].trim(); }
function aliasesFor(p: KProject): string[] {
  const h = norm(head(p.name));
  const out = new Set<string>([h, compact(h)]);
  h.split(' ').forEach((w) => { if (w.length >= 4 && !GENERIC.has(w)) out.add(w); });
  (EXTRA_ALIASES[h] || []).forEach((a) => out.add(a));
  return [...out].filter(Boolean);
}
function has(q: string, phrase: string) {
  const p = norm(phrase);
  if (!p) return false;
  return new RegExp(`(^|\\s)${p.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')}(\\s|$)`).test(q);
}
function findProject(q: string, k: Knowledge): KProject | undefined {
  let best: KProject | undefined, bestLen = 0;
  for (const p of k.projects) {
    for (const a of aliasesFor(p)) if (has(q, a) && a.length > bestLen) { best = p; bestLen = a.length; }
  }
  return best;
}
function techSet(k: Knowledge): string[] {
  const set = new Map<string, string>();
  k.skills.forEach((x) => set.set(compact(x.name), x.name));
  k.projects.forEach((p) => p.tech.forEach((t) => { if (!set.has(compact(t))) set.set(compact(t), t); }));
  ['TypeScript', 'Next.js', 'Express', 'Flask', 'PHP', 'MongoDB', 'Linux', 'AWS', 'Azure', 'Kubernetes', 'Java', 'C#', '.NET', 'Angular', 'Vue', 'Firebase'].forEach((t) => {
    if (!set.has(compact(t))) set.set(compact(t), t);
  });
  return [...set.values()];
}
function findTech(q: string, k: Knowledge): string | undefined {
  const words = q.split(' ');
  const toks = new Set<string>(words.map(compact));
  for (let i = 0; i < words.length - 1; i++) toks.add(compact(words[i] + words[i + 1]));
  toks.add(compact(q.replace(/node js/g, 'nodejs')));
  let best: string | undefined;
  for (const t of techSet(k)) {
    const c = compact(t);
    if (c.length >= 3 && toks.has(c)) { if (!best || c.length > compact(best).length) best = t; }
  }
  if (!best && /\bci\s?\/?\s?cd\b/.test(q)) best = 'CI/CD';
  return best;
}

const MONTHS: Record<string, string> = { january: 'Jan', february: 'Feb', march: 'Mar', april: 'Apr', may: 'May', june: 'Jun', july: 'Jul', august: 'Aug', september: 'Sep', october: 'Oct', november: 'Nov', december: 'Dec' };
function short(d: string) { return d.replace(/[A-Za-z]+/g, (m) => MONTHS[m.toLowerCase()] || m); }
function span(j: { start: string; end: string; current?: boolean }) {
  return `${short(j.start)} – ${j.current ? 'Present' : short(j.end) || 'Present'}`;
}
const kind = (p: KProject) => (/group|team/i.test(p.category) ? 'Team project' : 'Solo project');
const links = (p: KProject): Action[] => {
  const a: Action[] = [];
  if (p.live && p.live !== '#') a.push({ label: 'Live demo', href: p.live, kind: 'primary' });
  if (p.github && p.github !== '#') a.push({ label: 'GitHub', href: p.github, kind: 'ghost' });
  return a;
};
const first = (t: string, n = 220) => (t.length > n ? t.slice(0, t.lastIndexOf(' ', n)) + '…' : t);

/* ---------------------------------------------------------------- intents */

type Intent =
  | 'greet' | 'thanks' | 'bye' | 'who' | 'projects' | 'skills' | 'experience' | 'education' | 'cv'
  | 'contact' | 'hire' | 'location' | 'certs' | 'private' | 'help' | 'devops' | 'currentjob' | 'fun';

const RULES: { intent: Intent; re: RegExp; w: number }[] = [
  { intent: 'greet', re: /^(hi|hii+|hello|hey|heyy|yo|hola|ayubowan|good (morning|afternoon|evening)|sup|howdy)\b/, w: 9 },
  { intent: 'thanks', re: /\b(thanks|thank you|thx|cheers|appreciate)\b/, w: 9 },
  { intent: 'bye', re: /\b(bye|goodbye|see you|cya|good night)\b/, w: 9 },
  { intent: 'cv', re: /\b(cv|resume|résumé|curriculum vitae|curriculum)\b/, w: 9 },
  { intent: 'private', re: /\b(salary|pay|income|age|how old|birthday|birth|address|home address|where does he live|girlfriend|wife|married|single|religion|politic|passport|nic|id number|bank|net worth|family)\b/, w: 8 },
  { intent: 'currentjob', re: /\b(current(ly)?|now|today|right now|present)\b.*\b(job|work|role|company|employ|doing)\b|\bwhere (does|is) (he|kavindu|kavi) work(ing)?\b|\bcurrent (job|role|company|position)\b/, w: 7 },
  { intent: 'projects', re: /\b(project|projects|portfolio|built|build|made|apps?|applications?|showcase|case stud|github repo|repos?|repositories)\b/, w: 5 },
  { intent: 'skills', re: /\b(skill|skills|tech|technology|technologies|stack|tools?|languages?|frameworks?|proficien\w*|expert\w*|good at|know|knows|familiar|strengths?|capabilit\w*)\b/, w: 5 },
  { intent: 'experience', re: /\b(experience|experiences|worked|working|job|jobs|intern|internship|trainee|toyota|cargills|galileo|career|employment|employer|work history|company|companies|autostream)\b/, w: 5 },
  { intent: 'education', re: /\b(education|degree|university|uni|study|studied|studying|graduate|graduated|graduation|nsbm|plymouth|bsc|gpa|grade|honou?rs|school|qualification)\b/, w: 5 },
  { intent: 'contact', re: /\b(contact|email|e-mail|mail|phone|number|call|whatsapp|reach|linkedin|github|socials?|message|get in touch|talk to)\b/, w: 6 },
  { intent: 'hire', re: /\b(hire|hiring|available|availability|open to|looking for|opportunit\w*|freelance|full.?time|part.?time|job offer|remote|relocat\w*|recruit\w*|work with|work together|collaborat\w*)\b/, w: 6 },
  { intent: 'location', re: /\b(where|location|based|located|country|city|sri lanka|colombo)\b/, w: 3 },
  { intent: 'certs', re: /\b(certif\w*|course|courses|badge|ieee|lfs162|cisco|membership|training)\b/, w: 6 },
  { intent: 'devops', re: /\b(devops|ci\s?\/?\s?cd|pipelines?|deploy\w*|docker|containers?|cloud|infrastructure|vps|linux|github actions|hosting)\b/, w: 4 },
  { intent: 'who', re: /\b(who|about|yourself|introduce|introduction|tell me about|summary|bio|background|story|kavindu|kavi)\b/, w: 3 },
  { intent: 'fun', re: /\b(joke|hobby|hobbies|free time|favou?rite|fun fact)\b/, w: 6 },
  { intent: 'help', re: /\b(help|what can you|what do you do|options|menu)\b/, w: 5 }
];

export const DEFAULT_CHIPS = ['Show his projects', 'What are his skills?', 'Work experience', 'Tell me about his CV', 'How can I contact him?'];

/* ---------------------------------------------------------------- answers */

export function greeting(k: Knowledge): Reply {
  return {
    text: `Hi! I'm **Kavi**, ${k.name.split(' ')[0]}'s assistant. 👋\nAsk me about his projects, skills, experience, education or CV, and I'll answer from his portfolio.`,
    chips: DEFAULT_CHIPS
  };
}

function projectsReply(k: Knowledge, all = false): Reply {
  const feat = k.projects.filter((p) => p.featured);
  const list = all || !feat.length ? k.projects : feat;
  const lines = list.map((p) => `• **${head(p.name)}**: ${first(p.short, 110)}`);
  return {
    text: `${all ? `Here are all ${k.projects.length} projects` : `Here are ${list.length} of ${k.name.split(' ')[0]}'s featured projects`}:\n${lines.join('\n')}${all ? '' : `\n\nHe has ${k.projects.length} in total. Ask about any of them for details.`}`,
    cards: all ? undefined : list.slice(0, 5),
    chips: all ? ['Which use React?', 'Which use NestJS?', 'Tell me about CMRAS'] : ['Show all projects', 'Which use NestJS?', 'Tell me about CMRAS', 'His skills'],
    actions: [{ label: 'All code on GitHub', href: k.github, kind: 'ghost' }]
  };
}

function projectReply(p: KProject, k: Knowledge): Reply {
  return {
    text: `**${head(p.name)}** (${kind(p)})\n${first(p.long, 520)}\n\n**Built with:** ${p.tech.slice(0, 10).join(', ')}${p.tech.length > 10 ? ' and more' : ''}.`,
    cards: [p],
    actions: links(p),
    chips: ['Show his projects', 'Which other projects use ' + (p.tech[0] || 'React') + '?', 'His skills']
  };
}

function techReply(tech: string, k: Knowledge): Reply {
  const c = compact(tech);
  const using = k.projects.filter((p) => p.tech.some((t) => compact(t) === c || compact(t).startsWith(c)));
  const skill = k.skills.find((x) => compact(x.name) === c);
  const cvHit = k.cv.lines.some((l) => compact(l.items).includes(c));
  const bits: string[] = [];
  if (skill) bits.push(`${k.name.split(' ')[0]} lists **${skill.name}** as ${skill.level ? `an **${skill.level}**` : 'a'} ${skill.category.toLowerCase()} skill${skill.desc ? ` (${skill.desc.charAt(0).toLowerCase() + skill.desc.slice(1)})` : ''}.`);
  else if (cvHit) bits.push(`**${tech}** appears in ${k.name.split(' ')[0]}'s CV skills.`);
  if (using.length) bits.push(`He used it in ${using.length} project${using.length > 1 ? 's' : ''}:\n${using.slice(0, 6).map((p) => `• ${head(p.name)}`).join('\n')}`);
  if (!bits.length) {
    return { text: `I don't see **${tech}** listed in his skills or projects. His core stack is React, TypeScript, NestJS, Node.js, MySQL and Docker. If you need ${tech} specifically, it's worth asking him directly.`, chips: ['What are his skills?', 'How can I contact him?'], actions: [{ label: 'Email Kavindu', href: `mailto:${k.email}`, kind: 'primary' }] };
  }
  return { text: bits.join('\n'), cards: using.slice(0, 3), chips: ['Show his projects', 'What are his skills?'] };
}

function skillsReply(k: Knowledge): Reply {
  const groups = new Map<string, string[]>();
  k.skills.forEach((s) => groups.set(s.category, [...(groups.get(s.category) || []), s.name]));
  const adv = k.skills.filter((s) => /advanced/i.test(s.level)).map((s) => s.name);
  const lines = [...groups.entries()].map(([g, v]) => `• **${g}:** ${v.join(', ')}`);
  return {
    text: `${k.name.split(' ')[0]}'s main skills:\n${lines.join('\n')}${adv.length ? `\n\nAdvanced: ${adv.slice(0, 9).join(', ')}.` : ''}\n\nHis sweet spot is full-stack development plus DevOps (Docker and CI/CD).`,
    chips: ['Does he know TypeScript?', 'Does he use Docker?', 'Show his projects', 'Tell me about his CV']
  };
}

function jobsReply(k: Knowledge, filter?: RegExp): Reply {
  let jobs: KJob[] = k.jobs;
  if (filter) { const f = jobs.filter((j) => filter.test(`${j.company} ${j.role}`)); if (f.length) jobs = f; }
  const lines = jobs.map((j) => `• **${j.role}**, ${j.company} (${span(j)})\n  ${first(j.desc, 200)}`);
  return { text: `${filter ? 'Here you go' : `${k.name.split(' ')[0]}'s work experience`}:\n${lines.join('\n')}`, chips: ['Education', 'His skills', 'Tell me about his CV'] };
}

function eduReply(k: Knowledge): Reply {
  const e = k.education[0];
  if (!e) return { text: 'I don’t have education details yet.', chips: DEFAULT_CHIPS };
  return {
    text: `**${e.degree}**\n${e.institution} (${short(e.start)} – ${short(e.end) || 'Present'})\n\n${first(e.desc, 420)}${k.certifications.length ? `\n\n**Certifications:** ${k.certifications.join(', ')}.` : ''}`,
    chips: ['Work experience', 'Tell me about CMRAS', 'His skills']
  };
}

function cvReply(k: Knowledge): Reply {
  const l = k.cv.lines.map((x) => `• **${x.label}:** ${x.items}`).join('\n');
  const now = k.jobs.find((j) => j.current);
  return {
    text: `**${k.name}**, ${k.headline}\n${k.cv.summary}\n\n${now ? `**Now:** ${now.role}, ${now.company}\n` : ''}**Education:** ${k.education[0]?.degree || 'BSc (Hons) Computer Science'}, ${k.education[0]?.institution.split(' via ')[0] || 'University of Plymouth'}\n\n**Technical skills**\n${l}\n\nThe full CV has everything in detail:`,
    actions: [{ label: 'Open CV (PDF)', href: k.resumeLink, kind: 'primary', download: true }],
    chips: ['Show his projects', 'Work experience', 'How can I contact him?']
  };
}

function contactReply(k: Knowledge): Reply {
  return {
    text: `You can reach ${k.name.split(' ')[0]} here:\n• **Email:** ${k.email}\n• **Phone / WhatsApp:** ${k.phone}\n• **LinkedIn** and **GitHub** below`,
    actions: [
      { label: 'Email', href: `mailto:${k.email}`, kind: 'primary' },
      { label: 'WhatsApp', href: k.whatsapp, kind: 'ghost' },
      { label: 'LinkedIn', href: k.linkedin, kind: 'ghost' },
      { label: 'GitHub', href: k.github, kind: 'ghost' }
    ],
    chips: ['Is he available for work?', 'Tell me about his CV']
  };
}

function aboutReply(k: Knowledge): Reply {
  return {
    text: `${k.about[0]}\n\n${k.about[1] || ''}`.trim(),
    chips: ['Show his projects', 'What are his skills?', 'Tell me about his CV'],
    actions: [{ label: 'Open CV (PDF)', href: k.resumeLink, kind: 'ghost', download: true }]
  };
}

/* ---------------------------------------------------------------- main */

export function answer(raw: string, k: Knowledge, ctx: Ctx = {}): Reply {
  const q = norm(raw);
  if (!q) return greeting(k);

  // privacy first: only professional information is shared
  const scores = new Map<Intent, number>();
  for (const r of RULES) if (r.re.test(q)) scores.set(r.intent, (scores.get(r.intent) || 0) + r.w);

  const proj = findProject(q, k);
  const tech = findTech(q, k);
  const wantsAll = /\b(all|every|list|complete|full)\b/.test(q) && (scores.has('projects') || /projects?/.test(q));

  if ((scores.get('private') || 0) >= 8 && !proj) {
    return {
      text: `I only share professional information from ${k.name.split(' ')[0]}'s portfolio, so I can't help with that one. For anything else, please contact him directly.`,
      actions: [{ label: 'Email', href: `mailto:${k.email}`, kind: 'primary' }, { label: 'LinkedIn', href: k.linkedin, kind: 'ghost' }],
      chips: DEFAULT_CHIPS
    };
  }
  if (scores.has('greet') && q.split(' ').length <= 4 && !proj) return greeting(k);
  if (scores.has('thanks') && q.split(' ').length <= 6) return { text: "You're welcome! Anything else you'd like to know about Kavindu?", chips: DEFAULT_CHIPS };
  if (scores.has('bye') && q.split(' ').length <= 5) return { text: 'Bye for now! If you want to talk to Kavindu, his email is below.', actions: [{ label: 'Email', href: `mailto:${k.email}`, kind: 'primary' }] };

  if (scores.has('cv') && !proj) return cvReply(k);
  if (proj && !(wantsAll && !/\b(tell|about|detail|explain|describe|what is|whats)\b/.test(q))) {
    return projectReply(proj, k);
  }
  // "which projects use X" / "does he know X"
  if (tech) {
    const generic = scores.get('skills') || scores.get('projects') || scores.get('devops');
    if (generic || q.split(' ').length <= 4) return techReply(tech, k);
  }
  if (/\b(that|it|this one|the first one|more)\b/.test(q) && ctx.lastProject && q.split(' ').length <= 6) {
    const p = k.projects.find((x) => x.name === ctx.lastProject);
    if (p) return projectReply(p, k);
  }

  let best = null as Intent | null, bestScore = 0;
  for (const [key, v] of scores) { if (v > bestScore) { best = key; bestScore = v; } }
  if (tech && !best) return techReply(tech, k);

  switch (best) {
    case 'projects': return projectsReply(k, wantsAll);
    case 'skills': return skillsReply(k);
    case 'devops': return tech ? techReply(tech, k) : { ...skillsReply(k), text: `${k.name.split(' ')[0]} works across the whole delivery pipeline: **Docker**, **GitHub Actions CI/CD**, Linux VPS and cPanel hosting. He set up the Docker environment and CI/CD for the FindWORK platform and supported live deployments at Toyota Lanka.\n\nSkills overview: ${k.skills.filter((s) => s.category === 'DevOps' || /docker|github/i.test(s.name)).map((s) => s.name).join(', ')}.` };
    case 'experience': return jobsReply(k, /toyota/.test(q) ? /toyota/i : /cargills/.test(q) ? /cargills/i : /galileo/.test(q) ? /galileo/i : undefined);
    case 'currentjob': { const j = k.jobs.find((x) => x.current); return j ? { text: `Right now ${k.name.split(' ')[0]} is a **${j.role}** at **${j.company}** (since ${short(j.start)}).\n${first(j.desc, 220)}`, chips: ['Work experience', 'His skills'] } : jobsReply(k); }
    case 'education': return eduReply(k);
    case 'certs': return { text: `**Certifications and memberships:**\n${k.certifications.map((c) => `• ${c}`).join('\n')}`, chips: ['Education', 'His skills'] };
    case 'contact': return contactReply(k);
    case 'hire': return { text: `${k.openTo}\n\nThe quickest way to reach him is email or WhatsApp.`, actions: [{ label: 'Email', href: `mailto:${k.email}`, kind: 'primary' }, { label: 'WhatsApp', href: k.whatsapp, kind: 'ghost' }, { label: 'Open CV (PDF)', href: k.resumeLink, kind: 'ghost', download: true }], chips: ['Tell me about his CV', 'Show his projects'] };
    case 'location': return { text: `${k.name.split(' ')[0]} is based in **${k.location}** and is open to relocating for the right role.`, chips: ['Is he available for work?', 'How can I contact him?'] };
    case 'who': return aboutReply(k);
    case 'fun': return { text: `I only know the professional side! ${k.name.split(' ')[0]} enjoys building things that work reliably. Ask about his projects, or contact him for the rest. 🙂`, chips: DEFAULT_CHIPS };
    case 'help': return { text: 'I can answer questions about:\n• His **projects** and the tech behind them\n• **Skills** and tools\n• **Experience** and **education**\n• His **CV**\n• How to **contact** him', chips: DEFAULT_CHIPS };
    case 'greet': return greeting(k);
    default: break;
  }
  return {
    text: `I'm not sure about that one. I can tell you about ${k.name.split(' ')[0]}'s projects, skills, experience, education or CV. Try one of these:`,
    chips: DEFAULT_CHIPS
  };
}

export const projectName = (p: KProject) => head(p.name);
