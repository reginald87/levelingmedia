import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, getFounderBySlug } from "@/lib/content";
import { Collab } from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const founder = await getFounderBySlug(slug);

  if (!founder) {
    return { title: "Founder not found \u2014 LEVELING MEDIA" };
  }

  const description =
    founder.bio.split(/\n\s*\n/)[0]?.trim() ||
    `${founder.name}, ${founder.role || "founder"} of LEVELING MEDIA.`;

  return {
    title: `${founder.name} \u2014 LEVELING MEDIA`,
    description,
  };
}

export default async function FounderDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [content, founder] = await Promise.all([
    getContent(),
    getFounderBySlug(slug),
  ]);

  if (!content || !founder) notFound();

  const { settings, sections, founders } = content;
  const others = founders.filter((item) => item.id !== founder.id);

  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  const paragraphs = founder.bio
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <>
      <article className="founder-detail">
        <div className="founder-detail-bg" data-parallax="0.14" />
        <div className="founder-detail-grid" />
        <div className="founder-detail-glow" />

        <div className="founder-detail-inner">
          <div className="founder-detail-top">
            <Link className="under-link" href="/leadership">
              {"\u2190"} Studio leadership
            </Link>
            <span className="founder-detail-index">
              {founder.indexLabel || "STUDIO LEADERSHIP"}
            </span>
          </div>

          <div className="founder-detail-layout">
            <div className="founder-detail-portrait" data-reveal>
              {founder.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={founder.imageUrl} alt={founder.name} />
              ) : (
                <span className="founder-detail-monogram">
                  {founder.monogram || "LM"}
                </span>
              )}
            </div>

            <div className="founder-detail-copy">
              <p className="eyebrow" data-reveal>
                <span className="eyebrow-line" />{" "}
                {founder.role || "FOUNDER"}
              </p>
              <h1 data-reveal>{founder.name}</h1>

              <div className="founder-detail-bio" data-reveal>
                {paragraphs.length > 0 ? (
                  paragraphs.map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))
                ) : (
                  <p>A full profile for {founder.name} is coming soon.</p>
                )}
              </div>

              <div className="founder-detail-actions" data-reveal>
                <Link className="button button-gold" href="/contact">
                  Work with the studio <span>{"\u2197"}</span>
                </Link>
                <Link className="under-link" href="/leadership">
                  All leadership <span>{"\u2197"}</span>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </article>

      {others.length > 0 ? (
        <section className="founder-more section-pad">
          <div className="section-kicker">
            <span>MORE STUDIO LEADERSHIP</span>
            <span className="gold-dot" />
          </div>
          <div className="founder-more-grid">
            {others.map((item) => (
              <Link
                key={item.id}
                className="founder-more-card"
                href={`/leadership/${item.slug || item.id}`}
                data-reveal
              >
                <span className="founder-more-mono">
                  {item.monogram || "LM"}
                </span>
                <span className="founder-more-copy">
                  <small>{item.role || "FOUNDER"}</small>
                  <strong>{item.name}</strong>
                </span>
                <span className="founder-more-arrow">{"\u2197"}</span>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
