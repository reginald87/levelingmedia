import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent, getProjectBySlug } from "@/lib/content";
import {
  ArticleCard,
  Collab,
  ProjectCard,
} from "@/components/site/SiteSections";
import { PRODUCTION_STATUSES, videoKindLabel } from "@/lib/studio";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

const PRIVATE_SLATE_SLUGS = new Set(["trance", "dome", "fallax"]);

function isPrivateSlateProject(slug: string) {
  return PRIVATE_SLATE_SLUGS.has(slug);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Production not found - LEVELING MEDIA" };
  const image = project.posterImageUrl || project.heroImageUrl || undefined;
  const privateSlate = isPrivateSlateProject(project.slug);
  const description = privateSlate
    ? project.tagline || project.detail || undefined
    : project.logline || project.detail || project.tagline || undefined;
  return {
    title: `${project.title} - LEVELING MEDIA`,
    description,
    openGraph: { title: project.title, description, images: image ? [{ url: image }] : undefined, type: "website" },
    twitter: { card: "summary_large_image", title: project.title, description, images: image ? [image] : undefined },
  };
}

function parseGallery(value: string, fallbackAlt: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line, index) => {
      const [url, alt] = line.split("|").map((part) => part.trim());
      return { url, alt: alt || `${fallbackAlt} still ${index + 1}` };
    })
    .filter((item) => item.url);
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const [content, project] = await Promise.all([
    getContent(),
    getProjectBySlug(slug),
  ]);

  if (!content || !project) notFound();

  const { settings, sections, projects, articles, videos } = content;
  const related = projects.filter((item) => item.id !== project.id).slice(0, 2);
  const gallery = parseGallery(project.gallery, project.title);
  const projectVideos = videos.filter(
    (video) =>
      video.projectId === project.id && (video.videoUrl || video.embedUrl),
  );
  const projectArticles = articles
    .filter((article) => article.projectId === project.id)
    .slice(0, 2);
  const posterImage = project.posterImageUrl || project.heroImageUrl;

  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  const themeClass = ["trance", "dome", "fallax"].includes(project.theme)
    ? ` project-${project.theme}`
    : "";

  const privateSlate = isPrivateSlateProject(project.slug);
  const display = {
    releaseWindow: privateSlate ? "To Be Announced" : project.releaseWindow,
    director: privateSlate ? "To Be Announced" : project.director,
    writer: privateSlate ? "To Be Announced" : project.writer,
    producers: privateSlate ? "To Be Announced" : project.producers,
    logline: privateSlate ? "" : project.logline,
    synopsis: privateSlate ? "" : project.synopsis,
  };

  const credits = [
    { label: "Status", value: project.status },
    { label: "Release", value: display.releaseWindow },
    { label: "Format", value: project.type },
    { label: "Director", value: display.director },
    { label: "Writer", value: display.writer },
    { label: "Producers", value: display.producers },
    { label: "Cast", value: project.castList },
    { label: "Key crew", value: project.keyCrew },
  ].filter((credit) => credit.value);

  const accent = project.accent
    ? ({ "--project-accent": project.accent } as React.CSSProperties)
    : undefined;
  const statusIndex = Math.max(0, PRODUCTION_STATUSES.indexOf(project.status.toUpperCase() as typeof PRODUCTION_STATUSES[number]));
  const image = project.posterImageUrl || project.heroImageUrl || undefined;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Movie", name: project.title, description: display.logline || display.synopsis || project.detail || undefined, image, genre: project.type || undefined, productionCompany: { "@type": "Organization", name: "LEVELING MEDIA" } }) }} />
      <article
        className={`project-detail${themeClass}`}
        style={accent}
      >
        <div
          className="project-detail-bg"
          data-parallax="0.14"
          style={
            project.heroImageUrl
              ? { backgroundImage: `url(${project.heroImageUrl})` }
              : undefined
          }
        />
        <div className="project-detail-art">{project.artLetter}</div>
        <div className="project-detail-inner">
          <div className="project-detail-top">
            <Link className="under-link" href="/productions">
              {"\u2190"} All productions
            </Link>
            <span className="project-detail-code">{project.code}</span>
          </div>

          {project.type ? <p className="eyebrow">{project.type}</p> : null}
          <h1 className="project-detail-title" data-reveal>
            {project.title}
          </h1>
          {project.tagline ? (
            <p className="project-detail-tagline" data-reveal>
              {project.tagline}
            </p>
          ) : null}

          <div className="project-detail-meta" data-reveal>
            {project.status ? (
              <span>
                <i /> {project.status}
              </span>
            ) : null}
            {project.releaseWindow ? (
              <span>{project.releaseWindow}</span>
            ) : null}
            {project.type ? <span>{project.type}</span> : null}
          </div>
          <div className="status-timeline" data-reveal aria-label="Production status">
            {PRODUCTION_STATUSES.map((item, index) => (
              <div key={item} className={`status-step${index <= statusIndex ? " is-complete" : ""}${item === project.status.toUpperCase() ? " is-current" : ""}`}>
                <span className="status-step-dot" />
                <span className="status-step-label">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </article>

      <section className="project-body section-pad" id="story">
        <div className={`project-body-grid${display.logline || display.synopsis ? "" : " is-credits-only"}`}>
          {display.logline || display.synopsis ? (
            <div className="project-synopsis">
              <div className="section-kicker">
                <span>LOG LINE</span>
                <span className="gold-dot" />
              </div>
              <h2 data-reveal>{project.title}</h2>
              {display.logline ? (
                <p className="project-logline" data-reveal>
                  {display.logline}
                </p>
              ) : null}
              {display.synopsis
                ? display.synopsis
                    .split(/\n{2,}/)
                    .map((paragraph, index) => (
                        <p key={index} data-reveal>
                          {paragraph}
                        </p>
                      ))
                : null}
              {!privateSlate && project.detail ? (
                <p className="project-status-note">{project.detail}</p>
              ) : null}
            </div>
          ) : null}

          <aside className="project-credits" data-reveal>
            <figure className="project-poster">
              {posterImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={posterImage}
                  alt={`${project.title} official artwork`}
                />
              ) : (
                <span className="project-poster-art">
                  {project.artLetter || project.title.charAt(0)}
                </span>
              )}
              <figcaption>
                {posterImage
                  ? "Official artwork"
                  : "Official artwork to be revealed"}
              </figcaption>
            </figure>
            <h3>Production credits</h3>
            <dl>
              {credits.map((credit) => (
                <div key={credit.label}>
                  <dt>{credit.label}</dt>
                  <dd>{credit.value}</dd>
                </div>
              ))}
            </dl>
            {!credits.some((credit) => credit.label === "Director") ? (
              <p className="project-credits-note">
                Confirmed cast and crew will be announced by the studio.
              </p>
            ) : null}
            <div className="project-press">
              <span className="eyebrow">PRESS / PARTNERS</span>
              <p>For distribution, press materials or partnership enquiries related to this title, contact the studio.</p>
              <div className="project-press-links">
                <Link className="under-link" href="/contact">Contact studio <span>{"\u2197"}</span></Link>
                <Link className="under-link" href="/partnerships">Partnerships <span>{"\u2197"}</span></Link>
              </div>
            </div>
          </aside>
        </div>
      </section>

      {gallery.length > 0 ? (
        <section className="project-gallery section-pad">
          <div className="section-kicker">
            <span>VISUAL WORLD</span>
            <span className="gold-dot" />
          </div>
          <div className="project-gallery-grid">
            {gallery.map((item) => (
              <figure key={item.url} data-reveal>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.url} alt={item.alt} />
              </figure>
            ))}
          </div>
        </section>
      ) : null}

      <section className="project-media section-pad">
        <div className="next-projects-head">
          <div className="section-kicker">
            <span>OFFICIAL VIDEO</span>
            <span className="gold-dot" />
          </div>
          <Link className="under-link" href="/videos">
            All videos <span>{"\u2197"}</span>
          </Link>
        </div>
        {projectVideos.length > 0 ? (
          <div className="video-grid">
            {projectVideos.map((video) => (
              <article className="video-card" key={video.id} data-reveal>
                <div className="video-frame">
                  {video.embedUrl ? (
                    <iframe
                      src={video.embedUrl}
                      title={video.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allowFullScreen
                    />
                  ) : (
                    <video
                      controls
                      preload="metadata"
                      poster={video.thumbnailUrl || undefined}
                      src={video.videoUrl}
                    />
                  )}
                </div>
                <div className="video-card-body">
                  <div className="video-card-meta">
                    <span>{videoKindLabel(video.kind)}</span>
                    {video.duration ? <span>{video.duration}</span> : null}
                  </div>
                  <h3>{video.title}</h3>
                  {video.description ? <p>{video.description}</p> : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="project-video-coming" data-reveal>
            <span>{"\u25c8"}</span>
            <div>
              <strong>Official video is on its way.</strong>
              <p>
                Official trailers, film teasers, production announcements and exclusive behind-the-scenes content from LEVELING MEDIA will appear here.
              </p>
            </div>
            <Link className="under-link" href="/news">
              Studio news <span>{"\u2197"}</span>
            </Link>
          </div>
        )}
      </section>

      {projectArticles.length > 0 ? (
        <section className="news-related section-pad">
          <div className="next-projects-head">
            <div className="section-kicker">
              <span>PRODUCTION ANNOUNCEMENTS</span>
              <span className="gold-dot" />
            </div>
            <Link className="under-link" href="/news">
              All studio news <span>{"\u2197"}</span>
            </Link>
          </div>
          <div className="article-grid">
            {projectArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        </section>
      ) : null}

      {related.length > 0 ? (
        <section className="next-projects section-pad">
          <div className="next-projects-head">
            <div className="section-kicker">
              <span>MORE FROM THE SLATE</span>
              <span className="gold-dot" />
            </div>
            <Link className="under-link" href="/productions">
              All productions <span>{"\u2197"}</span>
            </Link>
          </div>
          <div className="project-grid">
            {related.map((item) => (
              <ProjectCard key={item.id} project={item} />
            ))}
          </div>
        </section>
      ) : null}

      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
