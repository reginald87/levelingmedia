import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { ArticleCard, Collab, PageHero } from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "News — LEVELING MEDIA",
  description: "Official studio announcements, production updates and news from LEVELING MEDIA.",
};

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function NewsPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, articles } = content;
  const [featured, ...rest] = articles;
  const mark = `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() || "LM";
  return (
    <>
      <PageHero section={sections["news.hero"]} fallbackKicker="NEWS" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="news-index section-pad">
        <div className="section-kicker"><span>THE STUDIO JOURNAL</span><span className="gold-dot" /></div>
        <div className="news-heading">
          <div><p className="eyebrow" data-reveal>ALL ANNOUNCEMENTS</p><h2 data-reveal>News from<br /><em>the studio.</em></h2></div>
          <p data-reveal>Production updates, casting announcements, partnerships and stories from behind the scenes, published by LEVELING MEDIA.</p>
        </div>
        {featured ? (
          <Link href={`/news/${featured.slug}`} className="news-feature" data-reveal>
            <div className="news-feature-media" style={featured.coverImageUrl ? { backgroundImage: `url(${featured.coverImageUrl})` } : undefined}>
              {!featured.coverImageUrl ? <span className="article-card-art">{featured.title.charAt(0)}</span> : null}
            </div>
            <div className="news-feature-body">
              <div className="article-card-meta"><span>{featured.category}</span><span>{dateFormat.format(featured.publishedAt)}</span></div>
              <p className="eyebrow">FEATURED ANNOUNCEMENT</p>
              <h3>{featured.title}</h3>
              {featured.excerpt ? <p>{featured.excerpt}</p> : null}
              <span className="article-card-open">Read announcement <span>{"\u2197"}</span></span>
            </div>
          </Link>
        ) : null}
        {rest.length > 0 ? <div className="article-grid">{rest.map((article) => <ArticleCard key={article.id} article={article} />)}</div> : !featured ? (
          <div className="news-empty" data-reveal><span>THE STUDIO JOURNAL</span><p>Official studio announcements will appear here as the slate moves forward.</p></div>
        ) : null}
      </section>
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
