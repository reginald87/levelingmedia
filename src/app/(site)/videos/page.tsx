import type { Metadata } from "next";
import Link from "next/link";
import { getContent } from "@/lib/content";
import { Collab, PageHero } from "@/components/site/SiteSections";
import { videoKindLabel } from "@/lib/studio";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const name = content?.settings ? `${content.settings.siteName} ${content.settings.siteNameAccent}`.trim() : "LEVELING MEDIA";
  return { title: `Videos - ${name}`, description: content?.sections["videos.hero"]?.body?.replace(/<[^>]+>/g, "").slice(0, 160) || `Videos from ${name}.` };
}

export default async function VideosPage() {
  const content = await getContent();
  if (!content) return null;
  const { settings, sections, videos, projects } = content;
  const playable = videos.filter((video) => video.videoUrl || video.embedUrl);
  const projectTitles = new Map(projects.map((project) => [project.id, project.title]));
  const mark = `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() || "LM";
  const list = sections["videos.list"];
  const comingLines = (list?.note || "TRAILERS · TEASERS · BEHIND THE SCENES").split(/\r?\n/).filter(Boolean);

  return (
    <>
      <PageHero section={sections["videos.hero"]} fallbackKicker="TRAILERS & VIDEOS" logoUrl={settings.logoUrl} logoAlt={settings.logoAlt} />
      <section className="video-library section-pad">
        <div className="section-kicker"><span>{list?.kicker || "OFFICIAL VIDEO"}</span><span className="gold-dot" /></div>
        {playable.length > 0 ? (
          <>
            <div className="news-heading">
              <div>
                {list?.eyebrow ? <p className="eyebrow" data-reveal>{list.eyebrow}</p> : null}
                <h2 data-reveal dangerouslySetInnerHTML={{ __html: list?.heading || "The work,<br /><em>in motion.</em>" }} />
              </div>
              {list?.body ? <p data-reveal>{list.body}</p> : null}
            </div>
            <div className="video-grid">
              {playable.map((video) => {
                const project = video.projectId ? projectTitles.get(video.projectId) : "";
                return (
                  <article className="video-card" key={video.id} data-reveal>
                    <div className="video-frame">
                      {video.embedUrl ? (
                        <iframe src={video.embedUrl} title={video.title} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
                      ) : (
                        <video controls preload="metadata" poster={video.thumbnailUrl || undefined} src={video.videoUrl} />
                      )}
                    </div>
                    <div className="video-card-body">
                      <div className="video-card-meta"><span>{videoKindLabel(video.kind)}</span>{video.duration ? <span>{video.duration}</span> : null}</div>
                      <h3>{video.title}</h3>
                      {video.description ? <p>{video.description}</p> : null}
                      {project ? <span className="video-project">{project}</span> : null}
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        ) : (
          <div className="coming-panel video-coming" data-reveal>
            <div className="coming-watermark" aria-hidden="true">SOON</div>
            <div className="coming-top"><span>{settings.siteName} {settings.siteNameAccent} / OFFICIAL VIDEO</span><span>{list?.extra || "IN PREPARATION"}</span></div>
            <div className="coming-center">
              <span className="coming-symbol">{"\u25c8"}</span>
              <h3 dangerouslySetInnerHTML={{ __html: list?.heading || "Official video<br /><em>is on its way.</em>" }} />
              {comingLines[0] ? <p>{comingLines[0]}</p> : null}
              {list?.body ? <p className="video-coming-copy">{list.body}</p> : null}
              <Link className="button button-gold" href={list?.ctaHref || "/news"}>{list?.ctaLabel || "Read studio news"} <span>{"\u2197"}</span></Link>
            </div>
            <div className="coming-bottom"><span>{comingLines[1] || "PATIENCE IS PART OF THE CRAFT."}</span><span>LM / VIDEO</span></div>
          </div>
        )}
      </section>
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
