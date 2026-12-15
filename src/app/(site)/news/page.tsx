import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { ArticleCard, Collab, PageHero } from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const name = content?.settings ? `${content.settings.siteName} ${content.settings.siteNameAccent}`.trim() : "LEVELING MEDIA";
  return { title: `News - ${name}`, description: content?.sections["news.hero"]?.body?.replace(/<[^>]+>/g, "").slice(0, 160) || `News from ${name}.` };
}

const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default async function NewsPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, articles } = content;
  const [featured, ...rest] = articles;
  const mark = `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() || "LM";
  const list = sections["news.list"];
  return (
    <>
      <PageHero section={sections["news.hero"]} fallbackKicker="NEWS" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="news-index section-pad">
        <div className="section-kicker"><span>{list?.kicker || "THE STUDIO JOURNAL"}</span><span className="gold-dot" /></div>
        <div className="news-heading">
          <div>{list?.eyebrow ? <p className="eyebrow" data-reveal>{list.eyebrow}</p> : null}<h2 data-reveal dangerouslySetInnerHTML={{ __html: list?.heading || "News from<br /><em>the studio.</em>" }} /></div>
          {list?.body ? <p data-reveal>{list.body}</p> : null}
        </div>
        {featured ? (
          <Link href={`/news/${featured.slug}`} className="news-feature" data-reveal>
            <div className="news-feature-media" style={featured.coverImageUrl ? { backgroundImage: `url(${featured.coverImageUrl})` } : undefined}>
              {!featured.coverImageUrl ? <span className="article-card-art">{featured.title.charAt(0)}</span> : null}
            </div>
            <div className="news-feature-body">
              <div className="article-card-meta"><span>{featured.category}</span><span>{dateFormat.format(featured.publishedAt)}</span></div>
              <p className="eyebrow">{list?.note || "FEATURED ANNOUNCEMENT"}</p>
              <h3>{featured.title}</h3>
              {featured.excerpt ? <p>{featured.excerpt}</p> : null}
              <span className="article-card-open">{list?.ctaLabel || "Read announcement"} <span>{"\u2197"}</span></span>
            </div>
          </Link>
        ) : null}
        {rest.length > 0 ? <div className="article-grid">{rest.map((article) => <ArticleCard key={article.id} article={article} />)}</div> : !featured ? (
          <div className="news-empty" data-reveal><span>{list?.kicker || "THE STUDIO JOURNAL"}</span><p>{list?.extra || "Official studio announcements will appear here as the slate moves forward."}</p></div>
        ) : null}
      </section>
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
