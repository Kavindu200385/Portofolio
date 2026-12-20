import type { PortfolioData, ProjectItem, SkillCategory, SkillItem } from "../data/portfolioData";

/** Pure helpers that turn the existing portfolio data into what the sections render. */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** "June 2025" -> a month count that can be compared; 0 when there is no year. */
function monthIndex(date: string): number {
  const year = date.match(/\b(\d{4})\b/);
  if (!year) return 0;
  const month = MONTHS.indexOf(date.trim().slice(0, 3).toLowerCase());
  return Number(year[1]) * 12 + Math.max(month, 0);
}

/** "June 2025" -> "Jun 2025" */
function shortDate(date: string): string {
  return date.replace(/^([A-Za-z]{3})[A-Za-z]*/, "$1");
}

const byOrder = (a: { order?: number }, b: { order?: number }) => (a.order ?? 0) - (b.order ?? 0);

type Dated = { order?: number; startDate: string; endDate: string; present: boolean };

/** The admin's order first, then newest first. */
function sortedByDate<T extends Dated>(items: T[]): T[] {
  return [...items].sort(
    (a, b) =>
      byOrder(a, b) ||
      Number(b.present) - Number(a.present) ||
      monthIndex(b.startDate) - monthIndex(a.startDate) ||
      monthIndex(b.endDate) - monthIndex(a.endDate),
  );
}

export const sortedExperience = (data: PortfolioData) => sortedByDate(data.experiences);
export const sortedEducation = (data: PortfolioData) => sortedByDate(data.education);

export function dateRange(d: Dated): string {
  return [shortDate(d.startDate), d.present ? "Present" : shortDate(d.endDate)].filter(Boolean).join(" — ");
}

export function latestEducation({ education }: PortfolioData) {
  return [...education].sort((a, b) => monthIndex(b.startDate) - monthIndex(a.startDate))[0];
}

export function projectKind(p: ProjectItem): string {
  if (p.type === "Group") return "Team project";
  if (p.type === "Research") return "Research project";
  return "Solo project";
}

/** Admin placeholders such as "#" count as no link. */
export function realLink(link: string | undefined): string {
  const v = (link ?? "").trim();
  return v === "#" ? "" : v;
}

export function sortedProjects(projects: ProjectItem[]): ProjectItem[] {
  return [...projects].sort(byOrder);
}

/** Up to this many projects all go in the stack; beyond it, non-featured ones move to the small grid. */
const MAX_STACK = 6;

export function splitProjects(projects: ProjectItem[]): { stack: ProjectItem[]; more: ProjectItem[] } {
  const all = sortedProjects(projects);
  const featured = all.filter((p) => p.featured);
  if (all.length <= MAX_STACK || featured.length === 0) return { stack: all, more: [] };
  return { stack: featured, more: all.filter((p) => !p.featured) };
}

const CATEGORY_ORDER: SkillCategory[] = ["Frontend", "Backend", "DevOps", "Tools"];
const CATEGORY_TAGLINE: Record<SkillCategory, string> = {
  Frontend: "Interfaces that are fast and responsive.",
  Backend: "Typed, structured APIs and data.",
  DevOps: "Repeatable builds and releases.",
  Tools: "How I build day to day.",
};

export function skillGroups(skills: SkillItem[]) {
  return CATEGORY_ORDER.map((name) => ({
    name,
    tagline: CATEGORY_TAGLINE[name],
    skills: skills.filter((s) => s.category === name),
  })).filter((g) => g.skills.length > 0);
}

export type Stat = { label: string; count?: number; suffix?: string; text?: string };

/** Honours class mentioned in an education description, or "" when there is none. */
export function honoursClass(description: string): string {
  const d = description.toLowerCase();
  if (/first[- ]class/.test(d)) return "1st";
  if (/2:1|second class[^.]*upper/.test(d)) return "2:1";
  if (/2:2|second class[^.]*lower/.test(d)) return "2:2";
  return "";
}

function degreeStat(data: PortfolioData): Stat | null {
  const edu = latestEducation(data);
  if (!edu?.degree) return null;
  return { label: edu.degree, text: honoursClass(edu.description) || edu.degree.split(/\s+/)[0] };
}

export function buildStats(data: PortfolioData, now = new Date()): Stat[] {
  const stats: Stat[] = [];
  if (data.projects.length) stats.push({ label: "Projects built", count: data.projects.length });
  if (data.skills.length) stats.push({ label: "Tools & technologies", count: data.skills.length });

  const starts = data.experiences.map((e) => monthIndex(e.startDate)).filter(Boolean);
  if (starts.length) {
    const months = now.getFullYear() * 12 + now.getMonth() - Math.min(...starts);
    const years = Math.floor(months / 12);
    stats.push({
      label: "Years in industry",
      ...(years >= 1 ? { count: years, suffix: "+" } : { text: "<1" }),
    });
  }

  const degree = degreeStat(data);
  if (degree) stats.push(degree);
  return stats;
}

/** Owner name: the About name, else line 1 of the hero heading without its full stop. */
export function ownerName(data: PortfolioData): string {
  return data.about.name.trim() || data.hero.heading.split("\n")[0].trim().replace(/\.$/, "");
}

export function whatsappLink(value: string): string {
  const v = realLink(value);
  if (!v || /^https?:/i.test(v)) return v;
  const digits = v.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : "";
}

/** Anchors saved for the previous home page, mapped to the new section ids. */
const SECTION_ALIASES: Record<string, string> = {
  works: "work",
  "featured-work": "work",
  timeline: "experience",
  journey: "experience",
  intro: "top",
};

export function sectionId(hash: string): string {
  const id = hash.replace(/^#/, "");
  return SECTION_ALIASES[id] ?? id;
}
