import Link from "next/link";
import type { Article, Project, Section } from "@prisma/client";
import type { SiteContent } from "@/lib/content";
import { resolveBrandLogo } from "@/lib/brand";
import { HeroCarousel } from "./HeroCarousel";

/* -------------------------------------------------------------------------- */
/* Primitives                                                                  */
/* -------------------------------------------------------------------------- */

function SectionKicker({ text }: { text: string }) {
  if (!text) return null;
  return (
    <div className="section-kicker">
      <span>{text}</span>
      <span className="gold-dot" />
    </div>
  );
}

function ActionLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={className}>
      {children}
    </a>
  );
}

function projectAccent(project: Project) {
  if (!project.accent) return undefined;
  return { "--project-accent": project.accent } as React.CSSProperties;
}

const articleDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      href={`/news/${article.slug}`}
      className="article-card"
      data-reveal
    >
      <div className="article-card-media">
        {article.coverImageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={article.coverImageUrl} alt="" />
        ) : (
          <span className="article-card-art">{article.title.charAt(0)}</span>
        )}
      </div>
      <div className="article-card-body">
        <div className="article-card-meta">
          <span>{article.category}</span>
          <span>{articleDate.format(article.publishedAt)}</span>
        </div>
        <h3>{article.title}</h3>
        {article.excerpt ? <p>{article.excerpt}</p> : null}
        <span className="article-card-open">
          Read announcement <span>{"\u2197"}</span>
        </span>
      </div>
    </Link>
  );
}

