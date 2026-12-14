import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticleBySlug, getContent } from "@/lib/content";
import {
  ArticleCard,
  Collab,
} from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Announcement not found — LEVELING MEDIA" };
  const image = article.coverImageUrl || article.project?.heroImageUrl || undefined;
  return {
    title: `${article.title} — LEVELING MEDIA`,
    description: article.excerpt || undefined,
    openGraph: {
      type: "article",
      title: article.title,
      description: article.excerpt || undefined,
      publishedTime: article.publishedAt.toISOString(),
      images: image ? [{ url: image }] : undefined,
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.excerpt || undefined, images: image ? [image] : undefined },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const [content, article] = await Promise.all([
    getContent(),
    getArticleBySlug(slug),
  ]);

  if (!content || !article) notFound();

  const { settings, sections, articles } = content;
  const related = articles
    .filter((item) => item.id !== article.id)
    .slice(0, 3);
  const paragraphs = article.body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";
  const image = article.coverImageUrl || article.project?.heroImageUrl || "";

  const shareUrl = `https://levelingmedia.com/news/${article.slug}`;
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", headline: article.title, datePublished: article.publishedAt.toISOString(), description: article.excerpt || undefined, image: image || undefined, publisher: { "@type": "Organization", name: "LEVELING MEDIA" } }) }} />
      <article className="article-detail">
        <div
          className="article-detail-bg"
          data-parallax="0.12"
          style={image ? { backgroundImage: `url(${image})` } : undefined}
        />
        <div className="article-detail-grid" />
        <div className="article-detail-glow" />
        <div className="article-detail-inner">
          <div className="article-detail-top">
            <Link className="under-link" href="/news">
              {"\u2190"} All studio news
            </Link>
            <span>
              {article.category} {"\u00b7"}{" "}
              {dateFormat.format(article.publishedAt)}
            </span>
          </div>
          <h1 data-reveal>{article.title}</h1>
          {article.excerpt ? (
            <p className="article-detail-excerpt" data-reveal>
              {article.excerpt}
            </p>
          ) : null}
        </div>
      </article>

      <section className="article-body section-pad">
        <div className="article-body-grid">
          <div className="article-content" data-reveal>
            {paragraphs.length > 0 ? (
              paragraphs.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))
            ) : (
              <p>The full announcement will be published here shortly.</p>
            )}
          </div>

          <aside className="article-aside" data-reveal>
            <span className="eyebrow">PUBLISHED BY THE STUDIO</span>
            <p>{dateFormat.format(article.publishedAt)}</p>
            {article.project ? (
              <div className="article-project">
                <span>Related production</span>
                <strong>{article.project.title}</strong>
                <Link
                  className="under-link"
                  href={`/productions/${article.project.slug}`}
                >
                  View production <span>{"\u2197"}</span>
                </Link>
              </div>
            ) : null}
            <Link className="button button-gold" href="/contact">Contact the studio <span>{"\u2197"}</span></Link>
            <a className="under-link" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`} target="_blank" rel="noreferrer">Share on LinkedIn <span>{"\u2197"}</span></a>
          </aside>
        </div>
      </section>

      {related.length > 0 ? (
        <section className="news-related section-pad">
          <div className="next-projects-head">
            <div className="section-kicker">
              <span>MORE FROM THE STUDIO</span>
              <span className="gold-dot" />
            </div>
            <Link className="under-link" href="/news">
              All studio news <span>{"\u2197"}</span>
            </Link>
          </div>
          <div className="article-grid">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} />
            ))}
          </div>
        </section>
      ) : null}

      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
