import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { defaultPortfolioContent } from "../../../lib/defaultPortfolioContent";
import {
  mapAboutFromApi,
  mapContactFromApi,
  mapEducationFromApi,
  mapExperienceFromApi,
  mapHeroFromApi,
  mapProjectFromApi,
  mapSkillFromApi,
} from "../lib/portfolioMappers";
import { apiUrl } from "../lib/apiBase";

export type ProjectType = "Group" | "Individual" | "Research";
export type SkillCategory = "Frontend" | "Backend" | "DevOps" | "Tools";
export type Proficiency = "Beginner" | "Intermediate" | "Advanced";

export type ProjectItem = {
  id: string;
  name: string;
  type: ProjectType;
  shortDescription: string;
  longDescription: string;
  thumbnail: string;
  extraImages?: string[];
  githubLink: string;
  liveDemoLink: string;
  techStack: string[];
  featured: boolean;
  order?: number;
};

export type SkillItem = {
  id: string;
  name: string;
  icon: string;
  category: SkillCategory;
  shortDescription: string;
  proficiency: Proficiency;
  color: string;
  size: "normal" | "wide";
};

export type ExperienceItem = {
  id: string;
  companyName: string;
  role: string;
  startDate: string;
  endDate: string;
  present: boolean;
  description: string;
  logo: string;
  side: "left" | "right";
  order?: number;
};

export type EducationItem = {
  id: string;
  institutionName: string;
  degree: string;
  startDate: string;
  endDate: string;
  present: boolean;
  description: string;
  logo: string;
  side: "left" | "right";
  order?: number;
};

export type AboutBadge = { id: string; emoji: string; label: string };
export type AboutData = {
  name: string;
  paragraphs: string[];
  badges: AboutBadge[];
  profilePhoto: string;
  pullQuote: string;
  credentialTitle: string;
  credentialSubtitle: string;
  resumeLink: string;
  linkedinLink: string;
};

export type HeroData = {
  heading: string;
  subHeading: string;
  cta1Label: string;
  cta1Link: string;
  cta2Label: string;
  cta2Link: string;
  heroVideo: string;
  heroPhoto?: string;
};

export type ContactData = {
  email: string;
  whatsapp: string;
  linkedin: string;
  github: string;
  phone: string;
  heading: string;
  description: string;
};

export type PortfolioData = {
  projects: ProjectItem[];
  skills: SkillItem[];
  experiences: ExperienceItem[];
  education: EducationItem[];
  about: AboutData;
  hero: HeroData;
  contact: ContactData;
  changesLog: string[];
};

export const defaultPortfolioData: PortfolioData = {
  ...(defaultPortfolioContent as unknown as Omit<PortfolioData, "changesLog">),
  changesLog: [],
};

