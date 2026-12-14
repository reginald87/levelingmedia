import { getContent } from "@/lib/content";
import {
  Approach,
  Collab,
  Manifesto,
  PageHero,
} from "@/components/site/SiteSections";

export const dynamic = "force-dynamic";

export default async function ApproachPage() {
  const content = await getContent();
  if (!content) return null;

  const { settings, sections, principles } = content;
  const mark =
    `${settings.siteName.charAt(0)}${settings.siteNameAccent.charAt(0)}`.toUpperCase() ||
    "LM";

  return (
    <>
      <PageHero
        section={sections["approach.hero"]}
        fallbackKicker="OUR APPROACH"
        logoUrl={settings.logoUrl}
        logoAlt={settings.logoAlt}
      />
      <Approach
        section={sections["home.approach"]}
        principles={principles}
        showCta={false}
      />
      <Manifesto section={sections["studio.belief"]} />
      <Collab section={sections["home.collab"]} mark={mark} />
    </>
  );
}
