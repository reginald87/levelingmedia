import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://levelingmedia.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = ["", "/studio", "/productions", "/news", "/videos", "/approach", "/leadership", "/partnerships", "/contact", "/privacy", "/terms"].map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: "weekly" as const,
    priority: route === "" ? 1 : 0.7,
  }));

  try {
    const [projects, articles, founders] = await Promise.all([
      prisma.project.findMany({ where: { published: true }, select: { slug: true } }),
      prisma.article.findMany({ where: { published: true }, select: { slug: true, updatedAt: true } }),
      prisma.founder.findMany({ select: { slug: true, id: true } }),
    ]);

    return [
      ...staticRoutes,
      ...projects.map((p) => ({ url: `${siteUrl}/productions/${p.slug}`, changeFrequency: "weekly" as const, priority: 0.8 })),
      ...articles.map((a) => ({ url: `${siteUrl}/news/${a.slug}`, lastModified: a.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
      ...founders.map((f) => ({ url: `${siteUrl}/leadership/${f.slug || f.id}`, changeFrequency: "monthly" as const, priority: 0.5 })),
    ];
  } catch {
    return staticRoutes;
  }
}
