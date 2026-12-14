import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { Collab, PageHero } from "@/components/site/SiteSections";
import { videoKindLabel } from "@/lib/studio";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Trailers & Videos \u2014 LEVELING MEDIA",
  description:
    "Official trailers, teasers, production announcements and behind-the-scenes video from LEVELING MEDIA.",
};

export default async function VideosPage() {
  const content = await getContent();
  if (!content) return null;

  const { settings, sections, videos, projects } = content;
  const playable = videos.filter((video) => video.videoUrl || video.embedUrl);
  const projectTitles = new Map(
    projects.map((project) => [project.id, project.title]),
  );

  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  return (
    <>
      <PageHero
        section={sections["videos.hero"]}
        fallbackKicker="TRAILERS & VIDEOS"
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
      />

      <section className="video-library section-pad">
        <div className="section-kicker">
          <span>OFFICIAL VIDEO</span>
          <span className="gold-dot" />
        </div>

        {playable.length > 0 ? (
          <>
            <div className="news-heading">
              <div>
                <p className="eyebrow" data-reveal>
                  FROM THE STUDIO
                </p>
                <h2 data-reveal>
                  The work,
                  <br />
                  <em>in motion.</em>
                </h2>
              </div>
              <p data-reveal>
                Official trailers, teasers and films released by LEVELING
                MEDIA.
              </p>
            </div>
            <div className="video-grid">
              {playable.map((video) => {
                const project = video.projectId
                  ? projectTitles.get(video.projectId)
                  : "";
                return (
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
                      {project ? (
                        <span className="video-project">{project}</span>
                      ) : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="coming-panel video-coming" data-reveal>
            <div className="coming-watermark" aria-hidden="true">
              SOON
            </div>
            <div className="coming-top">
              <span>LEVELING MEDIA / OFFICIAL VIDEO</span>
              <span>IN PREPARATION</span>
            </div>
            <div className="coming-center">
              <span className="coming-symbol">{"\u25c8"}</span>
              <h3>
                Official video
                <br />
                <em>is on its way.</em>
              </h3>
              <p>
                TRAILERS \u00b7 TEASERS \u00b7 BEHIND THE SCENES
              </p>
              <p className="video-coming-copy">
                The studio will publish official trailers, production
                announcements and behind-the-scenes films here as they are
                released. No unofficial footage will be shown.
              </p>
              <Link className="button button-gold" href="/news">
                Read studio news <span>{"\u2197"}</span>
              </Link>
            </div>
            <div className="coming-bottom">
              <span>PATIENCE IS PART OF THE CRAFT.</span>
              <span>LM / VIDEO</span>
            </div>
          </div>
        )}
      </section>

      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