export function NewsSection({
  section,
  articles,
  showCta = true,
}: {
  section: Section;
  articles: Article[];
  showCta?: boolean;
}) {
  return (
    <section className="news-band section-pad" id="news">
      <SectionKicker text={section.kicker} />
      <div className="news-heading">
        <div>
          {section.eyebrow ? (
            <p className="eyebrow" data-reveal>
              {section.eyebrow}
            </p>
          ) : null}
          <h2
            data-reveal
            dangerouslySetInnerHTML={{ __html: section.heading }}
          />
        </div>
        <p data-reveal>{section.body}</p>
      </div>
      {articles.length > 0 ? (
        <div className="article-grid">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      ) : (
        <div className="news-empty" data-reveal>
          <span>THE STUDIO JOURNAL</span>
          <p>Official studio announcements will appear here.</p>
        </div>
      )}
      {showCta ? (
        <div className="section-cta" data-reveal>
          <Link className="under-link" href="/news">
            All studio news <span>{"\u2197"}</span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}

export function PageHero({
  section,
  fallbackKicker,
  logoUrl,
  logoAlt,
}: {
  section?: Section;
  fallbackKicker?: string;
  logoUrl?: string;
  logoAlt?: string;
}) {
  if (!section) return null;
  const resolvedLogoUrl = resolveBrandLogo(logoUrl);

  return (
    <section className="page-hero">
      <div className="page-hero-bg" data-parallax="0.18" />
      <div className="page-hero-grid" />
      <div className="page-hero-glow" />
      {resolvedLogoUrl ? (
        <div className="page-hero-emblem" aria-hidden="true">
          <div className="emblem-orbit orbit-one" />
          <div className="emblem-orbit orbit-two" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="master-logo" src={resolvedLogoUrl} alt={logoAlt ?? ""} />
        </div>
      ) : null}
      <div className="page-hero-inner">
        <SectionKicker text={section.kicker || fallbackKicker || ""} />
        {section.eyebrow ? (
          <p className="eyebrow" data-reveal>
            <span className="eyebrow-line" /> {section.eyebrow}
          </p>
        ) : null}
        <h1
          data-reveal
          dangerouslySetInnerHTML={{ __html: section.heading }}
        />
        {section.body ? (
          <div
            className="page-hero-copy"
            data-reveal
            dangerouslySetInnerHTML={{ __html: section.body }}
          />
        ) : null}
      </div>
      {section.note ? (
        <div className="page-hero-foot">
          <span>{section.note}</span>
          {section.extra ? (
            <span
              className="hero-index"
              dangerouslySetInnerHTML={{ __html: section.extra }}
            />
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Content bands                                                               */
/* -------------------------------------------------------------------------- */

export function Statement({
  section,
  id,
}: {
  section: Section;
  id?: string;
}) {
  return (
    <section className="statement section-pad" id={id}>
      <SectionKicker text={section.kicker} />
      <div className="statement-layout">
        <h2
          data-reveal
          dangerouslySetInnerHTML={{ __html: section.heading }}
        />
        <div
          className="statement-body"
          data-reveal
          dangerouslySetInnerHTML={{ __html: section.body }}
        />
      </div>
    </section>
  );
}

export function Manifesto({ section }: { section: Section }) {
  return (
    <section className="manifesto">
      <div className="manifesto-glow" />
      {section.eyebrow ? (
        <p className="eyebrow" data-reveal>
          {section.eyebrow}
        </p>
      ) : null}
      <h2
        data-reveal
        dangerouslySetInnerHTML={{ __html: section.heading }}
      />
      <p data-reveal>{section.body}</p>
      {section.extra ? (
        <div
          className="manifesto-signature"
          dangerouslySetInnerHTML={{ __html: section.extra }}
        />
      ) : null}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Productions                                                                 */
/* -------------------------------------------------------------------------- */

export function ProjectCard({ project }: { project: Project }) {
  const themeClass = ["trance", "dome", "fallax"].includes(project.theme)
    ? ` project-${project.theme}`
    : "";

  return (
    <Link
      href={`/productions/${project.slug}`}
      className={`project-card${themeClass}`}
      style={projectAccent(project)}
      data-reveal
    >
      {project.posterImageUrl ? (
        <div
          className="project-card-poster"
          aria-hidden="true"
          style={{ backgroundImage: `url(${project.posterImageUrl})` }}
        />
      ) : null}
      <div className="project-top">
        <span>{project.code}</span>
        <span className="project-status">
          <i /> {project.status}
        </span>
      </div>
      <div className="project-art-word">{project.artLetter}</div>
      <div className="project-info">
        <p className="project-type">{project.type}</p>
        <h3>{project.title}</h3>
        {project.tagline ? (
          <p className="project-tagline">{project.tagline}</p>
        ) : null}
        {project.detail ? (
          <p className="project-card-detail">{project.detail}</p>
        ) : null}
        <span className="project-open">
          View project <span>{"\u2197"}</span>
        </span>
      </div>
    </Link>
  );
}

export function ProjectsSection({
  section,
  projects,
  showNote = true,
  showCta = true,
}: {
  section: Section;
  projects: Project[];
  showNote?: boolean;
  showCta?: boolean;
}) {
  return (
    <section className="projects section-pad" id="projects">
      <SectionKicker text={section.kicker} />
      <div className="projects-heading">
        <div>
          {section.eyebrow ? (
            <p className="eyebrow" data-reveal>
              {section.eyebrow}
            </p>
          ) : null}
          <h2
            data-reveal
            dangerouslySetInnerHTML={{ __html: section.heading }}
          />
        </div>
        <p data-reveal>{section.body}</p>
      </div>
      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
      {showNote && section.note ? (
        <p className="slate-note">{section.note}</p>
      ) : null}
      {showCta ? (
        <div className="section-cta" data-reveal>
          <Link className="under-link" href="/productions">
            View the full slate <span>{"\u2197"}</span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Approach & leadership                                                       */
/* -------------------------------------------------------------------------- */

export function Approach({
  section,
  principles,
  showCta = true,
}: {
  section: Section;
  principles: SiteContent["principles"];
  showCta?: boolean;
}) {
  return (
    <section className="approach section-pad" id="approach">
      <SectionKicker text={section.kicker} />
      <div className="approach-heading">
        <h2
          data-reveal
          dangerouslySetInnerHTML={{ __html: section.heading }}
        />
        <p data-reveal>{section.body}</p>
      </div>
      <div className="principles">
        {principles.map((principle) => (
          <article className="principle" key={principle.id} data-reveal>
            <span className="principle-no">{principle.number}</span>
            <div>
              <h3>{principle.title}</h3>
              <p>{principle.body}</p>
            </div>
            <span className="principle-arrow">{"\u2197"}</span>
          </article>
        ))}
      </div>
      {showCta ? (
        <div className="section-cta" data-reveal>
          <Link className="under-link" href="/approach">
            How we work <span>{"\u2197"}</span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}

export function Leadership({
  section,
  founders,
  showCta = true,
}: {
  section: Section;
  founders: SiteContent["founders"];
  showCta?: boolean;
}) {
  return (
    <section className="leadership section-pad" id="leadership">
      <SectionKicker text={section.kicker} />
      <div className="leadership-heading">
        <h2
          data-reveal
          dangerouslySetInnerHTML={{ __html: section.heading }}
        />
        <p data-reveal>{section.body}</p>
      </div>
      <div className="founder-grid">
        {founders.map((founder) => (
          <Link
            className="founder-card"
            href={`/leadership/${founder.slug || founder.id}`}
            key={founder.id}
            data-reveal
          >
            <span className="founder-index">{founder.indexLabel}</span>
            <div className="founder-monogram">{founder.monogram}</div>
            <h3>{founder.name}</h3>
            <p>{founder.role}</p>
            {founder.bio ? (
              <p className="founder-bio">{founder.bio}</p>
            ) : null}
            <span className="founder-open">
              View profile <span>{"\u2197"}</span>
            </span>
          </Link>
        ))}
      </div>
      {showCta ? (
        <div className="section-cta" data-reveal>
          <Link className="under-link" href="/leadership">
            Meet the founders <span>{"\u2197"}</span>
          </Link>
        </div>
      ) : null}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Collaboration & contact                                                     */
/* -------------------------------------------------------------------------- */

export function Collab({
  section,
  mark,
}: {
  section: Section;
  mark: string;
}) {
  return (
    <section className="collab">
      <div className="collab-inner">
        {section.eyebrow ? (
          <p className="eyebrow" data-reveal>
            {section.eyebrow}
          </p>
        ) : null}
        <h2
          data-reveal
          dangerouslySetInnerHTML={{ __html: section.heading }}
        />
        <p data-reveal>{section.body}</p>
        {section.ctaLabel ? (
          <ActionLink
            className="button button-gold"
            href={section.ctaHref || "/contact"}
          >
            {section.ctaLabel} <span>{"\u2197"}</span>
          </ActionLink>
        ) : null}
      </div>
      <div className="collab-mark">
        {mark}
        <span>.</span>
      </div>
    </section>
  );
}

export function Contact({
  section,
  contactDetails,
}: {
  section: Section;
  contactDetails: SiteContent["contactDetails"];
}) {
  return (
    <section className="contact section-pad" id="contact">
      <SectionKicker text={section.kicker} />
      <div className="contact-layout">
        <div>
          {section.eyebrow ? (
            <p className="eyebrow" data-reveal>
              {section.eyebrow}
            </p>
          ) : null}
          <h2
            data-reveal
            dangerouslySetInnerHTML={{ __html: section.heading }}
          />
        </div>
        <div className="contact-copy" data-reveal>
          <div dangerouslySetInnerHTML={{ __html: section.body }} />
          {contactDetails.length > 0 ? (
            <ul className="contact-details">
              {contactDetails.map((detail) => (
                <li key={detail.id}>
                  <span>{detail.label}</span>
                  {detail.href ? (
                    <a href={detail.href}>{detail.value}</a>
                  ) : (
                    <strong>{detail.value}</strong>
                  )}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Home composition                                                            */
/* -------------------------------------------------------------------------- */

function ProofStrip({ projects }: { projects: Project[] }) {
  const inDevelopment = projects.filter((project) =>
    ["UPCOMING PRODUCTION", "IN PRODUCTION", "POST-PRODUCTION"].includes(
      project.status.toUpperCase(),
    ),
  ).length;
  const facts = [
    { value: "INDEPENDENT", label: "Film & television studio" },
    { value: String(projects.length).padStart(2, "0"), label: "Original productions on the slate" },
    { value: String(inDevelopment).padStart(2, "0"), label: "Projects in active development" },
    { value: "GLOBAL", label: "Open to international partnerships" },
  ];

  return (
    <section className="proof-strip" aria-label="Studio facts">
      {facts.map((fact) => (
        <div className="proof-item" key={fact.label} data-reveal>
          <strong>{fact.value}</strong>
          <span>{fact.label}</span>
        </div>
      ))}
    </section>
  );
}

function Capabilities() {
  const items = [
    {
      number: "01",
      title: "Development",
      body: "Story development, script shaping and packaging built around the writer's vision.",
    },
    {
      number: "02",
      title: "Production",
      body: "Hands-on production leadership from pre-production through principal photography.",
    },
    {
      number: "03",
      title: "Partnerships",
      body: "International co-productions, financing conversations and distribution-ready positioning.",
    },
  ];

  return (
    <section className="capabilities section-pad" id="capabilities">
      <SectionKicker text="WHAT WE DO" />
      <div className="capabilities-heading">
        <div>
          <p className="eyebrow" data-reveal>
            STUDIO CAPABILITIES
          </p>
          <h2 data-reveal>
            Built to take a story
            <br />
            <em>from page to screen.</em>
          </h2>
        </div>
        <p data-reveal>
          LEVELING MEDIA develops and produces original film and television
          projects, and partners with filmmakers and companies who share an
          international ambition.
        </p>
      </div>
      <div className="capabilities-grid">
        {items.map((item) => (
          <article className="capability-card" key={item.number} data-reveal>
            <span className="capability-no">{item.number}</span>
            <h3>{item.title}</h3>
            <p>{item.body}</p>
          </article>
        ))}
      </div>
      <div className="section-cta" data-reveal>
        <Link className="under-link" href="/partnerships">
          Partner with the studio <span>{"\u2197"}</span>
        </Link>
      </div>
    </section>
  );
}

function StudioFilm({
  settings,
}: {
  settings: SiteContent["settings"];
}) {
  if (!settings.introVideoUrl) return null;

  return (
    <section className="studio-film section-pad" id="studio-film">
      <div className="studio-film-grid">
        <div className="studio-film-copy">
          <SectionKicker text="THE STUDIO IDENT" />
          <p className="eyebrow" data-reveal>
            BRAND FILM
          </p>
          <h2 data-reveal>
            The mark.
            <br />
            <em>The motion.</em>
          </h2>
          <p className="studio-film-lead" data-reveal>
            A cinematic identity built for the screen. LEVELING MEDIA brings the
            same craft to its brand as it does to every story it develops.
          </p>
          <div className="studio-film-actions" data-reveal>
            <Link className="button button-gold" href="/productions">
              View the slate <span>{"\u2197"}</span>
            </Link>
            <Link className="under-link" href="/studio">
              About the studio <span>{"\u2197"}</span>
            </Link>
          </div>
        </div>
        <div className="studio-film-frame" data-reveal>
          <div className="studio-film-frame-inner">
            <video
              className="studio-film-video"
              controls
              playsInline
              preload="metadata"
              poster={settings.logoUrl}
            >
              <source src={settings.introVideoUrl} />
            </video>
          </div>
          <p className="studio-film-caption">LEVELING MEDIA / STUDIO IDENT</p>
        </div>
      </div>
    </section>
  );
}

export function HomeSections({ content }: { content: SiteContent }) {
  const { settings, sections, projects, principles, founders, articles } =
    content;

  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  const featured = projects.filter((project) => project.featured);
  const carouselProjects = (featured.length > 0 ? featured : projects).slice(
    0,
    4,
  );

  return (
    <>
      {sections["home.hero"] ? (
        <HeroCarousel
          section={sections["home.hero"]}
          projects={carouselProjects}
        />
      ) : null}
      <ProofStrip projects={projects} />
      {sections["home.studio"] ? (
        <Statement section={sections["home.studio"]} id="studio" />
      ) : null}
      <StudioFilm settings={settings} />
      <Capabilities />
      {sections["home.manifesto"] ? (
        <Manifesto section={sections["home.manifesto"]} />
      ) : null}
      {sections["home.productions"] ? (
        <ProjectsSection
          section={sections["home.productions"]}
          projects={projects.filter((project) => project.featured).slice(0, 3)}
          showCta
        />
      ) : null}
      {sections["home.approach"] ? (
        <Approach
          section={sections["home.approach"]}
          principles={principles}
          showCta
        />
      ) : null}
      {sections["home.leadership"] ? (
        <Leadership
          section={sections["home.leadership"]}
          founders={founders}
          showCta
        />
      ) : null}
      {sections["home.news"] ? (
        <NewsSection
          section={sections["home.news"]}
          articles={articles.slice(0, 3)}
        />
      ) : null}
      {sections["home.collab"] ? (
        <Collab section={sections["home.collab"]} mark={mark} />
      ) : null}
    </>
  );
}
