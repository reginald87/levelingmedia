import { getContent } from "@/lib/content";
import {
  Approach,
  Collab,
  Manifesto,
  PageHero,
  Statement,
} from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";

export default async function StudioPage() {
  const content = await getContent();
  if (!content) return null;

  const { settings, sections, principles } = content;
  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  return (
    <>
      <PageHero
        section={sections["studio.hero"]}
        fallbackKicker="THE STUDIO"
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
      />
      <Statement section={sections["studio.story"]} id="story" />
      {sections["studio.vision"] ? (
        <Statement section={sections["studio.vision"]} id="vision" />
      ) : null}
      <Manifesto section={sections["studio.belief"]} />
      <Approach section={sections["home.approach"]} principles={principles} />
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
