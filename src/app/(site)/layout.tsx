import { getContent } from "@/lib/content";
import { Intro } from "@/components/site/Intro";
import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SetupNotice } from "@/components/site/SetupNotice";
import {
  GrainOverlay,
  PageTransition,
  ScrollEffects,
  ScrollProgress,
} from "@/components/site/Motion";

export const dynamic = "force-dynamic";

export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const content = await getContent();
  if (!content) return <SetupNotice />;

  const { settings, navLinks } = content;

  const marqueeWords = [
    settings.tagline,
    "DEVELOPMENT",
    "PRODUCTION",
    settings.siteName + " " + settings.siteNameAccent,
    "INDEPENDENT IN SPIRIT",
  ];

  return (
    <>
      <noscript>
        <style>{`[data-reveal]{opacity:1!important;transform:none!important}.intro{display:none!important}`}</style>
      </noscript>

      <Intro
        name={settings.siteName}
        accent={settings.siteNameAccent}
        tagline={settings.introTagline}
        videoUrl={settings.introVideoUrl || "/assets/Intro.mp4"}
        autoDismissMs={settings.introAutoDismissMs}
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
      />

      <ScrollProgress />
      <GrainOverlay />
      <ScrollEffects />

      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <SiteHeader settings={settings} navLinks={navLinks} />

      <main id="main-content">
        <PageTransition>{children}</PageTransition>
      </main>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          {[0, 1].map((copy) => (
            <div className="marquee-group" key={copy}>
              {marqueeWords.map((word, index) => (
                <span key={`${copy}-${index}`}>
                  {word}
                  <i>{"\u2726"}</i>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <SiteFooter settings={settings} navLinks={navLinks} />
    </>
  );
}