async function fetchJsonLoose(path: string): Promise<unknown> {
  try {
    const res = await fetch(apiUrl(path));
    if (!res.ok) return null;
    if (res.status === 204) return null;
    const text = await res.text();
    if (!text) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/** Avoid sharing the module’s default project objects with React state (safe merges / updates). */
function cloneDefaultProjects(): ProjectItem[] {
  return defaultPortfolioData.projects.map((p) => ({
    ...p,
    techStack: [...p.techStack],
    extraImages: p.extraImages ? [...p.extraImages] : undefined,
  }));
}

/**
 * Some proxies or wrappers return `{ data: [...] }` instead of a raw array.
 */
function unwrapProjectsPayload(raw: unknown): unknown[] | null {
  if (raw == null) return null;
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "object") {
    const o = raw as Record<string, unknown>;
    if (Array.isArray(o.projects)) return o.projects;
    if (Array.isArray(o.data)) return o.data;
    if (Array.isArray(o.items)) return o.items;
  }
  return null;
}

function fileProjectsOnlyFromEnv(): boolean {
  const env = import.meta.env as Record<string, string | undefined>;
  const v = (env.VITE_USE_FILE_PROJECTS_ONLY ?? "").trim().toLowerCase();
  return v === "true" || v === "1";
}

function buildHero(rawHero: unknown): HeroData {
  if (rawHero == null) {
    return defaultPortfolioData.hero;
  }
  const doc = rawHero as Record<string, unknown> | null;
  if (!doc) {
    return defaultPortfolioData.hero;
  }
  const m = mapHeroFromApi(doc);
  if (!m) {
    return defaultPortfolioData.hero;
  }
  if (!m.heading.trim() && !m.subHeading.trim()) {
    return defaultPortfolioData.hero;
  }
  return m;
}

/**
 * Merges API payloads with built-in defaults when the database is empty or an endpoint fails.
 */
function buildPortfolioData(
  rawProjects: unknown,
  rawSkills: unknown,
  rawExp: unknown,
  rawEdu: unknown,
  rawAbout: unknown,
  rawHero: unknown,
  rawContact: unknown,
): PortfolioData {

  const projects: ProjectItem[] = (() => {
    if (fileProjectsOnlyFromEnv()) {
      return cloneDefaultProjects();
    }
    const unwrapped = unwrapProjectsPayload(rawProjects);
    if (unwrapped == null || unwrapped.length === 0) {
      return cloneDefaultProjects();
    }
    return unwrapped.map((d, i) => mapProjectFromApi(d as Record<string, unknown>, i));
  })();

  const skills: SkillItem[] = (() => {
    if (rawSkills == null) {
      return defaultPortfolioData.skills;
    }
    const arr = rawSkills;
    if (!Array.isArray(arr) || arr.length === 0) {
      return defaultPortfolioData.skills;
    }
    return arr.map((d) => mapSkillFromApi(d as Record<string, unknown>));
  })();

  const experiences: ExperienceItem[] = (() => {
    if (rawExp == null) {
      return defaultPortfolioData.experiences;
    }
    const arr = rawExp;
    if (!Array.isArray(arr) || arr.length === 0) {
      return defaultPortfolioData.experiences;
    }
    return arr.map((d, i) => mapExperienceFromApi(d as Record<string, unknown>, i));
  })();

  const education: EducationItem[] = (() => {
    if (rawEdu == null) {
      return defaultPortfolioData.education;
    }
    const arr = rawEdu;
    if (!Array.isArray(arr) || arr.length === 0) {
      return defaultPortfolioData.education;
    }
    return arr.map((d, i) => mapEducationFromApi(d as Record<string, unknown>, i));
  })();

  const about: AboutData = (() => {
    if (rawAbout == null) {
      return defaultPortfolioData.about;
    }
    const doc = rawAbout as Record<string, unknown> | null;
    if (!doc) {
      return defaultPortfolioData.about;
    }
    const m = mapAboutFromApi(doc);
    if (!m) {
      return defaultPortfolioData.about;
    }
    if (!m.paragraphs.some((p) => p.trim())) {
      return defaultPortfolioData.about;
    }
    return m;
  })();

  const hero: HeroData = buildHero(rawHero);

  const contact: ContactData = (() => {
    if (rawContact == null) {
      return defaultPortfolioData.contact;
    }
    const doc = rawContact as Record<string, unknown> | null;
    if (!doc) {
      return defaultPortfolioData.contact;
    }
    const m = mapContactFromApi(doc);
    if (!m) {
      return defaultPortfolioData.contact;
    }
    if (!m.email.trim() && !m.heading.trim()) {
      return defaultPortfolioData.contact;
    }
    return m;
  })();

  return {
    projects,
    skills,
    experiences,
    education,
    about,
    hero,
    contact,
    changesLog: [],
  };
}

type PortfolioContextValue = {
  data: PortfolioData;
  loading: boolean;
  /** True once /api/hero has settled (it loads separately from the other sections). */
  heroLoaded: boolean;
  error: string | null;
  refetch: () => Promise<void>;
};

const PortfolioDataContext = createContext<PortfolioContextValue | null>(null);

/** Single source of portfolio API state for the whole app (avoids duplicate fetches and empty sections). */
export function PortfolioDataProvider({ children }: { children: ReactNode }) {
  const fetchGeneration = useRef(0);
  const [data, setData] = useState<PortfolioData>(() => ({
    ...defaultPortfolioData,
    projects: cloneDefaultProjects(),
    changesLog: [],
  }));
  const [loading, setLoading] = useState(true);
  const [heroLoaded, setHeroLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refetch = useCallback(async () => {
    const gen = ++fetchGeneration.current;
    setLoading(true);
    setError(null);

    // Hero (and its video) is the first thing visitors see, so fetch it on its own and
    // paint it as soon as it lands instead of waiting on the slower sections below.
    void fetchJsonLoose("/api/hero").then((rawHero) => {
      if (gen !== fetchGeneration.current) return;
      setData((prev) => ({ ...prev, hero: buildHero(rawHero) }));
      setHeroLoaded(true);
    });

    try {
      const [rawProjects, rawSkills, rawExp, rawEdu, rawAbout, rawContact] = await Promise.all([
        fetchJsonLoose("/api/projects"),
        fetchJsonLoose("/api/skills"),
        fetchJsonLoose("/api/experience"),
        fetchJsonLoose("/api/education"),
        fetchJsonLoose("/api/about"),
        fetchJsonLoose("/api/contact"),
      ]);
      if (gen !== fetchGeneration.current) return;
      setData((prev) => ({
        ...buildPortfolioData(rawProjects, rawSkills, rawExp, rawEdu, rawAbout, null, rawContact),
        hero: prev.hero,
      }));
    } catch (e) {
      if (gen !== fetchGeneration.current) return;
      const msg = e instanceof Error ? e.message : "Failed to load portfolio data";
      setError(msg);
      setData((prev) => ({
        ...defaultPortfolioData,
        projects: cloneDefaultProjects(),
        hero: prev.hero,
        changesLog: [],
      }));
    } finally {
      if (gen === fetchGeneration.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    void refetch();
  }, [refetch]);

  const value = useMemo(
    () => ({ data, loading, heroLoaded, error, refetch }),
    [data, loading, heroLoaded, error, refetch],
  );

  return createElement(PortfolioDataContext.Provider, { value }, children);
}

export function usePortfolioData() {
  const ctx = useContext(PortfolioDataContext);
  if (!ctx) {
    throw new Error("usePortfolioData must be used within PortfolioDataProvider");
  }
  return useMemo(
    () => ({
      loading: ctx.loading,
      heroLoaded: ctx.heroLoaded,
      error: ctx.error,
      data: ctx.data,
      refetch: ctx.refetch,
    }),
    [ctx.data, ctx.loading, ctx.heroLoaded, ctx.error, ctx.refetch],
  );
}
