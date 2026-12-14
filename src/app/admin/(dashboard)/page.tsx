import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PageHeader } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [
    projectCount,
    publishedCount,
    navCount,
    principleCount,
    founderCount,
    sectionCount,
    contactCount,
    newMessages,
    totalMessages,
    articleCount,
    publishedArticles,
    videoCount,
  ] = await Promise.all([
    prisma.project.count(),
    prisma.project.count({ where: { published: true } }),
    prisma.navLink.count(),
    prisma.principle.count(),
    prisma.founder.count(),
    prisma.section.count(),
    prisma.contactDetail.count(),
    prisma.contactSubmission.count({ where: { status: "NEW" } }),
    prisma.contactSubmission.count(),
    prisma.article.count(),
    prisma.article.count({ where: { published: true } }),
    prisma.video.count(),
  ]);

  const stats = [
    {
      label: "Productions",
      value: projectCount,
      note: `${publishedCount} visible on site`,
      href: "/admin/projects",
    },
    {
      label: "Inbox",
      value: newMessages,
      note: `${totalMessages} messages total`,
      href: "/admin/inbox",
    },
    {
      label: "News",
      value: articleCount,
      note: `${publishedArticles} published`,
      href: "/admin/news",
    },
    {
      label: "Videos",
      value: videoCount,
      note: "Trailers and studio video",
      href: "/admin/videos",
    },
    {
      label: "Page sections",
      value: sectionCount,
      note: "Editable content blocks",
      href: "/admin/sections",
    },
    {
      label: "Navigation",
      value: navCount,
      note: "Header menu links",
      href: "/admin/navigation",
    },
    {
      label: "Principles",
      value: principleCount,
      note: "Our approach list",
      href: "/admin/principles",
    },
    {
      label: "Founders",
      value: founderCount,
      note: "Leadership cards",
      href: "/admin/founders",
    },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Manage every piece of content on the LEVELING MEDIA website. Changes publish immediately."
      />

      <div className="cms-stats">
        {stats.map((stat) => (
          <Link key={stat.href} className="cms-stat" href={stat.href}>
            <span className="cms-stat-value">{stat.value}</span>
            <span className="cms-stat-label">{stat.label}</span>
            <span className="cms-stat-note">{stat.note}</span>
          </Link>
        ))}
      </div>

      <div className="cms-card">
        <h2>Quick actions</h2>
        <p className="cms-card-desc">
          Jump straight into the area you want to update.
        </p>
        <ul className="cms-quick">
          <li>
            <Link href="/admin/sections">
              Edit page copy <span>{"\u2197"}</span>
            </Link>
          </li>
          <li>
            <Link href="/admin/inbox">
              Contact inbox {newMessages > 0 ? `(${newMessages} new)` : ""}{" "}
              <span>{"\u2197"}</span>
            </Link>
          </li>
          <li>
            <Link href="/admin/projects">
              Manage productions <span>{"\u2197"}</span>
            </Link>
          </li>
          <li>
            <Link href="/admin/news">
              Publish news <span>{"\u2197"}</span>
            </Link>
          </li>
          <li>
            <Link href="/admin/videos">
              Manage videos <span>{"\u2197"}</span>
            </Link>
          </li>
          <li>
            <Link href="/admin/settings">
              Site settings &amp; SEO <span>{"\u2197"}</span>
            </Link>
          </li>
          <li>
            <Link href="/admin/contact">
              Contact details ({contactCount}) <span>{"\u2197"}</span>
            </Link>
          </li>
        </ul>
      </div>
    </>
  );
}
