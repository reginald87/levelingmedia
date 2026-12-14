import type {
  Article,
  ContactDetail,
  Founder,
  NavLink,
  Principle,
  Project,
  Section,
  SiteSettings,
  Video,
} from "@prisma/client";
import { prisma } from "./prisma";

export type SiteContent = {
  settings: SiteSettings;
  navLinks: NavLink[];
  sections: Record<string, Section>;
  projects: Project[];
  principles: Principle[];
  founders: Founder[];
  contactDetails: ContactDetail[];
  articles: Article[];
  videos: Video[];
};

export async function getSettings(): Promise<SiteSettings | null> {
  try {
    return await prisma.siteSettings.findUnique({ where: { id: "singleton" } });
  } catch {
    return null;
  }
}

export async function getProjectBySlug(slug: string): Promise<Project | null> {
  return prisma.project.findFirst({
    where: { slug, published: true },
  });
}

export async function getFounderBySlug(slug: string): Promise<Founder | null> {
  return prisma.founder.findFirst({
    where: { OR: [{ slug }, { id: slug }] },
  });
}

export async function getArticleBySlug(slug: string) {
  return prisma.article.findFirst({
    where: { slug, published: true },
    include: { project: true },
  });
}

export async function getContent(): Promise<SiteContent | null> {
  const [
    settings,
    navLinks,
    sections,
    projects,
    principles,
    founders,
    contactDetails,
    articles,
    videos,
  ] = await Promise.all([
    prisma.siteSettings.findUnique({ where: { id: "singleton" } }),
    prisma.navLink.findMany({ orderBy: [{ order: "asc" }] }),
    prisma.section.findMany(),
    prisma.project.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }],
    }),
    prisma.principle.findMany({ orderBy: [{ order: "asc" }] }),
    prisma.founder.findMany({ orderBy: [{ order: "asc" }] }),
    prisma.contactDetail.findMany({ orderBy: [{ order: "asc" }] }),
    prisma.article.findMany({
      where: { published: true },
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }],
    }),
    prisma.video.findMany({
      where: { published: true },
      orderBy: [{ order: "asc" }, { releasedAt: "desc" }],
    }),
  ]);

  if (!settings) return null;

  const sectionMap: Record<string, Section> = {};
  for (const section of sections) sectionMap[section.key] = section;

  return {
    settings,
    navLinks,
    sections: sectionMap,
    projects,
    principles,
    founders,
    contactDetails,
    articles,
    videos,
  };
}
